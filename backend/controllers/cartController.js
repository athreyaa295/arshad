const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'title price images stock isActive category brand',
    });

    if (!cart) {
      return res.json({ success: true, cart: { items: [], total: 0 } });
    }

    // Filter out inactive products
    const validItems = cart.items.filter(item => item.product && item.product.isActive);
    const total = validItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    res.json({ success: true, cart: { ...cart.toObject(), items: validItems, total } });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} items in stock.` });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      const newQty = cart.items[existingItemIndex].quantity + quantity;
      if (newQty > product.stock) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} items in stock.` });
      }
      cart.items[existingItemIndex].quantity = newQty;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    await cart.populate({ path: 'items.product', select: 'title price images stock category brand' });

    const total = cart.items.reduce((sum, item) => {
      return item.product ? sum + item.product.price * item.quantity : sum;
    }, 0);

    res.json({ success: true, message: 'Added to cart!', cart: { ...cart.toObject(), total } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;

    if (quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    const product = await Product.findById(productId);
    if (product && quantity > product.stock) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} in stock.` });
    }

    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id, 'items.product': productId },
      { $set: { 'items.$.quantity': quantity } },
      { new: true }
    ).populate({ path: 'items.product', select: 'title price images stock category brand' });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart item not found.' });
    }

    const total = cart.items.reduce((sum, item) => {
      return item.product ? sum + item.product.price * item.quantity : sum;
    }, 0);

    res.json({ success: true, cart: { ...cart.toObject(), total } });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { items: { product: req.params.productId } } },
      { new: true }
    ).populate({ path: 'items.product', select: 'title price images stock category brand' });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }

    const total = cart.items.reduce((sum, item) => {
      return item.product ? sum + item.product.price * item.quantity : sum;
    }, 0);

    res.json({ success: true, message: 'Item removed from cart.', cart: { ...cart.toObject(), total } });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
