#!/usr/bin/env bash
# One-time setup of the WikiWords multiplayer backend. Run it in Google Cloud Shell
# (shell.cloud.google.com), which already has Terraform and is signed in as you:
#
#   git clone https://github.com/TurtleQueen805/WikiWords && cd WikiWords/infra && ./setup.sh
#
# Safe to run again: it picks up where it left off.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f terraform.tfvars ]; then
  echo "Your open billing accounts:"
  gcloud billing accounts list --filter=open=true --format="table(name.basename():label=ID,displayName:label=NAME)"
  read -rp "Billing account ID to use: " BILLING
  SUGGEST="wikiwords-$(( RANDOM % 9000 + 1000 ))"
  read -rp "New project ID [$SUGGEST]: " PROJECT
  PROJECT="${PROJECT:-$SUGGEST}"
  printf 'project_id      = "%s"\nbilling_account = "%s"\n' "$PROJECT" "$BILLING" > terraform.tfvars
fi
PROJECT="$(sed -n 's/^project_id *= *"\(.*\)"/\1/p' terraform.tfvars)"

terraform init -input=false
terraform apply -input=false -auto-approve

if [ ! -f backend.tf ]; then
  printf 'terraform {\n  backend "gcs" {\n    bucket = "%s-tfstate"\n    prefix = "wikiwords"\n  }\n}\n' "$PROJECT" > backend.tf
  terraform init -input=false -migrate-state -force-copy
  rm -f terraform.tfstate terraform.tfstate.backup
fi

echo
echo "===== Done. Copy everything below and send it to Claude ====="
terraform output -json handoff
