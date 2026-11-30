# React/Node Helm chart

This chart deploys the React/Nginx frontend and Node.js API backend as separate Kubernetes Deployments and ClusterIP Services.

## What the chart creates

- Frontend Deployment and Service. Nginx listens on port 8080 in the container; the Service exposes port 80.
- Backend Deployment and Service. Express listens on port 5000.
- Backend ConfigMap for non-sensitive runtime configuration.
- Optional Ingress, disabled by default.

The frontend production Nginx configuration proxies API requests to `http://backend:5000`. Keep `backend.service.name` set to `backend` unless the Nginx configuration is changed as well.

## External dependencies

PostgreSQL and Redis are **not** installed by this chart. Provision them separately (for example, as managed database/cache services) and set `database.host` and `redis.host` to their reachable DNS names. The backend source reads PostgreSQL settings from `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`; it reads Redis settings from `REDIS_HOST`, `REDIS_PORT`, `REDIS_DB`, and optionally `REDIS_PASSWORD`.

## Create the Kubernetes Secret

The backend production security configuration requires `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `ENCRYPTION_KEY`. The database password is supplied through `DB_PASSWORD`. Create the Secret in the same namespace before installing the chart:

```bash
kubectl create secret generic react-node-app-secrets \
  --namespace react-node-app \
  --from-literal=JWT_SECRET='<strong-random-value-at-least-32-characters>' \
  --from-literal=JWT_REFRESH_SECRET='<different-strong-random-value-at-least-32-characters>' \
  --from-literal=ENCRYPTION_KEY='<encryption-key>' \
  --from-literal=DB_PASSWORD='<database-password>'
```

Do not commit secret values to the repository or to a Helm values file. Optional keys such as `REDIS_PASSWORD`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `HUGGINGFACE_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, and `GITHUB_CLIENT_SECRET` can be added to the same Secret when those integrations are configured.

## Install

After the container images and chart have been published, install the chart using the same DEV version for the chart and images:

```bash
helm upgrade --install react-node-app \
  oci://ghcr.io/impressicotraining/charts/react-node-app \
  --version '<DEV_VERSION>' \
  --namespace react-node-app \
  --create-namespace \
  --set backend.existingSecret=react-node-app-secrets \
  --set database.host='<POSTGRESQL_DNS_NAME>' \
  --set redis.host='<REDIS_DNS_NAME>'
```

Image tags default to `.Chart.AppVersion`, which the publishing workflow sets to the generated release version. Override `frontend.image.tag` or `backend.image.tag` only when intentionally deploying different image versions.

To enable ingress, set `ingress.enabled=true`, select the appropriate `ingress.className`, and override the host and TLS settings for the target cluster.

## Validation

Run:

```bash
helm lint Kubernetes
helm template react-node-app Kubernetes --namespace react-node-app
```
