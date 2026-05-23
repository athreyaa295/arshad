# 💳 Payment Integration — Stripe

## Overview

Arshad E-Commerce uses **Stripe** as the primary payment gateway. The integration uses **Stripe Payment Intents** with webhooks for reliable, event-driven order fulfillment.

---

## Payment Flow

```
┌────────────────────────────────────────────────────────────────┐
│                        PAYMENT FLOW                            │
│                                                                │
│  Client                  Server               Stripe          │
│  ──────                  ──────               ──────          │
│    │                        │                    │            │
│    │ POST /orders/checkout   │                    │            │
│    │───────────────────────► │                    │            │
│    │                        │ Create PaymentIntent│            │
│    │                        │──────────────────► │            │
│    │                        │◄─────────────────── │            │
│    │◄──────────────────────  │                    │            │
│    │ { clientSecret }        │                    │            │
│    │                        │                    │            │
│    │ stripe.confirmPayment() │                    │            │
│    │──────────────────────────────────────────── ►│            │
│    │                        │                    │            │
│    │                        │◄── Webhook Event ── │            │
│    │                        │  payment_intent     │            │
│    │                        │  .succeeded         │            │
│    │                        │                    │            │
│    │                        │ Update order status │            │
│    │                        │ Send confirmation   │            │
│    │◄──────────────────────  │ email              │            │
│    │ Order confirmed!        │                    │            │
└────────────────────────────────────────────────────────────────┘
```

---

## Backend Implementation

### 1. Create Payment Intent

**Endpoint:** `POST /api/orders/checkout`

```javascript
// controllers/orderController.js
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const createCheckout = async (req, res) => {
  const { items, shippingAddress } = req.body;
  const userId = req.user._id;

  // Calculate total from DB (never trust client-side price)
  const productIds = items.map(i => i.productId);
  const products = await Product.find({ _id: { $in: productIds } });

  let totalAmount = 0;
  const lineItems = items.map(item => {
    const product = products.find(p => p._id.toString() === item.productId);
    if (!product) throw new Error(`Product ${item.productId} not found`);

    totalAmount += product.price * item.quantity;
    return {
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      image: product.images[0]
    };
  });

  // Create Stripe PaymentIntent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(totalAmount * 100), // in paise/cents
    currency: 'inr',
    metadata: {
      userId: userId.toString(),
      orderItems: JSON.stringify(lineItems.map(i => i.productId))
    }
  });

  // Create draft order in DB
  const order = await Order.create({
    user: userId,
    items: lineItems,
    shippingAddress,
    totalAmount,
    paymentIntentId: paymentIntent.id,
    status: 'pending_payment'
  });

  res.json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    orderId: order._id
  });
};
```

---

### 2. Stripe Webhook Handler

**Endpoint:** `POST /api/payments/webhook`

> ⚠️ This route must use `express.raw()` middleware, NOT `express.json()`

```javascript
// routes/paymentRoutes.js
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook
);

// controllers/paymentController.js
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
      await handlePaymentSuccess(event.data.object);
      break;

    case 'payment_intent.payment_failed':
      await handlePaymentFailure(event.data.object);
      break;

    case 'charge.refunded':
      await handleRefund(event.data.object);
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
};

const handlePaymentSuccess = async (paymentIntent) => {
  const order = await Order.findOneAndUpdate(
    { paymentIntentId: paymentIntent.id },
    {
      status: 'confirmed',
      paidAt: new Date(),
      paymentStatus: 'paid'
    },
    { new: true }
  ).populate('user', 'name email');

  if (order) {
    // Decrease product stock
    await decreaseStock(order.items);

    // Send confirmation email
    await sendOrderConfirmationEmail(order);

    // Emit real-time update
    io.to(order.user._id.toString()).emit('order:confirmed', { orderId: order._id });
  }
};
```

---

## Frontend Implementation

### 1. CheckoutForm Component

```jsx
// components/CheckoutForm.jsx
import { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';

const CheckoutForm = ({ orderId, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage('');

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/order-success?orderId=${orderId}`
      }
    });

    if (error) {
      setErrorMessage(error.message);
      setIsProcessing(false);
    }
    // On success → Stripe redirects to return_url
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {errorMessage && (
        <div className="error-message">{errorMessage}</div>
      )}
      <button disabled={isProcessing || !stripe}>
        {isProcessing ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};
```

### 2. Stripe Provider Setup

```jsx
// pages/Checkout.jsx
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const CheckoutPage = () => {
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    // Create checkout session and get clientSecret
    api.post('/orders/checkout', cartData)
      .then(res => setClientSecret(res.data.clientSecret));
  }, []);

  return clientSecret ? (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <CheckoutForm />
    </Elements>
  ) : <Spinner />;
};
```

---

## Refunds

**Endpoint:** `POST /api/orders/:id/refund`

```javascript
const refundOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order.paymentStatus !== 'paid') {
    return res.status(400).json({ message: 'Order is not paid' });
  }

  const refund = await stripe.refunds.create({
    payment_intent: order.paymentIntentId,
    amount: Math.round(order.totalAmount * 100) // full refund
  });

  await order.updateOne({
    paymentStatus: 'refunded',
    status: 'cancelled',
    refundId: refund.id
  });

  res.json({ success: true, refund });
};
```

---

## Supported Payment Methods

| Method             | Supported |
|--------------------|-----------|
| Visa / Mastercard  | ✅        |
| UPI (India)        | ✅        |
| Net Banking        | ✅        |
| Wallets (Paytm etc)| ✅        |
| BNPL / EMI         | ✅        |
| International Cards| ✅        |

---

## Test Cards

| Card Number           | Scenario               |
|-----------------------|------------------------|
| `4242 4242 4242 4242` | Payment success        |
| `4000 0025 0000 3155` | 3D Secure required     |
| `4000 0000 0000 9995` | Payment declined       |
| `4000 0000 0000 0002` | Card declined          |

> Use any future expiry date, any 3-digit CVV, any 5-digit ZIP.

---

## Webhook Events Handled

| Event                           | Action                          |
|---------------------------------|---------------------------------|
| `payment_intent.succeeded`      | Confirm order, reduce stock     |
| `payment_intent.payment_failed` | Mark order as failed            |
| `charge.refunded`               | Update order to refunded        |
| `customer.subscription.deleted` | Cancel premium subscription     |
