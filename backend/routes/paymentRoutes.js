const express = require('express');
const router = express.Router();
const { createCheckoutSession, stripeWebhook, getSessionStatus } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Webhook must use raw body - handled in server.js before express.json()
router.post('/webhook', stripeWebhook);
router.post('/create-checkout-session', protect, createCheckoutSession);
router.get('/session/:sessionId', protect, getSessionStatus);

module.exports = router;
