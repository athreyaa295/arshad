import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchOrder } from '../redux/slices/orderSlice';
import { resetCart } from '../redux/slices/cartSlice';
import { PageLoader } from '../components/Loader';
import { FiCheck, FiPackage, FiArrowRight, FiHome } from 'react-icons/fi';

export default function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const orderId = searchParams.get('order_id');
  const sessionId = searchParams.get('session_id');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrder = async () => {
      if (orderId) {
        dispatch(resetCart());
        const result = await dispatch(fetchOrder(orderId));
        if (result.meta.requestStatus === 'fulfilled') {
          setOrder(result.payload.order);
        }
      }
      setLoading(false);
    };
    loadOrder();
  }, [orderId]);

  if (loading) return <PageLoader text="Confirming your order..." />;

  return (
    <div className="page-container py-16 max-w-2xl mx-auto text-center animate-fade-in">
      {/* Success icon */}
      <div className="relative inline-flex mb-8">
        <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center border-2 border-emerald-500/40">
          <FiCheck size={40} className="text-emerald-400" />
        </div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center">
          <span className="text-dark-900 text-sm">🎉</span>
        </div>
      </div>

      <h1 className="text-3xl md:text-4xl font-black text-dark-50 mb-3">Order Confirmed!</h1>
      <p className="text-dark-400 text-lg mb-8">
        Thank you for shopping with Arshad! Your order has been placed successfully.
      </p>

      {order && (
        <div className="card p-6 text-left mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-dark-100">Order Details</h2>
            <span className="badge badge-success">Confirmed</span>
          </div>

          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between">
              <span className="text-dark-400">Order ID</span>
              <span className="text-dark-200 font-mono text-xs">{order._id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Date</span>
              <span className="text-dark-200">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Payment</span>
              <span className={`font-medium ${order.isPaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                {order.isPaid ? 'Paid ✓' : 'Pending'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-400">Status</span>
              <span className="text-blue-400 capitalize">{order.orderStatus}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-dark-700">
              <span className="text-dark-400 font-semibold">Total Amount</span>
              <span className="text-brand-400 font-black text-lg">₹{order.totalPrice?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Shipping address */}
          {order.shippingAddress && (
            <div className="mt-4 pt-4 border-t border-dark-700">
              <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-2">Shipping To</p>
              <p className="text-sm text-dark-200">
                {order.shippingAddress.fullName}<br />
                {order.shippingAddress.street}, {order.shippingAddress.city}<br />
                {order.shippingAddress.state} - {order.shippingAddress.zipCode}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Steps */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { icon: '✅', label: 'Order Confirmed', active: true },
          { icon: '📦', label: 'Processing', active: order?.orderStatus !== 'pending' },
          { icon: '🚚', label: 'On its way', active: order?.orderStatus === 'shipped' || order?.orderStatus === 'delivered' },
        ].map((step, i) => (
          <div key={i} className={`p-4 rounded-xl border text-center transition-all ${
            step.active
              ? 'border-brand-500/40 bg-brand-500/5'
              : 'border-dark-700 bg-dark-800/50 opacity-50'
          }`}>
            <div className="text-2xl mb-1">{step.icon}</div>
            <div className="text-xs font-medium text-dark-300">{step.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/orders" className="btn-primary px-8">
          <FiPackage size={18} /> View My Orders
        </Link>
        <Link to="/" className="btn-secondary px-8">
          <FiHome size={18} /> Back to Home
        </Link>
      </div>
    </div>
  );
}
