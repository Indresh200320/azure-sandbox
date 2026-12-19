variable "prefix" {
  type    = string
  default = "lab"
}

variable "node_vm_size" {
  description = "2 vCPU size. If refused, try Standard_D2as_v5 or another region."
  type        = string
  default     = "Standard_D2s_v5"
}
