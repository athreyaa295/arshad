# 📡 API Documentation — Arshad E-Commerce

## Base URL

```
Development:  http://localhost:5000/api
Production:   https://api.arshadstore.com/api
```

## Authentication

All protected routes require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <access_token>
```

## Response Format

All responses follow this structure:

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Paginated Success:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 250,
    "pages": 13
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

---

## HTTP Status Codes

| Code | Meaning                  |
|------|--------------------------|
| 200  | OK                       |
| 201  | Created                  |
| 400  | Bad Request              |
| 401  | Unauthorized             |
| 403  | Forbidden                |
| 404  | Not Found                |
| 409  | Conflict                 |
| 422  | Unprocessable Entity     |
| 429  | Too Many Requests        |
| 500  | Internal Server Error    |

---

## 🔐 Auth Endpoints

| Method | Endpoint                        | Auth | Description             |
|--------|---------------------------------|------|-------------------------|
| POST   | /auth/register                  | ❌   | Register new user       |
| POST   | /auth/login                     | ❌   | Login user              |
| POST   | /auth/logout                    | ✅   | Logout user             |
| POST   | /auth/refresh-token             | ❌   | Refresh access token    |
| GET    | /auth/verify-email/:token       | ❌   | Verify email address    |
| POST   | /auth/forgot-password           | ❌   | Send password reset     |
| POST   | /auth/reset-password/:token     | ❌   | Reset password          |
| GET    | /auth/me                        | ✅   | Get current user        |

### POST /auth/register

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Arshad Khan",
  "email": "arshad@example.com",
  "password": "SecurePass@123"
}
```

---

## 👤 User Endpoints

| Method | Endpoint                    | Auth | Description               |
|--------|-----------------------------|------|---------------------------|
| GET    | /users/profile              | ✅   | Get own profile           |
| PUT    | /users/profile              | ✅   | Update profile            |
| PUT    | /users/change-password      | ✅   | Change password           |
| POST   | /users/avatar               | ✅   | Upload profile picture    |
| GET    | /users/wishlist             | ✅   | Get wishlist              |
| POST   | /users/wishlist/:productId  | ✅   | Add to wishlist           |
| DELETE | /users/wishlist/:productId  | ✅   | Remove from wishlist      |
| GET    | /users/addresses            | ✅   | Get saved addresses       |
| POST   | /users/addresses            | ✅   | Add new address           |
| PUT    | /users/addresses/:id        | ✅   | Update address            |
| DELETE | /users/addresses/:id        | ✅   | Delete address            |

---

## 📦 Product Endpoints

| Method | Endpoint                        | Auth  | Description                 |
|--------|---------------------------------|-------|-----------------------------|
| GET    | /products                       | ❌    | List products (paginated)   |
| GET    | /products/featured              | ❌    | Featured products           |
| GET    | /products/search                | ❌    | Full-text search            |
| GET    | /products/:id                   | ❌    | Single product detail       |
| GET    | /products/slug/:slug            | ❌    | Product by slug             |
| GET    | /products/:id/related           | ❌    | Related products            |
| GET    | /products/:id/reviews           | ❌    | Product reviews             |
| POST   | /products/:id/reviews           | ✅    | Add review                  |
| DELETE | /products/:id/reviews/:reviewId | ✅    | Delete own review           |

### GET /products — Query Parameters

| Param      | Type    | Example        | Description                   |
|------------|---------|----------------|-------------------------------|
| page       | number  | `1`            | Page number                   |
| limit      | number  | `20`           | Items per page (max 50)       |
| category   | string  | `electronics`  | Filter by category slug       |
| brand      | string  | `Samsung`      | Filter by brand               |
| minPrice   | number  | `1000`         | Minimum price filter          |
| maxPrice   | number  | `50000`        | Maximum price filter          |
| rating     | number  | `4`            | Minimum rating filter         |
| sort       | string  | `price_asc`    | Sort: `price_asc`, `price_desc`, `rating`, `newest`, `popular` |
| inStock    | boolean | `true`         | Only in-stock items           |

---

## 🛒 Cart Endpoints

| Method | Endpoint            | Auth | Description              |
|--------|---------------------|------|--------------------------|
| GET    | /cart               | ✅   | Get user's cart          |
| POST   | /cart               | ✅   | Add item to cart         |
| PUT    | /cart/:itemId       | ✅   | Update item quantity     |
| DELETE | /cart/:itemId       | ✅   | Remove item from cart    |
| DELETE | /cart               | ✅   | Clear entire cart        |

### POST /cart

```json
{
  "productId": "64f1a...",
  "quantity": 2,
  "variant": { "type": "size", "value": "M" }
}
```

---

## 📋 Order Endpoints

| Method | Endpoint                    | Auth | Description              |
|--------|-----------------------------|------|--------------------------|
| POST   | /orders/checkout            | ✅   | Create order + PaymentIntent|
| GET    | /orders                     | ✅   | Get user's orders        |
| GET    | /orders/:id                 | ✅   | Get order details        |
| POST   | /orders/:id/cancel          | ✅   | Cancel order             |
| POST   | /orders/:id/return          | ✅   | Request return           |
| GET    | /orders/:id/track           | ✅   | Track shipment           |

### POST /orders/checkout

```json
{
  "items": [
    { "productId": "64f1a...", "quantity": 2, "variant": { "type": "size", "value": "L" } }
  ],
  "shippingAddress": {
    "fullName": "Arshad Khan",
    "addressLine1": "12, Gandhi Nagar",
    "city": "Erode",
    "state": "Tamil Nadu",
    "pincode": "638001",
    "phone": "9876543210"
  },
  "couponCode": "SAVE10"
}
```

**Response:**
```json
{
  "success": true,
  "clientSecret": "pi_xxx_secret_xxx",
  "orderId": "64f2b...",
  "orderSummary": {
    "subtotal": 1999,
    "shippingCost": 0,
    "taxAmount": 359.82,
    "discountAmount": 199.9,
    "totalAmount": 2158.92
  }
}
```

---

## 💳 Payment Endpoints

| Method | Endpoint                    | Auth  | Description               |
|--------|-----------------------------|-------|---------------------------|
| POST   | /payments/webhook           | ❌*   | Stripe webhook handler    |
| GET    | /payments/:orderId          | ✅    | Get payment details       |

> *Stripe's own signature verification secures the webhook endpoint.

---

## 🗂️ Category Endpoints

| Method | Endpoint            | Auth | Description              |
|--------|---------------------|------|--------------------------|
| GET    | /categories         | ❌   | Get all categories       |
| GET    | /categories/:slug   | ❌   | Get category + products  |
| GET    | /categories/tree    | ❌   | Nested category tree     |

---

## 🔔 Notification Endpoints

| Method | Endpoint                      | Auth | Description              |
|--------|-------------------------------|------|--------------------------|
| GET    | /notifications                | ✅   | Get user notifications   |
| PATCH  | /notifications/:id/read       | ✅   | Mark notification read   |
| PATCH  | /notifications/read-all       | ✅   | Mark all as read         |
| DELETE | /notifications/:id            | ✅   | Delete notification      |

---

## 🛡️ Admin Endpoints

> All admin endpoints require `Authorization: Bearer <admin_token>`

| Method | Endpoint                          | Description               |
|--------|-----------------------------------|---------------------------|
| GET    | /admin/stats                      | Dashboard metrics         |
| GET    | /admin/products                   | List all products         |
| POST   | /admin/products                   | Create product            |
| PUT    | /admin/products/:id               | Update product            |
| DELETE | /admin/products/:id               | Delete product            |
| GET    | /admin/orders                     | All orders                |
| PATCH  | /admin/orders/:id/status          | Update order status       |
| POST   | /admin/orders/:id/refund          | Process refund            |
| GET    | /admin/users                      | All users                 |
| PATCH  | /admin/users/:id/role             | Update user role          |
| PATCH  | /admin/users/:id/ban              | Ban user                  |
| GET    | /admin/categories                 | All categories            |
| POST   | /admin/categories                 | Create category           |
| PUT    | /admin/categories/:id             | Update category           |
| DELETE | /admin/categories/:id             | Delete category           |
| GET    | /admin/reports/revenue            | Revenue report            |
| GET    | /admin/reports/export             | Export CSV                |
| POST   | /admin/notifications/broadcast    | Broadcast notification    |

---

## Rate Limiting

| Endpoint Group    | Limit              |
|-------------------|--------------------|
| /auth/login       | 10 req / 15 min    |
| /auth/register    | 5 req / hour       |
| /auth/*           | 20 req / 15 min    |
| /api/* (general)  | 100 req / min      |
| /admin/*          | 200 req / min      |

Rate limit headers returned:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1703123456
```

---

## Error Examples

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Valid email is required" },
    { "field": "password", "message": "Password must be at least 8 characters" }
  ]
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "message": "Token expired. Please log in again."
}
```

### Forbidden (403)
```json
{
  "success": false,
  "message": "Role 'user' is not permitted to access this resource"
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Product not found"
}
```

### Rate Limited (429)
```json
{
  "success": false,
  "message": "Too many requests. Please try again after 15 minutes."
}
```
