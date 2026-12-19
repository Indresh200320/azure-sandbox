# The part that costs money. Destroy it when you stop for the day.

terraform {
  required_version = ">= 1.9"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 5.16" }
  }
  backend "azurerm" {
    key = "aks.tfstate"
  }
}

provider "azurerm" {
  features {}
}

# --- Look up what 01-platform created (data sources only read) ---
data "azurerm_client_config" "current" {}

data "azurerm_resource_group" "platform" {
  name = "rg-${var.prefix}-platform"
}

data "azurerm_subnet" "aks" {
  name                 = "snet-aks"
  virtual_network_name = "vnet-${var.prefix}"
  resource_group_name  = data.azurerm_resource_group.platform.name
}

data "azurerm_container_registry" "main" {
  name                = "acr${var.prefix}${substr(sha1(data.azurerm_client_config.current.subscription_id), 0, 8)}"
  resource_group_name = data.azurerm_resource_group.platform.name
}

# --- Identity for the cluster control plane (think: IAM role) ---
resource "azurerm_user_assigned_identity" "aks" {
  name                = "id-${var.prefix}-aks"
  resource_group_name = data.azurerm_resource_group.platform.name
  location            = data.azurerm_resource_group.platform.location
}

# It must be able to join nodes and load balancers to your subnet.
resource "azurerm_role_assignment" "aks_network" {
  scope                = data.azurerm_subnet.aks.id
  role_definition_name = "Network Contributor"
  principal_id         = azurerm_user_assigned_identity.aks.principal_id
}

resource "azurerm_kubernetes_cluster" "main" {
  name                = "aks-${var.prefix}"
  resource_group_name = data.azurerm_resource_group.platform.name
  location            = data.azurerm_resource_group.platform.location
  dns_prefix          = "aks-${var.prefix}"
  sku_tier            = "Free" # no control plane charge

  oidc_issuer_enabled       = true
  workload_identity_enabled = true

  default_node_pool {
    name           = "system"
    node_count     = 1
    vm_size        = var.node_vm_size # B-series is not supported for system pools
    vnet_subnet_id = data.azurerm_subnet.aks.id

    temporary_name_for_rotation = "tmp"

    upgrade_settings {
      max_surge = "10%"
    }
  }

  # Required from AzureRM 5.0
  node_provisioning_profile {
    mode = "Manual"
  }

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.aks.id]
  }

  network_profile {
    network_plugin      = "azure"
    network_plugin_mode = "overlay" # pods don't use up VNet addresses
    network_data_plane  = "cilium"
    network_policy      = "cilium"
    pod_cidr            = "10.244.0.0/16"
    service_cidr        = "10.0.0.0/16"
    dns_service_ip      = "10.0.0.10"
  }

  depends_on = [azurerm_role_assignment.aks_network]
}

# Lets the NODES (kubelet identity) pull images without any password.
resource "azurerm_role_assignment" "acr_pull" {
  scope                = data.azurerm_container_registry.main.id
  role_definition_name = "AcrPull"
  principal_id         = azurerm_kubernetes_cluster.main.kubelet_identity[0].object_id
}
