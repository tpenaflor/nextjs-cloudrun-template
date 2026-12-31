variable "project_id" {
  description = "GCP project ID hosting this application."
  type        = string
}

variable "region" {
  description = "GCP region for Cloud Run, Artifact Registry, GCS, and Firestore."
  type        = string
  default     = "us-central1"
}

variable "app_name" {
  description = "Short lowercase slug (e.g. \"myapp\")."
  type        = string
}

variable "github_repo" {
  description = "GitHub repository in owner/repo format allowed to deploy via WIF."
  type        = string
}
