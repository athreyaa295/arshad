# 🛒 Arshad E-Commerce Platform

> A production-ready, full-stack e-commerce marketplace built with the MERN stack — inspired by Amazon's feature set.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![MongoDB](https://img.shields.io/badge/mongodb-6.x-green.svg)

---

## 📌 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**Arshad E-Commerce** is a scalable, production-grade online marketplace platform. It supports multi-vendor product listings, secure JWT-based authentication, Stripe payment processing, an admin dashboard, and Docker-based deployment — all in one cohesive MERN application.

---

## ✨ Features

| Feature                    | Status |
|---------------------------|--------|
| User Auth (JWT + Refresh) | ✅     |
| Product Catalog & Search  | ✅     |
| Shopping Cart & Wishlist  | ✅     |
| Stripe Payment Gateway    | ✅     |
| Order Management          | ✅     |
| Admin Dashboard           | ✅     |
| Product Reviews & Ratings | ✅     |
| Email Notifications       | ✅     |
| Docker Support            | ✅     |
| CI/CD (GitHub Actions)    | ✅     |
| Role-Based Access Control | ✅     |
| Rate Limiting & Security  | ✅     |

---

## 🧱 Tech Stack

### Frontend
- **React 18** with Vite
- **Redux Toolkit** for state management
- **React Router v6** for routing
- **Axios** for HTTP requests
- **Tailwind CSS** for styling
- **Stripe.js** for payment UI

### Backend
- **Node.js** with **Express.js**
- **MongoDB** with **Mongoose ODM**
- **JWT** for authentication
- **Stripe SDK** for payments
- **Nodemailer** for emails
- **Cloudinary** for image uploads
- **Redis** for caching & sessions

### DevOps
- **Docker** & **Docker Compose**
- **GitHub Actions** for CI/CD
- **Nginx** as reverse proxy
- **PM2** for process management

---

## 📁 Project Structure

```
arshad-ecommerce/
├── client/                    # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/          # Redux slices
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/          # API service files
│   │   ├── store/
│   │   └── utils/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                    # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validations/
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
│
├── docker/
│   ├── client.Dockerfile
│   └── server.Dockerfile
│
├── nginx/
│   └── nginx.conf
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── AUTH.md
│   ├── PAYMENT.md
│   ├── ADMIN.md
│   ├── API_DOCS.md
│   ├── DATABASE_SCHEMA.md
│   ├── DOCKER.md
│   ├── CI_CD.md
│   ├── DEPLOYMENT.md
│   └── SECURITY.md
│
├── docker-compose.yml
├── docker-compose.prod.yml
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.x
- MongoDB >= 6.x
- Redis >= 7.x
- Docker & Docker Compose (optional)
- Stripe account
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/arshad-ecommerce.git
cd arshad-ecommerce
```

### 2. Install Dependencies

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 3. Configure Environment Variables

```bash
# Server
cp server/.env.example server/.env

# Client
cp client/.env.example client/.env
```

Edit both `.env` files with your credentials. See [Environment Variables](#environment-variables).

### 4. Seed the Database (optional)

```bash
cd server
npm run seed
```

### 5. Start Development Servers

```bash
# From root, using concurrently
npm run dev

# Or start individually:
cd server && npm run dev
cd client && npm run dev
```

### 6. Access the Application

| Service     | URL                         |
|-------------|-----------------------------|
| Frontend    | http://localhost:5173        |
| Backend API | http://localhost:5000/api   |
| Admin Panel | http://localhost:5173/admin  |

---

## 🔑 Environment Variables

### Server (`server/.env`)

```env
# Application
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173

# Database
MONGO_URI=mongodb://localhost:27017/arshad_ecommerce
REDIS_URL=redis://localhost:6379

# JWT
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@arshadstore.com
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
```

---

## 📜 Scripts

### Root

```bash
npm run dev         # Start both client and server in dev mode
npm run build       # Build client for production
npm run docker:dev  # Start with Docker Compose (dev)
npm run docker:prod # Start with Docker Compose (production)
```

### Server

```bash
npm run dev         # Start with nodemon
npm run start       # Start production server
npm run seed        # Seed the database
npm run seed:clean  # Remove all seeded data
npm test            # Run Jest tests
```

### Client

```bash
npm run dev         # Start Vite dev server
npm run build       # Build for production
npm run preview     # Preview production build
npm test            # Run Vitest tests
```

---

## 📚 Documentation

| Document            | Description                         |
|--------------------|-------------------------------------|
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System design & component overview |
| [AUTH.md](./docs/AUTH.md)           | JWT authentication flow             |
| [PAYMENT.md](./docs/PAYMENT.md)     | Stripe payment integration          |
| [ADMIN.md](./docs/ADMIN.md)         | Admin panel documentation           |
| [API_DOCS.md](./docs/API_DOCS.md)   | Full REST API reference             |
| [DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) | MongoDB schema definitions |
| [DOCKER.md](./docs/DOCKER.md)       | Docker setup and configuration      |
| [CI_CD.md](./docs/CI_CD.md)         | CI/CD pipeline documentation        |
| [DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Production deployment guide       |
| [SECURITY.md](./docs/SECURITY.md)   | Security policies and practices     |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

> Built with ❤️ by **Arshad** — Powering Modern E-Commerce
#   a r s h a d  
 