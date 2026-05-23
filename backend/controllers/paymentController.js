const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Cart = require('../models/Cart');

// @desc    Create Stripe checkout session
// @route   POST /api/payment/create-checkout-session
// @access  Private
const createCheckoutSession = async (req, res, next) => {
  try {
    const { shippingAddress, orderId } = req.body;

    let order;
    if (orderId) {
      order = await Order.findById(orderId);
    } else {
      const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ success: false, message: 'Cart is empty.' });
      }

      const orderItems = cart.items.map(item => ({
        product: item.product._id,
        title: item.product.title,
        image: item.product.images[0]?.url || '',
        price: item.product.price,
        quantity: item.quantity,
      }));

      const itemsPrice = orderItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
      const shippingPrice = itemsPrice > 499 ? 0 : 49;
      const taxPrice = parseFloat((itemsPrice * 0.18).toFixed(2));
      const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

      order = await Order.create({
        user: req.user._id,
        orderItems,
        shippingAddress,
        paymentMethod: 'stripe',
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
      });
    }

    const lineItems = order.orderItems.map(item => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: item.title,
          images: [item.image].filter(Boolean),
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    // Add shipping as line item if applicable
    if (order.shippingPrice > 0) {
      lineItems.push({
        price_data: {
          currency: 'inr',
          product_data: { name: 'Shipping' },
          unit_amount: Math.round(order.shippingPrice * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/order-success?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`,
      cancel_url: `${process.env.CLIENT_URL}/checkout`,
      customer_email: req.user.email,
      metadata: {
        orderId: order._id.toString(),
        userId: req.user._id.toString(),
      },
    });

    order.stripeSessionId = session.id;
    await order.save();

    res.json({ success: true, sessionId: session.id, sessionUrl: session.url, orderId: order._id });
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe webhook handler
// @route   POST /api/payment/webhook
// @access  Public (Stripe)
const stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    try {
      const order = await Order.findById(session.metadata.orderId);
      if (order) {
        order.isPaid = true;
        order.paidAt = new Date();
        order.orderStatus = 'processing';
        order.paymentResult = {
          id: session.payment_intent,
          status: session.payment_status,
          email_address: session.customer_email,
        };
        await order.save();
        await Cart.findOneAndUpdate({ user: session.metadata.userId }, { items: [] });
      }
    } catch (err) {
      console.error('Webhook processing error:', err);
    }
  }

  res.json({ received: true });
};

// @desc    Get session status
// @route   GET /api/payment/session/:sessionId
// @access  Private
const getSessionStatus = async (req, res, next) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    res.json({ success: true, status: session.payment_status, session });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCheckoutSession, stripeWebhook, getSessionStatus };
