variable "prefix" {
  type    = string
  default = "lab"
}

variable "chart_version" {
  description = "kube-prometheus-stack Helm chart version."
  type        = string
  default     = "72.6.2"
}

variable "grafana_password" {
  description = "Grafana admin password."
  type        = string
  sensitive   = true
  default     = "admin"
}

variable "blackbox_chart_version" {
  description = "prometheus-blackbox-exporter Helm chart version."
  type        = string
  default     = "12.1.1"
}

variable "website_url" {
  description = "Public URL to monitor (without http://)."
  type        = string
  default     = "135.235.188.71"
}
