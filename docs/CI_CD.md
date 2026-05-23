# 🔄 CI/CD Pipeline — GitHub Actions

## Overview

Arshad E-Commerce uses **GitHub Actions** for automated Continuous Integration and Continuous Deployment. The pipeline runs tests, linting, Docker builds, and deploys to production on every push to `main`.

---

## Pipeline Overview

```
Push to main/PR
      │
      ▼
┌─────────────┐
│     CI      │  (Run on every push/PR)
│  ─────────  │
│  Lint Check │
│  Unit Tests │
│  Build Test │
└──────┬──────┘
       │ (Only on push to main)
       ▼
┌─────────────┐
│    Build    │
│  ─────────  │
│  Docker     │
│  Images     │
│  Client +   │
│  Server     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Deploy    │
│  ─────────  │
│  SSH to VPS │
│  Pull Images│
│  Run compose│
│  Health     │
│  Check      │
└─────────────┘
```

---

## Workflow Files

### 1. CI Workflow — `.github/workflows/ci.yml`

```yaml
name: CI — Lint, Test & Build

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  # ─── Server CI ────────────────────────────────────────
  server-ci:
    name: Server — Lint & Test
    runs-on: ubuntu-latest

    services:
      mongodb:
        image: mongo:6.0
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --eval 'db.runCommand({ping:1})'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: server/package-lock.json

      - name: Install server dependencies
        run: npm ci
        working-directory: ./server

      - name: Run ESLint
        run: npm run lint
        working-directory: ./server

      - name: Run tests
        run: npm test -- --coverage --forceExit
        working-directory: ./server
        env:
          NODE_ENV: test
          MONGO_URI: mongodb://localhost:27017/arshad_test
          REDIS_URL: redis://localhost:6379
          JWT_ACCESS_SECRET: test_access_secret
          JWT_REFRESH_SECRET: test_refresh_secret
          STRIPE_SECRET_KEY: ${{ secrets.STRIPE_TEST_SECRET_KEY }}

      - name: Upload coverage report
        uses: codecov/codecov-action@v3
        with:
          directory: ./server/coverage
          flags: server

  # ─── Client CI ────────────────────────────────────────
  client-ci:
    name: Client — Lint, Test & Build
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: client/package-lock.json

      - name: Install client dependencies
        run: npm ci
        working-directory: ./client

      - name: Run ESLint
        run: npm run lint
        working-directory: ./client

      - name: Run tests
        run: npm test -- --run
        working-directory: ./client

      - name: Build client
        run: npm run build
        working-directory: ./client
        env:
          VITE_API_URL: https://api.arshadstore.com/api
          VITE_STRIPE_PUBLISHABLE_KEY: ${{ secrets.VITE_STRIPE_PUBLISHABLE_KEY }}

      - name: Upload build artifact
        uses: actions/upload-artifact@v3
        with:
          name: client-dist
          path: client/dist
          retention-days: 1
```

---

### 2. Deploy Workflow — `.github/workflows/deploy.yml`

```yaml
name: CD — Build & Deploy to Production

on:
  push:
    branches: [main]
  workflow_dispatch:  # Manual trigger

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  build-and-push:
    name: Build & Push Docker Images
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write

    outputs:
      server-image: ${{ steps.meta-server.outputs.tags }}
      client-image: ${{ steps.meta-client.outputs.tags }}

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Login to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Extract metadata for server image
        id: meta-server
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/server
          tags: |
            type=sha,prefix=,suffix=,format=short
            type=raw,value=latest

      - name: Build and push server image
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ./docker/server.Dockerfile
          target: production
          push: true
          tags: ${{ steps.meta-server.outputs.tags }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Extract metadata for client image
        id: meta-client
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/client
          tags: |
            type=sha,prefix=,suffix=,format=short
            type=raw,value=latest

      - name: Build and push client image
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ./docker/client.Dockerfile
          target: production
          push: true
          tags: ${{ steps.meta-client.outputs.tags }}
          build-args: |
            VITE_API_URL=${{ secrets.VITE_API_URL }}
            VITE_STRIPE_PUBLISHABLE_KEY=${{ secrets.VITE_STRIPE_PUBLISHABLE_KEY }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    name: Deploy to Production VPS
    runs-on: ubuntu-latest
    needs: build-and-push
    environment: production

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Deploy to VPS via SSH
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_PRIVATE_KEY }}
          script: |
            cd /opt/arshad-ecommerce

            # Pull latest images
            echo ${{ secrets.GITHUB_TOKEN }} | docker login ghcr.io -u ${{ github.actor }} --password-stdin
            docker compose -f docker-compose.prod.yml pull

            # Rolling restart (zero downtime)
            docker compose -f docker-compose.prod.yml up -d --remove-orphans

            # Clean up old images
            docker image prune -f

            echo "✅ Deployment successful!"

      - name: Health Check
        run: |
          sleep 30  # Wait for containers to start
          response=$(curl -s -o /dev/null -w "%{http_code}" https://api.arshadstore.com/api/health)
          if [ "$response" != "200" ]; then
            echo "❌ Health check failed! Status: $response"
            exit 1
          fi
          echo "✅ Health check passed!"

      - name: Notify on Slack
        if: always()
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: |
            Deployment ${{ job.status == 'success' && '✅ Succeeded' || '❌ Failed' }}
            Commit: ${{ github.sha }}
            Author: ${{ github.actor }}
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

---

## Required GitHub Secrets

Navigate to **Settings → Secrets and variables → Actions** and add:

| Secret Name                   | Description                            |
|-------------------------------|----------------------------------------|
| `STRIPE_TEST_SECRET_KEY`      | Stripe test secret key (for tests)     |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (frontend)      |
| `VITE_API_URL`                | Production API URL                     |
| `VPS_HOST`                    | Production server IP or hostname       |
| `VPS_USER`                    | SSH username (e.g., `ubuntu`)          |
| `VPS_SSH_PRIVATE_KEY`         | Private SSH key for VPS access         |
| `SLACK_WEBHOOK_URL`           | Slack webhook for notifications        |

---

## Branch Strategy

```
main        ← Production deployments (protected branch)
  ↑
develop     ← Integration branch (CI only)
  ↑
feature/*   ← Individual feature branches
fix/*       ← Bug fix branches
hotfix/*    ← Emergency production fixes
```

### Branch Protection Rules for `main`:
- ✅ Require pull request reviews (1 reviewer)
- ✅ Require status checks to pass (CI must pass)
- ✅ Require branches to be up to date
- ✅ Restrict who can push
- ❌ Allow force pushes (disabled)

---

## Pipeline Execution Times

| Job              | Avg Duration |
|------------------|-------------|
| Server CI        | ~3 min      |
| Client CI        | ~2 min      |
| Docker Build     | ~5 min (cached: ~2 min) |
| SSH Deploy       | ~1 min      |
| Health Check     | ~30 sec     |
| **Total**        | **~11 min** |
