const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const goldRentRoutes = require('./routes/goldRentRoutes');
const posterRoutes = require('./routes/posterRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { initCronJobs } = require('./services/cronScheduler');
const path = require('path');

const app = express();

// Trust proxy (for Render/Railway behind reverse proxy)
app.set('trust proxy', 1);

// ── Stripe webhook needs raw body BEFORE json parser ──
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }));

// ── Security middleware ──
app.use(helmet({ crossOriginEmbedderPolicy: false, contentSecurityPolicy: false }));

app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:3000',
    'http://10.0.2.2:5001',
    'http://10.113.25.243:5001',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Rate limiting ──
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);

// ── Parsers ──
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── Serve uploaded poster files ──
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── API Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/gold-rent', goldRentRoutes);
app.use('/api/posters', posterRoutes);

// ── Health Check ──
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Arshad E-Commerce API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

// ── Error handlers (must be last) ──
app.use(notFound);
app.use(errorHandler);

// ── Connect DB & Start ──
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n🛍️  Arshad E-Commerce Server`);
    console.log(`🚀  Running on port ${PORT}`);
    console.log(`🌍  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📡  Health: http://localhost:${PORT}/api/health\n`);

    // ── Initialize Cron Jobs for automated poster generation ──
    initCronJobs();
  });
});

module.exports = app;
