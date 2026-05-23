# 🔐 Authentication — Arshad E-Commerce

## Overview

Arshad uses **JWT (JSON Web Token)** based stateless authentication with a **dual-token strategy** (Access Token + Refresh Token) for secure, scalable session management.

---

## Auth Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                          LOGIN FLOW                                  │
│                                                                      │
│  Client         Server              MongoDB             Redis        │
│  ──────         ──────              ───────             ─────        │
│    │                │                   │                  │         │
│    │ POST /auth/login│                  │                  │         │
│    │──────────────►  │                  │                  │         │
│    │                 │ findOne({email})  │                  │         │
│    │                 │─────────────────►│                  │         │
│    │                 │◄─────────────────│                  │         │
│    │                 │                  │                  │         │
│    │                 │ bcrypt.compare()  │                  │         │
│    │                 │                  │                  │         │
│    │                 │ sign accessToken (15m)               │         │
│    │                 │ sign refreshToken (7d)               │         │
│    │                 │                  │                  │         │
│    │                 │ store refreshToken─────────────────►│         │
│    │                 │                  │                  │         │
│    │◄────────────────│                  │                  │         │
│    │ { accessToken } │                  │                  │         │
│    │ [refreshToken set as HttpOnly Cookie]                  │         │
│    │                 │                  │                  │         │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Token Strategy

| Token         | Storage        | Expiry | Purpose                           |
|---------------|----------------|--------|-----------------------------------|
| Access Token  | Memory (JS)    | 15 min | Authorize API requests            |
| Refresh Token | HttpOnly Cookie| 7 days | Obtain new access tokens silently |

### Why this approach?
- **Access Token in memory** → Not vulnerable to XSS (no localStorage)
- **Refresh Token as HttpOnly Cookie** → Not accessible to JavaScript → XSS safe
- **Short-lived Access Token** → Minimizes damage window if compromised
- **Refresh rotation** → Old refresh token invalidated on each use

---

## API Endpoints

### Register

```
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "Arshad Khan",
  "email": "arshad@example.com",
  "password": "SecurePass@123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "user": {
    "_id": "64f1a...",
    "name": "Arshad Khan",
    "email": "arshad@example.com",
    "role": "user",
    "isEmailVerified": false
  }
}
```

---

### Login

```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "arshad@example.com",
  "password": "SecurePass@123"
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "64f1a...",
    "name": "Arshad Khan",
    "role": "user"
  }
}
```
> Refresh token is set as `HttpOnly` cookie automatically.

---

### Refresh Access Token

```
POST /api/auth/refresh-token
```

> Reads refresh token from cookie automatically.

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Logout

```
POST /api/auth/logout
```

> Clears cookie and invalidates refresh token in Redis.

---

### Email Verification

```
GET /api/auth/verify-email/:token
```

---

### Forgot Password

```
POST /api/auth/forgot-password
```

**Request Body:**
```json
{ "email": "arshad@example.com" }
```

---

### Reset Password

```
POST /api/auth/reset-password/:token
```

**Request Body:**
```json
{
  "password": "NewSecurePass@456",
  "confirmPassword": "NewSecurePass@456"
}
```

---

## Middleware Implementation

### `authenticate.js`

```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

module.exports = authenticate;
```

### `authorize.js` (RBAC)

```javascript
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not permitted to access this resource`
      });
    }
    next();
  };
};

module.exports = authorize;
```

**Usage example:**
```javascript
router.delete('/products/:id', authenticate, authorize('admin'), deleteProduct);
```

---

## Role-Based Access Control (RBAC)

| Role    | Permissions                                            |
|---------|--------------------------------------------------------|
| `user`  | Browse, cart, wishlist, checkout, view own orders      |
| `seller`| All user permissions + manage own products             |
| `admin` | Full access — users, products, orders, settings        |

---

## Password Security

- **Hashing**: bcrypt with **salt rounds = 12**
- **Validation**: Minimum 8 chars, 1 uppercase, 1 number, 1 special char
- **Reset Token**: Crypto random 64-byte hex, SHA-256 hashed in DB, expires in 15 min

```javascript
// Hashing
const bcrypt = require('bcryptjs');
const hashedPassword = await bcrypt.hash(password, 12);

// Reset token generation
const crypto = require('crypto');
const resetToken = crypto.randomBytes(64).toString('hex');
const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
```

---

## Frontend Token Management

```javascript
// store/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../services/axiosInstance';

// Axios interceptor for silent token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const { data } = await axios.post('/auth/refresh-token');
      setAccessToken(data.accessToken);
      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      return axios(originalRequest);
    }
    return Promise.reject(error);
  }
);
```
