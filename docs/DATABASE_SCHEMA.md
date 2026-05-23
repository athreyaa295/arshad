# 🗄️ Database Schema — Arshad E-Commerce

## Overview

Arshad E-Commerce uses **MongoDB** with **Mongoose ODM**. Below are all collection schemas with field definitions, validations, and relationships.

---

## Collections Overview

```
MongoDB: arshad_ecommerce
├── users
├── products
├── categories
├── orders
├── reviews
├── carts
├── payments
├── addresses
└── notifications
```

---

## 1. Users Collection

```javascript
// models/User.js
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false  // Never returned in queries
  },
  role: {
    type: String,
    enum: ['user', 'seller', 'admin'],
    default: 'user'
  },
  avatar: {
    public_id: String,
    url: String
  },
  phone: {
    type: String,
    match: [/^[6-9]\d{9}$/, 'Invalid Indian phone number']
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isBanned: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshTokens: [String],  // Store hashed refresh tokens
  lastLogin: Date,
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }]
}, {
  timestamps: true  // createdAt, updatedAt
});
```

**Indexes:**
```javascript
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });
```

---

## 2. Products Collection

```javascript
// models/Product.js
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number  // MRP for showing discount
  },
  discountPercentage: {
    type: Number,
    get: function() {
      if (!this.originalPrice) return 0;
      return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
    }
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  brand: {
    type: String,
    required: true
  },
  images: [{
    public_id: { type: String, required: true },
    url: { type: String, required: true }
  }],
  variants: [{
    type: { type: String, enum: ['size', 'color', 'storage'] },
    value: String,
    stock: Number,
    priceModifier: { type: Number, default: 0 }
  }],
  stock: {
    type: Number,
    required: true,
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  ratings: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  tags: [String],
  isFeatured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  specifications: mongoose.Schema.Types.Mixed,
  weight: Number,    // in grams
  dimensions: {
    length: Number,
    width: Number,
    height: Number
  }
}, {
  timestamps: true,
  toJSON: { getters: true }
});
```

**Indexes:**
```javascript
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ ratings: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ slug: 1 }, { unique: true });
```

---

## 3. Categories Collection

```javascript
// models/Category.js
const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: String,
  image: {
    public_id: String,
    url: String
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0  // For custom sorting in navigation
  }
}, {
  timestamps: true
});
```

---

## 4. Orders Collection

```javascript
// models/Order.js
const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: String,       // Snapshot at purchase time
    image: String,      // Snapshot at purchase time
    price: Number,      // Snapshot at purchase time
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    variant: {
      type: String,
      value: String
    }
  }],
  shippingAddress: {
    fullName: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    phone: { type: String, required: true }
  },
  subtotal: { type: Number, required: true },
  shippingCost: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  couponCode: String,
  status: {
    type: String,
    enum: [
      'pending_payment',
      'confirmed',
      'processing',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'refund_requested',
      'refunded'
    ],
    default: 'pending_payment'
  },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'cod'],
    default: 'stripe'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentIntentId: String,   // Stripe PaymentIntent ID
  refundId: String,          // Stripe Refund ID
  trackingNumber: String,
  carrier: String,
  estimatedDelivery: Date,
  deliveredAt: Date,
  paidAt: Date,
  cancelledAt: Date,
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }]
}, {
  timestamps: true
});
```

**Indexes:**
```javascript
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentIntentId: 1 });
orderSchema.index({ createdAt: -1 });
```

---

## 5. Reviews Collection

```javascript
// models/Review.js
const reviewSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'  // Only verified purchase reviews
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    maxlength: 100
  },
  comment: {
    type: String,
    required: true,
    maxlength: 1000
  },
  images: [{
    public_id: String,
    url: String
  }],
  isVerifiedPurchase: {
    type: Boolean,
    default: false
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  isApproved: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// One review per user per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
```

---

## 6. Carts Collection

```javascript
// models/Cart.js
const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    variant: {
      type: String,
      value: String
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});
```

---

## 7. Payments Collection

```javascript
// models/Payment.js
const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stripePaymentIntentId: {
    type: String,
    required: true,
    unique: true
  },
  stripeChargeId: String,
  amount: { type: Number, required: true },
  currency: { type: String, default: 'inr' },
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String  // card, upi, netbanking, etc.
  },
  receiptUrl: String,
  refunds: [{
    refundId: String,
    amount: Number,
    reason: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});
```

---

## 8. Notifications Collection

```javascript
// models/Notification.js
const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['order', 'payment', 'promotion', 'system', 'review'],
    default: 'system'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  link: String,  // Deep link on frontend
  metadata: mongoose.Schema.Types.Mixed
}, {
  timestamps: true
});

notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });
```

---

## Entity Relationship Overview

```
User ──────────────────────────┐
  │                            │
  ├── has many → Orders        │
  │              │             │
  │              └── has many → OrderItems → Products
  │                                          │
  ├── has one ──► Cart                       ├── belongs to → Category
  │              └── has many → CartItems ──►│
  │                                          └── has many → Reviews ◄── User
  ├── has many → Reviews
  │
  ├── has many → Notifications
  │
  └── many-to-many → Wishlist (Products)
```

---

## Indexing Strategy Summary

| Collection    | Indexes                                      |
|---------------|----------------------------------------------|
| users         | email (unique), role, createdAt              |
| products      | text (name, desc, tags), category, price, ratings, slug |
| categories    | name (unique), slug (unique), parent         |
| orders        | user+createdAt, status, paymentIntentId      |
| reviews       | product+user (unique), product, rating       |
| carts         | user (unique)                                |
| payments      | stripePaymentIntentId (unique), order, user  |
| notifications | user+isRead, createdAt                       |
