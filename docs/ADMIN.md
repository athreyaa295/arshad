# 🛠️ Admin Dashboard — Arshad E-Commerce

## Overview

The Admin Dashboard provides full control over the e-commerce platform. It is accessible at `/admin` and requires the `admin` role. All admin routes are protected by both JWT authentication and RBAC middleware.

---

## Access Control

```
/admin/*  →  authenticate  →  authorize('admin')  →  AdminController
```

Admin accounts are identified by `role: 'admin'` in the User collection. To promote a user to admin:

```javascript
// Using MongoDB shell or admin script
db.users.updateOne({ email: "admin@arshadstore.com" }, { $set: { role: "admin" } })
```

---

## Dashboard Sections

### 1. 📊 Overview / Analytics

**Route:** `/admin/dashboard`

Displays real-time business metrics:

| Metric                | Description                              |
|-----------------------|------------------------------------------|
| Total Revenue         | Lifetime revenue from paid orders        |
| Revenue (This Month)  | MTD revenue with % change from last month|
| New Users             | Users registered in the last 30 days     |
| Total Orders          | Cumulative and this-month order count    |
| Pending Orders        | Orders awaiting processing               |
| Top Products          | Best-selling products by revenue         |
| Low Stock Alerts      | Products with stock < 10 units           |

**API Endpoint:**
```
GET /api/admin/stats
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "totalRevenue": 2450000,
  "monthlyRevenue": 185000,
  "revenueGrowth": 12.4,
  "totalUsers": 1842,
  "newUsers": 243,
  "totalOrders": 3201,
  "pendingOrders": 47,
  "topProducts": [...],
  "lowStockProducts": [...]
}
```

---

### 2. 📦 Product Management

**Route:** `/admin/products`

#### List All Products
```
GET /api/admin/products?page=1&limit=20&search=shoes&category=footwear&status=active
```

#### Create Product
```
POST /api/admin/products
Content-Type: multipart/form-data
```

**Form Fields:**
| Field         | Type    | Required | Description                    |
|---------------|---------|----------|--------------------------------|
| name          | string  | ✅       | Product title                  |
| description   | string  | ✅       | Full product description       |
| price         | number  | ✅       | Base price in INR              |
| originalPrice | number  | ❌       | MRP for discount display       |
| category      | ObjectId| ✅       | Category reference             |
| brand         | string  | ✅       | Brand name                     |
| stock         | number  | ✅       | Available quantity             |
| images        | files   | ✅       | Up to 5 product images         |
| variants      | JSON    | ❌       | Size/color variant specs       |
| isFeatured    | boolean | ❌       | Show in featured section       |
| tags          | array   | ❌       | Search tags                    |

#### Update Product
```
PUT /api/admin/products/:id
```

#### Delete Product
```
DELETE /api/admin/products/:id
```

#### Toggle Featured Status
```
PATCH /api/admin/products/:id/featured
```

---

### 3. 📋 Order Management

**Route:** `/admin/orders`

#### List All Orders
```
GET /api/admin/orders?status=pending&page=1&limit=20&dateFrom=2024-01-01
```

**Filterable Statuses:**
- `pending_payment`
- `confirmed`
- `processing`
- `shipped`
- `delivered`
- `cancelled`
- `refund_requested`
- `refunded`

#### Update Order Status
```
PATCH /api/admin/orders/:id/status
```

**Body:**
```json
{
  "status": "shipped",
  "trackingNumber": "IND123456789",
  "carrier": "BlueDart",
  "estimatedDelivery": "2024-12-20"
}
```

#### Process Refund
```
POST /api/admin/orders/:id/refund
```

---

### 4. 👥 User Management

**Route:** `/admin/users`

#### List All Users
```
GET /api/admin/users?role=user&isActive=true&page=1
```

#### Get User Details
```
GET /api/admin/users/:id
```

Returns full user profile including:
- Personal information
- Order history with totals
- Account activity logs
- Address book

#### Update User Role
```
PATCH /api/admin/users/:id/role
```

**Body:** `{ "role": "seller" }`

#### Ban / Unban User
```
PATCH /api/admin/users/:id/ban
PATCH /api/admin/users/:id/unban
```

---

### 5. 🗂️ Category Management

**Route:** `/admin/categories`

#### Create Category
```
POST /api/admin/categories
```

**Body:**
```json
{
  "name": "Electronics",
  "slug": "electronics",
  "description": "All electronic items",
  "parent": null,
  "image": "file upload"
}
```

#### Nested Categories Support
Categories support one level of parent-child nesting:
```
Electronics
  └── Mobiles
  └── Laptops
  └── Headphones
Clothing
  └── Men
  └── Women
  └── Kids
```

---

### 6. 💰 Revenue & Reports

**Route:** `/admin/reports`

```
GET /api/admin/reports/revenue?period=monthly&year=2024
GET /api/admin/reports/orders?period=weekly
GET /api/admin/reports/products/top-selling?limit=10
GET /api/admin/reports/users/growth?period=monthly
```

**Export Reports:**
```
GET /api/admin/reports/export?type=orders&format=csv&dateFrom=2024-01-01&dateTo=2024-12-31
```
Returns a CSV file download.

---

### 7. 🔔 Notification Management

Admins can send broadcast notifications:

```
POST /api/admin/notifications/broadcast
```

**Body:**
```json
{
  "title": "Weekend Sale!",
  "message": "Get up to 50% off on all electronics this weekend.",
  "type": "promotion",
  "targetRole": "user"
}
```

---

## Admin Route Summary

| Method | Endpoint                          | Description               |
|--------|-----------------------------------|---------------------------|
| GET    | /api/admin/stats                  | Dashboard metrics         |
| GET    | /api/admin/products               | List all products         |
| POST   | /api/admin/products               | Create product            |
| PUT    | /api/admin/products/:id           | Update product            |
| DELETE | /api/admin/products/:id           | Delete product            |
| GET    | /api/admin/orders                 | List all orders           |
| PATCH  | /api/admin/orders/:id/status      | Update order status       |
| POST   | /api/admin/orders/:id/refund      | Refund order              |
| GET    | /api/admin/users                  | List all users            |
| GET    | /api/admin/users/:id              | Get user detail           |
| PATCH  | /api/admin/users/:id/role         | Change user role          |
| PATCH  | /api/admin/users/:id/ban          | Ban user                  |
| GET    | /api/admin/categories             | List categories           |
| POST   | /api/admin/categories             | Create category           |
| PUT    | /api/admin/categories/:id         | Update category           |
| DELETE | /api/admin/categories/:id         | Delete category           |
| GET    | /api/admin/reports/revenue        | Revenue reports           |
| GET    | /api/admin/reports/export         | Export CSV reports        |
| POST   | /api/admin/notifications/broadcast| Broadcast notification    |

---

## Admin Seeder

Run the admin seed script to create the first admin user:

```bash
cd server
npm run seed:admin
```

This creates:
- **Email:** `admin@arshadstore.com`
- **Password:** `Admin@1234`

> ⚠️ Change the default admin password immediately after first login!
