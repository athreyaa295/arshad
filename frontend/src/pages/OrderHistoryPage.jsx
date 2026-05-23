import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders } from '../redux/slices/orderSlice';
import { Link } from 'react-router-dom';
import { FiPackage, FiEye, FiCalendar } from 'react-icons/fi';
import { PageLoader } from '../components/Loader';

const STATUS_BADGE = {
  pending: 'badge-warning', processing: 'badge-info',
  shipped: 'badge-info', delivered: 'badge-success', cancelled: 'badge-error',
};

export default function OrderHistoryPage() {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector(s => s.orders);
  useEffect(() => { dispatch(fetchMyOrders()); }, []);
  if (loading) return <PageLoader text="Loading orders..." />;
  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <FiPackage size={24} className="text-brand-400" />
        <h1 className="section-title">My Orders</h1>
      </div>
      {orders.length === 0 ? (
        <div className="text-center py-20">
          <FiPackage size={60} className="text-dark-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-dark-200 mb-2">No orders yet</h2>
          <Link to="/products" className="btn-primary mt-4">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="card p-5 hover:border-dark-600 transition-colors">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-xs text-dark-400">#{order._id.slice(-8).toUpperCase()}</span>
                    <span className={`badge ${STATUS_BADGE[order.orderStatus] || 'badge-info'} capitalize`}>{order.orderStatus}</span>
                    <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>{order.isPaid ? 'Paid' : 'Pending'}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-dark-400">
                    <span className="flex items-center gap-1.5"><FiCalendar size={13} />
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span>{order.orderItems?.length} item(s)</span>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {order.orderItems?.slice(0, 4).map((item, i) => (
                      <div key={i} className="w-10 h-10 rounded-lg overflow-hidden bg-dark-700 flex-shrink-0">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover"
                          onError={e => { e.target.src = 'https://placehold.co/40x40/1e293b/f59e0b?text=Img'; }} />
                      </div>
                    ))}
                    {order.orderItems?.length > 4 && (
                      <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center text-xs text-dark-400">
                        +{order.orderItems.length - 4}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                  <p className="text-xl font-black text-brand-400">₹{order.totalPrice?.toLocaleString('en-IN')}</p>
                  <Link to={`/orders/${order._id}`} className="btn-secondary btn-sm flex items-center gap-1.5">
                    <FiEye size={14} /> Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
