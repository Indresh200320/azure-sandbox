# Prometheus + Grafana for cluster and app observability.
# Destroy before 02-aks, after 03-argocd.

terraform {
  required_version = ">= 1.9"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 5.16" }
    helm    = { source = "hashicorp/helm", version = "~> 3.0" }
  }
  backend "azurerm" {
    key = "monitoring.tfstate"
  }
}

provider "azurerm" {
  features {}
}

data "azurerm_kubernetes_cluster" "main" {
  name                = "aks-${var.prefix}"
  resource_group_name = "rg-${var.prefix}-platform"
}

provider "helm" {
  kubernetes = {
    host                   = data.azurerm_kubernetes_cluster.main.kube_config[0].host
    client_certificate     = base64decode(data.azurerm_kubernetes_cluster.main.kube_config[0].client_certificate)
    client_key             = base64decode(data.azurerm_kubernetes_cluster.main.kube_config[0].client_key)
    cluster_ca_certificate = base64decode(data.azurerm_kubernetes_cluster.main.kube_config[0].cluster_ca_certificate)
  }
}

resource "helm_release" "kube_prometheus_stack" {
  name             = "kube-prometheus-stack"
  repository       = "https://prometheus-community.github.io/helm-charts"
  chart            = "kube-prometheus-stack"
  version          = var.chart_version
  namespace        = "monitoring"
  create_namespace = true
  timeout          = 600

  values = [yamlencode({

    # Grafana — the dashboards UI
    grafana = {
      adminPassword = var.grafana_password
      resources = {
        requests = { cpu = "50m", memory = "128Mi" }
        limits   = { cpu = "200m", memory = "256Mi" }
      }
    }

    # Prometheus — the metrics collector
    prometheus = {
      prometheusSpec = {
        retention = "3d"
        resources = {
          requests = { cpu = "100m", memory = "256Mi" }
          limits   = { cpu = "500m", memory = "512Mi" }
        }
      }
    }

    # Alertmanager — trim for lab
    alertmanager = {
      alertmanagerSpec = {
        resources = {
          requests = { cpu = "10m", memory = "32Mi" }
          limits   = { cpu = "50m", memory = "64Mi" }
        }
      }
    }

    # Node exporter — collects host-level metrics (CPU, memory, disk)
    nodeExporter = {
      resources = {
        requests = { cpu = "10m", memory = "32Mi" }
        limits   = { cpu = "50m", memory = "64Mi" }
      }
    }

  })]
}

# --- Blackbox Exporter: probes external URLs from inside the cluster ---
resource "helm_release" "blackbox_exporter" {
  name       = "blackbox-exporter"
  repository = "https://prometheus-community.github.io/helm-charts"
  chart      = "prometheus-blackbox-exporter"
  version    = var.blackbox_chart_version
  namespace  = "monitoring"
  timeout    = 300

  values = [yamlencode({
    resources = {
      requests = { cpu = "10m", memory = "32Mi" }
      limits   = { cpu = "50m", memory = "64Mi" }
    }

    serviceMonitor = {
      enabled = true
      defaults = {
        interval = "15s"
      }
      targets = [
        {
          name = "pushti-website"
          url  = "http://${var.website_url}"
        }
      ]
    }
  })]

  depends_on = [helm_release.kube_prometheus_stack]
}
