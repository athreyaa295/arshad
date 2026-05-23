# Product Requirements Document (PRD): IKRAFANCY E-Commerce Platform

## 1. Project Overview
**Name:** IKRAFANCY
**Type:** Complete, Production-Ready E-Commerce Platform (Alibaba/Amazon inspired)
**Stack:** MERN Stack (MongoDB, Express.js, React.js/Next.js, Node.js)
**Target:** Scalable, enterprise-grade architecture with a mobile-first, app-like UI.

## 2. Technology Stack
*   **Frontend:** Next.js (React) for built-in SEO optimization, SSR/SSG capabilities.
*   **Styling:** Tailwind CSS for a premium, clean, mobile-first design.
*   **Backend:** Node.js with Express.js modular REST APIs.
*   **Database:** MongoDB Atlas (Database: `arshad_ecommerce`).
*   **Authentication:** JWT (JSON Web Tokens) with secure HTTP-only cookies/localStorage.
*   **State Management:** Redux Toolkit or Zustand.
*   **Media Storage:** Cloudinary for image uploads.

## 3. Core Features (User Panel)
*   **Authentication:** Secure registration & login.
*   **Product Browsing:** Filter by categories: Stationary, Jewellery, Electronics, Toys, Sports.
*   **Search & Filtering:** Dynamic search with auto-complete, price/rating filters.
*   **Product Details:** Image gallery, detailed description, specs, and reviews.
*   **Cart System:** Real-time adding/removing with DB sync & localStorage persistence.
*   **User Actions:** Wishlist, order history, profile management.
*   **Checkout:** Seamless checkout workflow with Razorpay integration (or robust dummy payment layer).

## 4. Core Features (Admin Panel)
*   **Secure Access:** Role-based access control (Admin only).
*   **Dashboard Analytics:** Sales metrics, user count, active orders.
*   **Inventory Management:** Full CRUD (Create, Read, Update, Delete) for products.
*   **Order Management:** Track, update statuses (Pending, Shipped, Delivered).
*   **User Management:** View registered users, roles, and ban capabilities.

## 5. UI/UX Specifications
*   **Design Language:** Clean, modern, vibrant (Alibaba/Amazon aesthetics).
*   **Layout:** Card-based product grids, sticky headers, bottom navigation for mobile.
*   **Responsiveness:** Mobile-first approach scaling up to desktop.
*   **Animations:** Smooth micro-interactions & transitions using Framer Motion/Tailwind.
*   **Performance:** Fast loading (Lazy loading images, pagination).
*   **Theme:** Dark mode toggle support.

## 6. Database Schema Structure
Products will be stored in `arshad_ecommerce` with the following schema fields:
```javascript
{
  name: String,
  description: String,
  price: Number,
  category: String, // Stationary, Jewellery, Electronics, Toys, Sports
  images: [String], // Cloudinary URLs
  stock: Number,
  rating: Number,
  numReviews: Number
}
```

## 7. REST API Structure
### Auth Routes
*   `POST /api/auth/register` - Create new user
*   `POST /api/auth/login` - Authenticate user & return token

### Product Routes
*   `GET /api/products` - Get all products (supports pagination, search, category filters)
*   `POST /api/products` - Create product (Admin)
*   `PUT /api/products/:id` - Update product (Admin)
*   `DELETE /api/products/:id` - Delete product (Admin)

### Cart Routes
*   `GET /api/cart` - Get current user's cart
*   `POST /api/cart` - Add item/update quantity
*   `DELETE /api/cart/:id` - Remove item from cart

### Order Routes
*   `POST /api/orders` - Place a new order
*   `GET /api/orders` - Get user orders (or all orders for Admin)

## 8. Deployment Strategy
*   **Frontend:** Deployed to **Vercel** for optimal Next.js edge performance.
*   **Backend:** Deployed to **Render** or **Railway** (Node.js environment).
*   **Database:** Hosted on **MongoDB Atlas**.
*   **Configuration:** `.env` setups required for `MONGO_URI`, `JWT_SECRET`, payment keys, and Cloudinary credentials.

## 9. Project Structure
```text
IKRAFANCY/
├── client/           # Next.js Frontend
│   ├── app/          # Next.js App Router
│   ├── components/   # Reusable UI cards, inputs
│   ├── lib/          # API services, Redux store
│   └── public/       # Static assets
└── server/           # Node.js Backend
    ├── config/       # DB connection prep
    ├── controllers/  # API logic
    ├── models/       # Mongoose schemas
    ├── routes/       # Express router definitions
    └── middlewares/  # JWT auth, error handlers
```
