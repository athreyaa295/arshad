import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createCheckoutSession } from '../redux/slices/orderSlice';
import { FiMapPin, FiPhone, FiUser, FiLock, FiCreditCard, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total } = useSelector(s => s.cart);
  const { loading } = useSelector(s => s.orders);
  const { user } = useSelector(s => s.auth);

  const shippingCost = total > 499 ? 0 : 49;
  const taxAmount = parseFloat((total * 0.18).toFixed(2));
  const grandTotal = total + shippingCost + taxAmount;

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: 'India',
    phone: user?.phone || '',
  });

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleChange = (e) => setAddress(a => ({ ...a, [e.target.name]: e.target.value }));

  const handleCheckout = async (e) => {
    e.preventDefault();
    for (const [k, v] of Object.entries(address)) {
      if (!v.trim() && k !== 'country') {
        toast.error(`Please fill in ${k.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
        return;
      }
    }

    const result = await dispatch(createCheckoutSession({ shippingAddress: address }));
    if (result.meta.requestStatus === 'fulfilled') {
      const { sessionUrl } = result.payload;
      if (sessionUrl) {
        window.location.href = sessionUrl;
      } else {
        toast.error('Failed to create payment session');
      }
    } else {
      toast.error(result.payload || 'Checkout failed');
    }
  };

  const INDIAN_STATES = [
    'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
    'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
    'Uttarakhand', 'West Bengal',
  ];

  return (
    <div className="page-container py-8 animate-fade-in">
      <h1 className="section-title mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Shipping Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleCheckout}>
            {/* Shipping Address */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-6">
                <FiMapPin className="text-brand-400" size={20} />
                <h2 className="font-bold text-dark-100 text-lg">Shipping Address</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="label">Full Name *</label>
                  <div className="relative">
                    <FiUser size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
                    <input name="fullName" value={address.fullName} onChange={handleChange}
                      placeholder="Full Name" required className="input pl-10" />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="label">Street Address *</label>
                  <input name="street" value={address.street} onChange={handleChange}
                    placeholder="House No., Street, Area" required className="input" />
                </div>

                <div>
                  <label className="label">City *</label>
                  <input name="city" value={address.city} onChange={handleChange}
                    placeholder="City" required className="input" />
                </div>

                <div>
                  <label className="label">State *</label>
                  <select name="state" value={address.state} onChange={handleChange} required className="input">
                    <option value="">Select State</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="label">Pincode *</label>
                  <input name="zipCode" value={address.zipCode} onChange={handleChange}
                    placeholder="6-digit Pincode" required pattern="[0-9]{6}" maxLength={6} className="input" />
                </div>

                <div>
                  <label className="label">Phone Number *</label>
                  <div className="relative">
                    <FiPhone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
                    <input name="phone" value={address.phone} onChange={handleChange}
                      placeholder="10-digit mobile number" required pattern="[6-9][0-9]{9}"
                      maxLength={10} className="input pl-10" />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="card p-6 mt-6">
              <div className="flex items-center gap-2 mb-4">
                <FiCreditCard className="text-brand-400" size={20} />
                <h2 className="font-bold text-dark-100 text-lg">Payment Method</h2>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-brand-500/50 bg-brand-500/5">
                <div className="w-5 h-5 rounded-full border-2 border-brand-500 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-dark-100 text-sm">Credit / Debit Card via Stripe</p>
                  <p className="text-dark-400 text-xs mt-0.5">Visa, Mastercard, UPI, Net Banking and more</p>
                </div>
                <div className="flex items-center gap-1 text-dark-500">
                  <FiLock size={12} />
                  <span className="text-xs">Secured</span>
                </div>
              </div>

              <p className="text-xs text-dark-500 mt-3 flex items-center gap-1.5">
                <FiLock size={11} />
                Your payment information is encrypted and secure. We never store card details.
              </p>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-4 text-base mt-6">
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-dark-900/30 border-t-dark-900 rounded-full animate-spin" />
                  Redirecting to Payment...
                </span>
              ) : (
                <>Pay ₹{grandTotal.toLocaleString('en-IN')} <FiArrowRight /></>
              )}
            </button>
          </form>
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-dark-100 text-lg mb-5">Order Summary</h2>

            {/* Items */}
            <div className="space-y-3 pb-4 border-b border-dark-700 max-h-64 overflow-y-auto no-scrollbar">
              {items.map((item, i) => {
                if (!item.product) return null;
                return (
                  <div key={i} className="flex gap-3">
                    <img
                      src={item.product.images?.[0]?.url}
                      alt={item.product.title}
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-dark-700"
                      onError={e => { e.target.src = 'https://placehold.co/60x60/1e293b/f59e0b?text=Img'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-dark-200 font-medium line-clamp-1">{item.product.title}</p>
                      <p className="text-xs text-dark-400">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold text-dark-100 whitespace-nowrap">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="space-y-2.5 py-4 border-b border-dark-700 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-400">Subtotal</span>
                <span className="text-dark-200">₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Shipping</span>
                <span className={shippingCost === 0 ? 'text-emerald-400 font-medium' : 'text-dark-200'}>
                  {shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Tax (18% GST)</span>
                <span className="text-dark-200">₹{taxAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4">
              <span className="font-bold text-dark-100">Grand Total</span>
              <span className="text-2xl font-black text-brand-400">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
