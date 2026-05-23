# 🔒 Security Practices — Arshad E-Commerce

## Overview

Security is a first-class concern in Arshad E-Commerce. This document outlines all security measures implemented across the frontend, backend, infrastructure, and development practices.

---

## Security Layers

```
Internet
   │
   ▼
[Cloudflare / WAF]         ← DDoS protection, IP reputation
   │
   ▼
[Nginx]                    ← TLS 1.3, security headers, rate limiting
   │
   ▼
[Express Middleware]        ← Helmet, CORS, rate limiter, body size limits
   │
   ▼
[Authentication]           ← JWT verification, token rotation
   │
   ▼
[Authorization (RBAC)]     ← Role-based access control
   │
   ▼
[Validation Layer]         ← Input validation & sanitization (Joi/Zod)
   │
   ▼
[Business Logic]           ← Controllers
   │
   ▼
[MongoDB]                  ← Mongoose strict schemas, no raw queries
```

---

## 1. Authentication Security

### JWT Best Practices
- **Short-lived access tokens** (15 minutes) — minimizes exposure window
- **HttpOnly Refresh Token cookies** — immune to XSS attacks
- **Refresh token rotation** — old token invalidated on each refresh
- **Refresh token storage in Redis** — enables instant revocation
- **Token blacklisting** on logout

```javascript
// Refresh token rotation
const rotateRefreshToken = async (userId, oldToken) => {
  // Invalidate old token in Redis
  await redis.del(`refresh:${hashToken(oldToken)}`);

  // Generate new token
  const newToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '7d'
  });

  // Store new token hash in Redis with TTL
  await redis.setex(`refresh:${hashToken(newToken)}`, 7 * 24 * 60 * 60, userId.toString());

  return newToken;
};
```

### Password Security
- **bcrypt** with **salt rounds = 12** (computationally expensive for attackers)
- Password reset tokens: **64-byte crypto random**, SHA-256 hashed in DB
- Reset tokens expire in **15 minutes**
- Password requirements enforced server-side (min 8 chars, complexity rules)

```javascript
// Password validation schema (Joi)
const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
  .required()
  .messages({
    'string.pattern.base': 'Password must contain uppercase, lowercase, number, and special character'
  });
```

---

## 2. Input Validation & Sanitization

All incoming request bodies are validated with **Joi** before reaching controllers:

```javascript
// middleware/validate.js
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,      // Return all errors, not just first
    stripUnknown: true,     // Remove unknown fields
    allowUnknown: false     // Reject unexpected fields
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.details.map(d => ({
        field: d.path.join('.'),
        message: d.message.replace(/['"]/g, '')
      }))
    });
  }

  req.body = value; // Use validated/sanitized value
  next();
};
```

### NoSQL Injection Prevention
Mongoose's strict schema mode prevents arbitrary operator injection:

```javascript
// ❌ Dangerous (raw query — never do this)
User.findOne({ email: req.body.email }); // Could accept { $gt: '' }

// ✅ Safe (Joi validates and strips $ operators)
const { email } = await loginSchema.validateAsync(req.body);
User.findOne({ email }); // email is a clean string
```

---

## 3. HTTP Security Headers (Helmet)

```javascript
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'js.stripe.com'],
      frameSrc: ["'self'", 'js.stripe.com'],
      connectSrc: ["'self'", 'api.stripe.com'],
      imgSrc: ["'self'", 'data:', 'res.cloudinary.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
      fontSrc: ["'self'", 'fonts.gstatic.com']
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 63072000,    // 2 years
    includeSubDomains: true,
    preload: true
  }
}));
```

**Headers set by Helmet:**

| Header                         | Value / Purpose                            |
|--------------------------------|--------------------------------------------|
| `X-Frame-Options`              | SAMEORIGIN — prevent clickjacking          |
| `X-Content-Type-Options`       | nosniff — prevent MIME sniffing            |
| `X-XSS-Protection`             | 1; mode=block                              |
| `Strict-Transport-Security`    | Max-age 2 years, HSTS preload              |
| `Content-Security-Policy`      | Whitelist trusted script/style/img sources |
| `Referrer-Policy`              | strict-origin-when-cross-origin            |
| `Permissions-Policy`           | Restrict camera, microphone, geolocation   |

---

## 4. CORS Configuration

```javascript
const cors = require('cors');

const allowedOrigins = [
  'http://localhost:5173',         // Local dev
  'https://arshadstore.com',       // Production
  'https://www.arshadstore.com'    // www subdomain
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: ${origin}`));
    }
  },
  credentials: true,               // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## 5. Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const { redisClient } = require('./config/redis');

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,        // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({ client: redisClient }),
  message: { success: false, message: 'Too many requests. Slow down!' }
});

// Strict auth rate limit
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 10,                    // 10 login attempts per IP
  store: new RedisStore({ client: redisClient }),
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' }
});

app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
```

---

## 6. Request Size Limits

```javascript
// Prevent large payload attacks
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Exception for file uploads (handled by multer with limits)
const upload = multer({
  limits: {
    fileSize: 5 * 1024 * 1024,  // 5MB per file
    files: 5                    // Max 5 files per request
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
  }
});
```

---

## 7. Stripe Payment Security

- **Never store raw card numbers** — all card data handled by Stripe Elements (PCI DSS compliant)
- **Verify Stripe webhook signatures** — prevent fake webhook events
- **Recalculate order total on server** — never trust client-side prices
- **Idempotency keys** — prevent duplicate charges

```javascript
// Always verify payment amount server-side
const serverCalculatedTotal = await calculateOrderTotal(items, couponCode);
const paymentIntent = await stripe.paymentIntents.create({
  amount: Math.round(serverCalculatedTotal * 100),
  currency: 'inr',
  idempotency_key: `order-${userId}-${Date.now()}` // Prevent double charges
});
```

---

## 8. Environment & Secrets Management

```bash
# ✅ DO
# - Store all secrets in environment variables
# - Use different secrets for dev/staging/production
# - Rotate secrets periodically

# ❌ NEVER DO
# - Hard-code secrets in source code
# - Commit .env files to Git
# - Log secrets to console
# - Share secrets in Slack/email
```

**`.gitignore` — Always exclude:**
```gitignore
.env
.env.local
.env.production
*.pem
*.key
*.cert
server/.env
client/.env
```

**Secret rotation checklist:**
- [ ] JWT secrets rotated every 90 days
- [ ] Database passwords rotated every 90 days
- [ ] Stripe keys rotated if suspected compromise
- [ ] SSH keys rotated every 180 days

---

## 9. Database Security

```javascript
// Mongoose connection with security options
mongoose.connect(process.env.MONGO_URI, {
  authSource: 'admin',
  ssl: true,                           // Encrypted connection
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
});

// Schema-level security
const userSchema = new mongoose.Schema({
  password: { type: String, select: false },  // Never returned in queries
  // ...
});

// Always use .select('-password') when querying users
const user = await User.findById(id).select('-password -refreshTokens');
```

---

## 10. Error Handling — Never Leak Stack Traces

```javascript
// middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error(err); // Log full error internally

  // Never send stack traces to client in production
  const isDev = process.env.NODE_ENV === 'development';

  res.status(err.statusCode || 500).json({
    success: false,
    message: isDev ? err.message : 'Internal server error',
    ...(isDev && { stack: err.stack })
  });
};
```

---

## Security Checklist

### Before Going Live

- [ ] All secrets moved to environment variables
- [ ] `.env` files excluded in `.gitignore`
- [ ] HTTPS configured with valid SSL certificate
- [ ] HSTS enabled with preload
- [ ] All Helmet headers configured
- [ ] CORS restricted to production domain only
- [ ] Rate limiting enabled on all auth endpoints
- [ ] Stripe webhook signature verification enabled
- [ ] MongoDB authentication enabled
- [ ] MongoDB not exposed publicly (internal Docker network only)
- [ ] Redis password protected
- [ ] Redis not exposed publicly
- [ ] Server error messages do not expose stack traces in production
- [ ] Admin routes protected with RBAC middleware
- [ ] File upload type and size validations in place
- [ ] Input validation on all POST/PUT endpoints

### Ongoing

- [ ] Dependencies scanned with `npm audit` monthly
- [ ] Secrets rotated every 90 days
- [ ] Log monitoring set up (Sentry / Datadog)
- [ ] SSL certificate auto-renewal configured
- [ ] Database backups running daily

---

## Dependency Auditing

```bash
# Check for vulnerabilities
npm audit

# Auto-fix non-breaking vulnerabilities
npm audit fix

# Check for outdated packages
npm outdated

# Use Snyk for deeper scanning
npx snyk test
```

---

## Reporting Security Issues

If you discover a security vulnerability, please email **security@arshadstore.com** instead of opening a public GitHub issue. We will respond within 48 hours.
