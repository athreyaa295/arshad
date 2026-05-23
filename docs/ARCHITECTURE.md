# 🏗️ System Architecture — Arshad E-Commerce

## Overview

Arshad E-Commerce follows a **three-tier MERN architecture** decoupled into a React SPA frontend, an Express REST API backend, and a MongoDB database — with Redis for caching, Cloudinary for media storage, and Stripe for payments.

---

## Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│                            CLIENT (Browser)                            │
│                                                                        │
│   ┌──────────────┐   ┌──────────────┐   ┌───────────────────────────┐ │
│   │  React SPA   │   │ Redux Store  │   │   Stripe.js / Elements    │ │
│   │  (Vite)      │◄──│  RTK Query   │   │                           │ │
│   └──────┬───────┘   └──────────────┘   └───────────────────────────┘ │
└──────────┼─────────────────────────────────────────────────────────────┘
           │ HTTPS (REST + WebSocket)
┌──────────▼─────────────────────────────────────────────────────────────┐
│                          NGINX (Reverse Proxy)                         │
│            Load Balancing │ SSL Termination │ Static Files             │
└──────────┬─────────────────────────────────────────────────────────────┘
           │
┌──────────▼─────────────────────────────────────────────────────────────┐
│                        EXPRESS API SERVER                              │
│                                                                        │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────────────────┐ │
│  │  Routes  │  │Controllers│  │Middleware│  │  Services / Utils    │ │
│  │  /auth   │  │  Auth     │  │  JWT     │  │  Email (Nodemailer)  │ │
│  │  /prod   │  │  Product  │  │  RBAC    │  │  File Upload (Cloud) │ │
│  │  /order  │  │  Order    │  │  Rate    │  │  Payment (Stripe)    │ │
│  │  /user   │  │  User     │  │  Limit   │  │  Cache (Redis)       │ │
│  │  /admin  │  │  Admin    │  │  Helmet  │  │                      │ │
│  └──────────┘  └───────────┘  └──────────┘  └──────────────────────┘ │
└───────────────────────────┬────────────────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
┌─────────▼──────┐  ┌───────▼──────┐  ┌──────▼──────────┐
│   MongoDB      │  │    Redis     │  │   Cloudinary    │
│   Atlas        │  │   (Cache +   │  │  (Images /      │
│   (Primary DB) │  │    Session)  │  │   Media)        │
└────────────────┘  └──────────────┘  └─────────────────┘
```

---

## Component Breakdown

### 1. Frontend (React + Vite)

| Layer        | Technology         | Responsibility                        |
|--------------|--------------------|---------------------------------------|
| UI Layer     | React 18           | Component rendering                   |
| State        | Redux Toolkit      | Global state, async actions           |
| Routing      | React Router v6    | SPA navigation, protected routes      |
| Data Fetching| RTK Query / Axios  | API calls, cache invalidation         |
| Styling      | Tailwind CSS       | Utility-first styling                 |
| Payments     | Stripe.js          | PCI-compliant payment UI              |

### 2. Backend (Express + Node.js)

| Layer          | Technology       | Responsibility                        |
|----------------|------------------|---------------------------------------|
| HTTP Server    | Express.js       | REST API, middleware chain            |
| Authentication | JWT + bcrypt     | Token issuance, refresh, hashing      |
| Authorization  | Custom RBAC      | Role-based route guards               |
| Validation     | Joi / Zod        | Request schema validation             |
| Caching        | Redis            | Product/session cache, rate limiting  |
| File Uploads   | Multer + Cloudinary | Image processing & storage         |
| Email          | Nodemailer       | Transactional emails                  |
| WebSocket      | Socket.io        | Real-time order/notification updates  |

### 3. Database (MongoDB)

| Collection   | Description                              |
|--------------|------------------------------------------|
| users        | User accounts, roles, addresses          |
| products     | Listings, variants, inventory            |
| categories   | Hierarchical product categories          |
| orders       | Order lifecycle & line items             |
| reviews      | Product reviews and ratings              |
| carts        | Shopping cart per user session           |
| payments     | Stripe payment records                   |
| notifications| System/user notification records         |

---

## Data Flow

### User Places an Order

```
1. User clicks "Place Order" on frontend
       ↓
2. Redux dispatches createOrder thunk
       ↓
3. RTK Query → POST /api/orders
       ↓
4. Express Router → Order Controller
       ↓
5. Middleware: Authenticate JWT → Authorize user
       ↓
6. Validate request body (Joi)
       ↓
7. Create Stripe PaymentIntent → return clientSecret
       ↓
8. Frontend confirms payment using Stripe.js
       ↓
9. Stripe webhook → POST /api/payments/webhook
       ↓
10. Webhook handler: verify signature → update order status
       ↓
11. Emit real-time event via Socket.io
       ↓
12. Send confirmation email via Nodemailer
       ↓
13. Invalidate Redis cache for user orders
```

---

## Caching Strategy

```
┌─────────────────────────────────────────────────────────┐
│                     Redis Cache Layers                  │
├──────────────────┬──────────────────────────────────────┤
│  Cache Key       │  TTL   │  Description                │
├──────────────────┼─────────┼─────────────────────────────┤
│  product:{id}    │  10 min │  Single product data        │
│  products:page:* │  5 min  │  Paginated product lists    │
│  category:{slug} │  30 min │  Category with products     │
│  user:{id}:cart  │  1 hr   │  User's shopping cart       │
│  user:{id}:orders│  5 min  │  User order history         │
│  rate:{ip}       │  1 min  │  Rate limiting counters     │
└──────────────────┴─────────┴─────────────────────────────┘
```

---

## Scalability Considerations

- **Horizontal Scaling**: Stateless Express servers behind Nginx load balancer
- **Database**: MongoDB Atlas with replica sets for high availability
- **Session Storage**: Redis shared session store for multi-instance deployments
- **CDN**: Cloudinary CDN for global image delivery
- **Queue**: BullMQ (Redis-backed) for async email and notification jobs
- **Containerization**: Docker makes each service independently deployable

---

## Security Architecture

```
Browser → HTTPS → Nginx → Rate Limiter → Helmet → JWT Auth → RBAC → Controller
                                ↑
                          Firewall / WAF
```

- All traffic encrypted with TLS 1.3
- HTTP headers hardened with Helmet.js
- CORS restricted to known origins
- SQL/NoSQL injection prevention via Mongoose strict schemas and Joi validation
- Secrets stored in environment variables (never in source)

See [SECURITY.md](./SECURITY.md) for full details.
