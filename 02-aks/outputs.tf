output "get_credentials" {
  value = "az aks get-credentials -g ${azurerm_kubernetes_cluster.main.resource_group_name} -n ${azurerm_kubernetes_cluster.main.name}"
}
