import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, updateCartItem, removeFromCart, clearCart } from '../redux/slices/cartSlice';
import { PageLoader } from '../components/Loader';
import { FiTrash2, FiPlus, FiMinus, FiArrowRight, FiShoppingBag, FiTag } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total, loading } = useSelector(s => s.cart);
  const { isAuthenticated } = useSelector(s => s.auth);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCart());
  }, [isAuthenticated]);

  const handleQtyChange = (productId, newQty) => {
    if (newQty < 1) return;
    dispatch(updateCartItem({ productId, quantity: newQty }));
  };

  const handleRemove = (productId, name) => {
    dispatch(removeFromCart(productId));
    toast.success(`${name} removed`);
  };

  const handleClear = () => {
    dispatch(clearCart());
    toast.success('Cart cleared');
  };

  const shippingCost = total > 499 ? 0 : 49;
  const taxAmount = parseFloat((total * 0.18).toFixed(2));
  const grandTotal = total + shippingCost + taxAmount;

  if (loading) return <PageLoader text="Loading cart..." />;

  if (!isAuthenticated) return (
    <div className="page-container py-20 text-center">
      <FiShoppingBag size={60} className="text-dark-600 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-dark-200 mb-2">Sign in to view your cart</h2>
      <p className="text-dark-400 mb-6">Account required to view cart</p>
    </div>
  );

  if (items.length === 0) return (
    <div className="page-container py-20 text-center">
      <FiShoppingBag size={60} className="text-dark-600 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-dark-200 mb-2">Your cart is empty</h2>
      <p className="text-dark-400 mb-6">Looks like you haven't added anything yet</p>
      <Link to="/products" className="btn-primary">Start Shopping</Link>
    </div>
  );

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">Shopping Cart <span className="text-dark-400 font-normal text-xl">({items.length} items)</span></h1>
        <button onClick={handleClear} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors">
          <FiTrash2 size={14} /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, idx) => {
            if (!item.product) return null;
            const img = item.product.images?.[0]?.url || 'https://placehold.co/120x120/1e293b/f59e0b?text=Img';
            const itemTotal = item.product.price * item.quantity;

            return (
              <div key={idx} className="card p-4 flex gap-4 hover:border-dark-600 transition-colors">
                <Link to={`/products/${item.product._id}`}>
                  <img src={img} alt={item.product.title}
                    className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
                    onError={e => { e.target.src = 'https://placehold.co/120x120/1e293b/f59e0b?text=Img'; }}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link to={`/products/${item.product._id}`}
                        className="font-semibold text-dark-100 hover:text-brand-400 transition-colors text-sm line-clamp-2">
                        {item.product.title}
                      </Link>
                      <p className="text-xs text-dark-400 mt-0.5">{item.product.category} · {item.product.brand}</p>
                      <p className="text-brand-400 font-bold mt-1">₹{item.product.price.toLocaleString('en-IN')} each</p>
                    </div>
                    <button onClick={() => handleRemove(item.product._id, item.product.title)}
                      className="p-1.5 text-dark-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all flex-shrink-0">
                      <FiTrash2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-1.5 bg-dark-700 rounded-lg p-1">
                      <button onClick={() => handleQtyChange(item.product._id, item.quantity - 1)}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-dark-300 hover:bg-dark-600 hover:text-brand-400 transition-all">
                        <FiMinus size={12} />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-dark-100">{item.quantity}</span>
                      <button onClick={() => handleQtyChange(item.product._id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-dark-300 hover:bg-dark-600 hover:text-brand-400 transition-all disabled:opacity-40">
                        <FiPlus size={12} />
                      </button>
                    </div>
                    <span className="font-bold text-dark-50 text-base">
                      ₹{itemTotal.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {item.product.stock <= 5 && (
                    <p className="text-xs text-orange-400 mt-1.5">⚠ Only {item.product.stock} left in stock</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-dark-100 text-lg mb-5">Order Summary</h2>

            <div className="space-y-3 pb-4 border-b border-dark-700">
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="text-dark-200">₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Shipping</span>
                <span className={shippingCost === 0 ? 'text-emerald-400 font-medium' : 'text-dark-200'}>
                  {shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Tax (18% GST)</span>
                <span className="text-dark-200">₹{taxAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 mb-6">
              <span className="font-bold text-dark-100">Total</span>
              <span className="text-2xl font-black text-brand-400">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>

            {shippingCost > 0 && (
              <p className="text-xs text-amber-400 mb-4 bg-amber-500/10 px-3 py-2 rounded-lg border border-amber-500/20">
                🚚 Add ₹{(499 - total).toFixed(0)} more for FREE shipping!
              </p>
            )}

            <button onClick={() => navigate('/checkout')} className="btn-primary w-full py-3.5 text-base">
              Proceed to Checkout <FiArrowRight size={18} />
            </button>

            <Link to="/products" className="btn-secondary w-full py-3 text-sm mt-3 text-center">
              Continue Shopping
            </Link>

            <div className="flex items-center justify-center gap-4 mt-4">
              {['visa', 'mastercard', 'stripe', 'upi'].map(p => (
                <span key={p} className="text-xs text-dark-500 uppercase font-bold tracking-wider">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
