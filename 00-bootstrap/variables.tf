variable "prefix" {
  description = "Short lowercase name used in every resource. Keep the same in all stacks."
  type        = string
  default     = "lab"

  validation {
    condition     = can(regex("^[a-z0-9]{2,8}$", var.prefix))
    error_message = "Use 2-8 lowercase letters or digits."
  }
}

variable "location" {
  type    = string
  default = "centralindia"
}

variable "alert_email" {
  type = string
}

variable "budget_amount" {
  description = "In your subscription's BILLING currency (INR for most Indian accounts)."
  type        = number
}

variable "budget_start_date" {
  description = "First day of the current month."
  type        = string
  default     = "2026-12-01T00:00:00Z"
}

variable "enable_budget" {
  description = "Set false if your offer type rejects budgets."
  type        = bool
  default     = true
}
