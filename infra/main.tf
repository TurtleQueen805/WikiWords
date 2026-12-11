# WikiWords multiplayer backend: a Firebase project with a Realtime Database and
# anonymous sign-in, plus what GitHub Actions needs to deploy the database rules.
# Run it with ./setup.sh in Google Cloud Shell (see README.md in this folder).

terraform {
  required_version = ">= 1.5"
  required_providers {
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 6.0"
    }
  }
  # setup.sh writes backend.tf after the first apply, which moves the state into
  # the "<project>-tfstate" bucket made below.
}

variable "project_id" {
  description = "New Google Cloud project ID, for example wikiwords-1234"
  type        = string
}
variable "billing_account" {
  description = "Billing account ID (needed by Firebase Authentication through Terraform)"
  type        = string
}
variable "region" {
  type    = string
  default = "us-central1"
}
variable "github_repo" {
  type    = string
  default = "TurtleQueen805/WikiWords"
}
variable "budget_usd" {
  description = "Email alert when monthly spend passes this (alerts only, it doesn't cap spend)"
  type        = number
  default     = 5
}

provider "google-beta" {
  user_project_override = true
  billing_project       = var.project_id
}
provider "google-beta" {
  alias                 = "no_user_project_override"
  user_project_override = false
}

resource "google_project" "default" {
  provider        = google-beta.no_user_project_override
  name            = "WikiWords"
  project_id      = var.project_id
  billing_account = var.billing_account
  labels          = { firebase = "enabled" }
}

resource "google_project_service" "default" {
  provider = google-beta.no_user_project_override
  project  = google_project.default.project_id
  for_each = toset([
    "billingbudgets.googleapis.com",
    "cloudbilling.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "firebase.googleapis.com",
    "firebasedatabase.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "identitytoolkit.googleapis.com",
    "serviceusage.googleapis.com",
    "storage.googleapis.com",
    "sts.googleapis.com",
  ])
  service            = each.key
  disable_on_destroy = false
}

resource "google_firebase_project" "default" {
  provider   = google-beta
  project    = google_project.default.project_id
  depends_on = [google_project_service.default]
}

resource "google_firebase_web_app" "default" {
  provider        = google-beta
  project         = google_firebase_project.default.project
  display_name    = "WikiWords"
  deletion_policy = "DELETE"
}

data "google_firebase_web_app_config" "default" {
  provider   = google-beta
  project    = google_firebase_project.default.project
  web_app_id = google_firebase_web_app.default.app_id
}

# Anonymous sign-in: players get a throwaway id, no account or email.
resource "google_identity_platform_config" "default" {
  provider = google-beta
  project  = google_firebase_project.default.project
  sign_in {
    anonymous {
      enabled = true
    }
  }
  authorized_domains = [
    "localhost",
    "${var.project_id}.firebaseapp.com",
    "${var.project_id}.web.app",
    "turtlequeen805.github.io",
  ]
}

resource "google_firebase_database_instance" "default" {
  provider    = google-beta
  project     = google_firebase_project.default.project
  region      = var.region
  instance_id = "${var.project_id}-default-rtdb"
  type        = "DEFAULT_DATABASE"
}

# Terraform state lives here after the first run.
resource "google_storage_bucket" "tfstate" {
  provider                    = google-beta
  project                     = google_project.default.project_id
  name                        = "${var.project_id}-tfstate"
  location                    = "US"
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"
  versioning {
    enabled = true
  }
  depends_on = [google_project_service.default]
}

resource "google_billing_budget" "default" {
  provider        = google-beta
  billing_account = var.billing_account
  display_name    = "WikiWords monthly budget"
  budget_filter {
    projects = ["projects/${google_project.default.number}"]
  }
  amount {
    specified_amount {
      currency_code = "USD"
      units         = tostring(var.budget_usd)
    }
  }
  threshold_rules {
    threshold_percent = 0.5
  }
  threshold_rules {
    threshold_percent = 1.0
  }
  depends_on = [google_project_service.default]
}

# GitHub Actions deploys the database rules with keyless auth (Workload Identity
# Federation), limited to the main branch of this repo. No key to store anywhere.
resource "google_service_account" "deployer" {
  provider     = google-beta
  project      = google_project.default.project_id
  account_id   = "wikiwords-deployer"
  display_name = "GitHub Actions: deploy WikiWords database rules"
  depends_on   = [google_project_service.default]
}

resource "google_project_iam_member" "deployer" {
  provider = google-beta
  project  = google_project.default.project_id
  for_each = toset(["roles/firebasedatabase.admin", "roles/firebase.viewer", "roles/serviceusage.serviceUsageConsumer"])
  role     = each.key
  member   = "serviceAccount:${google_service_account.deployer.email}"
}

resource "google_iam_workload_identity_pool" "github" {
  provider                  = google-beta
  project                   = google_project.default.project_id
  workload_identity_pool_id = "github"
  display_name              = "GitHub Actions"
  depends_on                = [google_project_service.default]
}

resource "google_iam_workload_identity_pool_provider" "github" {
  provider                           = google-beta
  project                            = google_project.default.project_id
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github"
  display_name                       = "GitHub"
  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.repository" = "assertion.repository"
    "attribute.ref"        = "assertion.ref"
  }
  attribute_condition = "assertion.repository == '${var.github_repo}' && assertion.ref == 'refs/heads/main'"
  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account_iam_member" "deployer_wif" {
  provider           = google-beta
  service_account_id = google_service_account.deployer.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/${var.github_repo}"
}

# Everything Claude needs to finish the job. None of it is a secret: the web
# config ships in the page anyway, and the database rules do the protecting.
output "handoff" {
  sensitive = true
  value = {
    firebase_config = {
      apiKey      = data.google_firebase_web_app_config.default.api_key
      authDomain  = data.google_firebase_web_app_config.default.auth_domain
      databaseURL = google_firebase_database_instance.default.database_url
      projectId   = google_project.default.project_id
      appId       = google_firebase_web_app.default.app_id
    }
    github_variables = {
      FIREBASE_PROJECT = google_project.default.project_id
      GCP_WIF_PROVIDER = google_iam_workload_identity_pool_provider.github.name
      GCP_DEPLOYER_SA  = google_service_account.deployer.email
    }
  }
}
