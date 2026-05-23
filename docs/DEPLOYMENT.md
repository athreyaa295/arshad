# 🚀 Deployment Guide — Arshad E-Commerce

## Overview

This guide covers deploying Arshad E-Commerce to production on a **Ubuntu VPS** (e.g., DigitalOcean, AWS EC2, Linode) with Docker, Nginx, and SSL.

---

## Prerequisites

| Requirement        | Version     |
|--------------------|-------------|
| Ubuntu Server      | 22.04 LTS   |
| Docker             | >= 24.x     |
| Docker Compose V2  | >= 2.x      |
| Domain Name        | Pointed to VPS IP |
| Stripe Account     | Live keys ready |
| MongoDB Atlas      | (recommended for prod) |
| Cloudinary Account | For image storage |

---

## Step 1 — Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Verify Docker
docker --version
docker compose version

# Install Git
sudo apt install git -y

# Create application directory
sudo mkdir -p /opt/arshad-ecommerce
sudo chown $USER:$USER /opt/arshad-ecommerce
```

---

## Step 2 — Clone the Repository

```bash
cd /opt/arshad-ecommerce
git clone https://github.com/yourusername/arshad-ecommerce.git .
```

---

## Step 3 — Configure Environment Variables

```bash
# Create production environment file
cp server/.env.example server/.env.production
nano server/.env.production
```

**`server/.env.production`:**
```env
NODE_ENV=production
PORT=5000
CLIENT_URL=https://arshadstore.com

# MongoDB Atlas (recommended) or self-hosted MongoDB
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/arshad_ecommerce?retryWrites=true&w=majority

# Redis
REDIS_URL=redis://:yourRedisPassword@redis:6379

# JWT — Use strong 64+ char random secrets in production!
JWT_ACCESS_SECRET=your_super_secret_access_key_min_64_chars_long
JWT_REFRESH_SECRET=your_super_secret_refresh_key_min_64_chars_long
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Stripe LIVE keys
STRIPE_SECRET_KEY=sk_live_your_live_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_live_webhook_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@arshadstore.com
```

---

## Step 4 — SSL Certificate with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot -y

# Obtain SSL Certificate (point domain to VPS first)
sudo certbot certonly --standalone \
  -d arshadstore.com \
  -d www.arshadstore.com \
  --agree-tos \
  --email admin@arshadstore.com \
  --non-interactive

# Verify certificate location
ls /etc/letsencrypt/live/arshadstore.com/

# Auto-renewal (add to crontab)
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

---

## Step 5 — Configure Nginx

```bash
# Create nginx directory
mkdir -p nginx

# Update nginx.conf with your domain
nano nginx/nginx.conf
```

Replace `arshadstore.com` with your actual domain in `nginx/nginx.conf`. See [DOCKER.md](./DOCKER.md) for the full Nginx config.

---

## Step 6 — Deploy with Docker Compose

```bash
cd /opt/arshad-ecommerce

# Create .env for Docker Compose
cat > .env.prod << EOF
MONGO_ROOT_USER=root
MONGO_ROOT_PASSWORD=$(openssl rand -base64 32)
REDIS_PASSWORD=$(openssl rand -base64 32)
VITE_API_URL=https://arshadstore.com/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
EOF

# Build and start production stack
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build

# Check all containers are running
docker compose -f docker-compose.prod.yml ps

# View logs
docker compose -f docker-compose.prod.yml logs -f
```

---

## Step 7 — Seed Database

```bash
# Run database seeder inside container
docker compose -f docker-compose.prod.yml exec server npm run seed

# Verify connection
docker compose -f docker-compose.prod.yml exec server node -e "
  const mongoose = require('mongoose');
  mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('✅ MongoDB connected');
    process.exit(0);
  });
"
```

---

## Step 8 — Configure Stripe Webhook

1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. Set URL: `https://arshadstore.com/api/payments/webhook`
4. Select these events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Copy the **Signing Secret** → add to `STRIPE_WEBHOOK_SECRET` in your `.env.production`

---

## Step 9 — Verify Deployment

```bash
# Check application health
curl https://arshadstore.com/api/health

# Expected response:
# { "status": "ok", "uptime": 123.45, "timestamp": "2024-..." }

# Check SSL
curl -I https://arshadstore.com
# Should show HTTP/2 200 and SSL headers
```

---

## Deployment to MongoDB Atlas (Recommended)

Instead of self-hosted MongoDB, use **MongoDB Atlas** for:
- Managed backups
- Auto-scaling
- Geographic distribution
- Built-in monitoring

```bash
# 1. Create free cluster at https://cloud.mongodb.com
# 2. Whitelist VPS IP address (or 0.0.0.0/0 for all — not recommended)
# 3. Create database user
# 4. Get connection string → paste into MONGO_URI
```

---

## Deploying to Cloud Platforms

### AWS EC2

```bash
# Launch EC2 instance (Ubuntu 22.04, t3.small minimum)
# Configure Security Groups:
#   - Port 22 (SSH)
#   - Port 80 (HTTP)
#   - Port 443 (HTTPS)

# Attach Elastic IP
# Point domain to Elastic IP
# Follow the VPS steps above
```

### DigitalOcean Droplet

```bash
# Create Droplet: Ubuntu 22.04, 2GB RAM minimum
# Add SSH key during creation
# Point domain to Droplet IP
# Follow VPS steps above
```

### Railway / Render (Quick Deploy)

For simpler hosting without Docker:

```bash
# Railway:
npm install -g @railway/cli
railway login
railway init
railway up

# Render:
# Connect GitHub repo → Select "Web Service"
# Build Command: cd server && npm install
# Start Command: cd server && node server.js
```

---

## Monitoring & Maintenance

### View Logs

```bash
# All services
docker compose -f docker-compose.prod.yml logs -f

# Specific service
docker compose -f docker-compose.prod.yml logs -f server

# Last 100 lines
docker compose -f docker-compose.prod.yml logs --tail=100 server
```

### Database Backup

```bash
# Backup MongoDB
docker compose -f docker-compose.prod.yml exec mongodb \
  mongodump --uri="$MONGO_URI" --out=/tmp/backup

# Copy backup from container
docker cp arshad_mongodb_prod:/tmp/backup ./backup-$(date +%Y%m%d)

# Restore
docker compose -f docker-compose.prod.yml exec mongodb \
  mongorestore --uri="$MONGO_URI" /tmp/backup
```

### Update Application

```bash
cd /opt/arshad-ecommerce

# Pull latest code
git pull origin main

# Rebuild and restart
docker compose -f docker-compose.prod.yml up -d --build

# Zero-downtime rolling update (if scaled)
docker compose -f docker-compose.prod.yml up -d --scale server=2 --no-recreate
```

---

## Environment Summary

| Environment | Frontend URL                     | API URL                              |
|-------------|----------------------------------|--------------------------------------|
| Development | http://localhost:5173            | http://localhost:5000/api            |
| Staging     | https://staging.arshadstore.com  | https://staging-api.arshadstore.com  |
| Production  | https://arshadstore.com          | https://arshadstore.com/api          |
