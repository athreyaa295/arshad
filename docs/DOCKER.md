# 🐳 Docker Setup — Arshad E-Commerce

## Overview

Arshad E-Commerce is fully containerized with **Docker** and **Docker Compose**. Both development and production environments are supported.

---

## Files Overview

```
arshad-ecommerce/
├── docker-compose.yml          # Development environment
├── docker-compose.prod.yml     # Production environment
├── docker/
│   ├── client.Dockerfile       # React frontend image
│   └── server.Dockerfile       # Express backend image
└── nginx/
    └── nginx.conf              # Nginx reverse proxy config
```

---

## Dockerfiles

### Server Dockerfile

```dockerfile
# docker/server.Dockerfile
FROM node:18-alpine AS base
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS development
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server/ .
EXPOSE 5000
CMD ["npm", "run", "dev"]

FROM base AS production
WORKDIR /app
COPY --from=base /app/node_modules ./node_modules
COPY server/ .
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
EXPOSE 5000
CMD ["node", "server.js"]
```

### Client Dockerfile

```dockerfile
# docker/client.Dockerfile
FROM node:18-alpine AS development
WORKDIR /app
COPY client/package*.json ./
RUN npm install
COPY client/ .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]

FROM node:18-alpine AS builder
WORKDIR /app
COPY client/package*.json ./
RUN npm ci
COPY client/ .
ARG VITE_API_URL
ARG VITE_STRIPE_PUBLISHABLE_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_STRIPE_PUBLISHABLE_KEY=$VITE_STRIPE_PUBLISHABLE_KEY
RUN npm run build

FROM nginx:alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## Docker Compose — Development

```yaml
# docker-compose.yml
version: '3.9'

services:
  mongodb:
    image: mongo:6.0
    container_name: arshad_mongodb
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: rootpassword
      MONGO_INITDB_DATABASE: arshad_ecommerce
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"
    networks:
      - arshad_network

  redis:
    image: redis:7-alpine
    container_name: arshad_redis
    restart: unless-stopped
    command: redis-server --requirepass redispassword
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    networks:
      - arshad_network

  server:
    build:
      context: .
      dockerfile: docker/server.Dockerfile
      target: development
    container_name: arshad_server
    restart: unless-stopped
    environment:
      NODE_ENV: development
      PORT: 5000
      MONGO_URI: mongodb://root:rootpassword@mongodb:27017/arshad_ecommerce?authSource=admin
      REDIS_URL: redis://:redispassword@redis:6379
      JWT_ACCESS_SECRET: dev_access_secret_change_me
      JWT_REFRESH_SECRET: dev_refresh_secret_change_me
    env_file:
      - ./server/.env
    volumes:
      - ./server:/app
      - /app/node_modules
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
      - redis
    networks:
      - arshad_network

  client:
    build:
      context: .
      dockerfile: docker/client.Dockerfile
      target: development
    container_name: arshad_client
    restart: unless-stopped
    environment:
      VITE_API_URL: http://localhost:5000/api
    volumes:
      - ./client:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    depends_on:
      - server
    networks:
      - arshad_network

volumes:
  mongodb_data:
  redis_data:

networks:
  arshad_network:
    driver: bridge
```

---

## Docker Compose — Production

```yaml
# docker-compose.prod.yml
version: '3.9'

services:
  mongodb:
    image: mongo:6.0
    container_name: arshad_mongodb_prod
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
    volumes:
      - mongodb_prod_data:/data/db
    networks:
      - arshad_prod_network
    # NOT exposed to host — only internal

  redis:
    image: redis:7-alpine
    container_name: arshad_redis_prod
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_prod_data:/data
    networks:
      - arshad_prod_network

  server:
    build:
      context: .
      dockerfile: docker/server.Dockerfile
      target: production
    container_name: arshad_server_prod
    restart: always
    env_file:
      - ./server/.env.production
    networks:
      - arshad_prod_network
    depends_on:
      - mongodb
      - redis
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '0.5'
          memory: 512M

  client:
    build:
      context: .
      dockerfile: docker/client.Dockerfile
      target: production
      args:
        VITE_API_URL: ${VITE_API_URL}
        VITE_STRIPE_PUBLISHABLE_KEY: ${VITE_STRIPE_PUBLISHABLE_KEY}
    container_name: arshad_client_prod
    restart: always
    networks:
      - arshad_prod_network

  nginx:
    image: nginx:alpine
    container_name: arshad_nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - certbot_data:/var/www/certbot
    depends_on:
      - client
      - server
    networks:
      - arshad_prod_network

volumes:
  mongodb_prod_data:
  redis_prod_data:
  certbot_data:

networks:
  arshad_prod_network:
    driver: bridge
```

---

## Nginx Configuration

```nginx
# nginx/nginx.conf
upstream api_servers {
    least_conn;
    server server:5000;
}

server {
    listen 80;
    server_name arshadstore.com www.arshadstore.com;

    # Redirect HTTP to HTTPS in production
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name arshadstore.com www.arshadstore.com;

    ssl_certificate /etc/letsencrypt/live/arshadstore.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/arshadstore.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Strict-Transport-Security "max-age=63072000" always;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    # Frontend — serve React SPA
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
        expires 1h;
        add_header Cache-Control "public, max-age=3600";
    }

    # Backend API proxy
    location /api/ {
        proxy_pass http://api_servers;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_read_timeout 60s;

        # Rate limiting
        limit_req zone=api_limit burst=20 nodelay;
    }

    # Stripe webhook — no rate limiting
    location /api/payments/webhook {
        proxy_pass http://api_servers;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Static file caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, max-age=2592000";
    }
}

# Rate limiting zone
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/m;
```

---

## Commands Reference

```bash
# ─── Development ─────────────────────────────

# Start all services
docker compose up -d

# Start with logs
docker compose up

# Rebuild after code changes
docker compose up --build

# Stop all services
docker compose down

# View logs
docker compose logs -f server
docker compose logs -f client

# Execute shell inside container
docker compose exec server sh
docker compose exec mongodb mongosh

# ─── Production ──────────────────────────────

# Build and start production stack
docker compose -f docker-compose.prod.yml up -d --build

# Scale server instances
docker compose -f docker-compose.prod.yml up -d --scale server=3

# ─── Cleanup ─────────────────────────────────

# Remove containers and networks
docker compose down

# Remove containers, networks, AND volumes (⚠️ data loss)
docker compose down -v

# Remove unused images
docker image prune -f
```

---

## Health Checks

Add health checks to your `docker-compose.yml`:

```yaml
server:
  healthcheck:
    test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
    interval: 30s
    timeout: 10s
    retries: 3
    start_period: 40s

mongodb:
  healthcheck:
    test: echo 'db.runCommand("ping").ok' | mongosh localhost:27017/test --quiet
    interval: 30s
    timeout: 10s
    retries: 3
```

**Health endpoint:**
```
GET /api/health
→ { "status": "ok", "uptime": 12345, "timestamp": "2024-..." }
```
