module "platform" {
  source = "git::https://github.com/tpenaflor/platform.git//infra/modules/cloudrun-app?ref=66b8e4c77ed027e150dc5e71a1a869fd10d84ef1"

  project_id  = var.project_id
  region      = var.region
  app_name    = var.app_name
  github_repo = var.github_repo

  environments = {
    staging = {
      firestore_database_id               = "staging"
      firestore_pitr_enabled              = true
      firestore_delete_protection_enabled = false
      firestore_deletion_policy           = "DELETE"
      bucket_name                         = "${var.app_name}-files-staging-${var.project_id}"
      bucket_force_destroy                = true
      deletion_protection                 = false
      secret_names = [
        "ADMIN_USERNAME",
        "ADMIN_PASSWORD",
      ]
      deploy_sa_secret_access = [
        "ADMIN_USERNAME",
        "ADMIN_PASSWORD",
      ]
      scaling = {
        min_instances = 0
        max_instances = 2
        cpu           = "1"
        memory        = "512Mi"
        concurrency   = 80
        timeout       = "300s"
      }
    }

    prod = {
      firestore_database_id               = "(default)"
      firestore_pitr_enabled              = true
      firestore_delete_protection_enabled = false
      firestore_deletion_policy           = "DELETE"
      firestore_backup_retention          = "1209600s"
      bucket_name                         = "${var.app_name}-files-${var.project_id}"
      bucket_versioning_enabled           = true
      bucket_noncurrent_delete_days       = 30
      bucket_force_destroy                = true
      deletion_protection                 = false
      secret_names = [
        "ADMIN_USERNAME",
        "ADMIN_PASSWORD",
      ]
      deploy_sa_secret_access = []
      scaling = {
        min_instances = 0
        max_instances = 3
        cpu           = "1"
        memory        = "512Mi"
        concurrency   = 80
        timeout       = "300s"
      }
    }
  }
}
