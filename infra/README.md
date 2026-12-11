# Multiplayer backend (Firebase, set up with Terraform)

Rooms use Firebase Realtime Database with anonymous sign-in, so they work on school
and work Wi-Fi. This folder defines all of it as code:

- a new Google Cloud project with Firebase turned on
- a Firebase web app (its config goes in `index.html`, `FIREBASE_CONFIG`)
- anonymous sign-in
- the Realtime Database
- a $5/month budget email alert
- a bucket that holds the Terraform state
- keyless access for GitHub Actions to deploy the database rules (main branch only)

The database rules themselves are in [`../firebase/database.rules.json`](../firebase/database.rules.json).
Terraform can't deploy Realtime Database rules, so the `Firebase rules` workflow does,
whenever that file changes on main.

## One-time setup

1. Open [Google Cloud Shell](https://shell.cloud.google.com/) signed in to your Google account.
2. Run:
   ```sh
   git clone https://github.com/TurtleQueen805/WikiWords && cd WikiWords/infra && ./setup.sh
   ```
3. Pick your billing account and accept the suggested project ID.
4. Send the JSON it prints at the end to Claude (none of it is secret).

Firebase needs the pay-as-you-go Blaze plan for anonymous sign-in to be set up with
Terraform. Rooms this size stay inside the free usage, so it should cost $0. The
budget alert emails you if it ever passes $5.

## Changing things later

Edit `main.tf`, then in Cloud Shell: `cd WikiWords/infra && git pull && terraform init && terraform apply`.
