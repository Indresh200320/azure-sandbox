# Azure sandbox: AKS + GitOps

    00-bootstrap   state storage, budget alerts   apply once
    01-platform    resource group, VNet, ACR      leave running
    02-aks         AKS, identities, role grants   destroy daily
    03-argocd      Argo CD via Helm               destroy before 02
    gitops/        what Argo CD deploys

Run each stage, read its `main.tf`, then do the checkpoint before moving on.

## Setup
Install: Azure CLI, Terraform 1.9+, kubectl, git.

    az login
    az account show --query id -o tsv
    export ARM_SUBSCRIPTION_ID=<that id>     # PowerShell: $env:ARM_SUBSCRIPTION_ID="<id>"

## Stage 0: bootstrap
    cd 00-bootstrap
    cp terraform.tfvars.example terraform.tfvars   # edit it
    terraform init
    terraform plan -out=boot.tfplan
    terraform apply boot.tfplan
    terraform output -raw backend_hcl > ../backend.hcl

Wait a few minutes before stage 1 so the blob role takes effect.

**Checkpoint:** run `terraform state list`. What is in state, and why is this one local?

## Stage 1: platform
    cd ../01-platform
    terraform init -backend-config=../backend.hcl
    terraform plan
    terraform apply

**Checkpoint:** add a tag in the portal, then run `terraform plan`. That is drift.

## Stage 2: AKS
    cd 
    terraform init -backend-config=../backend.hcl
    terraform plan
    terraform apply
    terraform output -raw get_credentials     # run the command it prints
    kubectl get nodes
    kubectl get pods -A

**Checkpoint:** which identity pulls images, and which one manages the network?
Why does `depends_on` matter here?

## Stage 3: Argo CD
    cd ../03-argocd
    terraform init -backend-config=../backend.hcl
    terraform apply
    kubectl -n argocd get pods

## Stage 4: GitOps
1. Create a **public** GitHub repo called `azure-sandbox`.
2. Edit `repoURL` in `gitops/argocd/hello-app.yaml`.
3. From the repo root: `git init -b main`, `git add .`, check `git status`
   shows no tfvars, state or backend.hcl, then commit and push.
4. Deploy and look:

        kubectl apply -f gitops/argocd/hello-app.yaml
        kubectl -n argocd get applications
        kubectl -n hello port-forward svc/hello 8080:80     # http://localhost:8080

Argo CD UI (user `admin`):

    kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
    kubectl -n argocd port-forward svc/argocd-server 8443:443    # https://localhost:8443

## Break things (the real learning)
1. Change `index.html` to version 2, commit, push. Watch the pods roll (restart port-forward).
2. `kubectl -n hello scale deploy hello --replicas=5`. Watch self-heal undo it.
3. Push a bad image tag. Find the error with `kubectl describe pod`, then `git revert`.
4. Use your own registry (proves AcrPull):

        az acr import -n <acr_name> --source docker.io/nginxinc/nginx-unprivileged:stable-alpine --image nginx:v1

   Change the image to `<acr_login_server>/nginx:v1`, commit, push.
5. Add a NetworkPolicy in `gitops/apps/hello` that denies all ingress. Test it from another pod.

## Stop for the day
    cd 03-argocd && terraform destroy
    cd ../02-aks && terraform destroy

Next time: apply 02, run get-credentials, apply 03, apply `hello-app.yaml`.
Your app comes back from Git. That is the point of GitOps.

## If it fails
- **VM size not allowed / quota:** `az vm list-skus -l centralindia --size Standard_D2 -o table`,
  then pass `-var node_vm_size=...`, or change region before applying stage 1.
- **403 on init:** the blob role hasn't taken effect yet. Wait and retry.
- **Budget error:** set `enable_budget = false` and watch the credit in the portal.
- **Provider not registered:** `az provider register -n <namespace> --wait`.

## Security notes
State files contain cluster credentials, so never commit them. This lab uses
local AKS accounts for simplicity. Next steps: Entra ID RBAC, Key Vault with
workload identity, then GitHub Actions with OIDC running `terraform plan`.
