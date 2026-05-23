import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { FiPackage, FiFilter } from 'react-icons/fi';
import { PageLoader } from '../../components/Loader';
import toast from 'react-hot-toast';

const STATUSES = ['pending','processing','shipped','delivered','cancelled'];
const STATUS_BADGE = { pending:'badge-warning', processing:'badge-info', shipped:'badge-info', delivered:'badge-success', cancelled:'badge-error' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  useEffect(() => { loadOrders(); }, [filter]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getOrders(filter ? { status: filter } : {});
      setOrders(res.data.orders);
    } catch { toast.error('Failed to load orders'); }
    setLoading(false);
  };

  const handleStatusUpdate = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await adminAPI.updateOrder(orderId, { orderStatus: status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, orderStatus: status } : o));
      toast.success('Order status updated');
    } catch { toast.error('Update failed'); }
    setUpdating(null);
  };

  if (loading && !orders.length) return <PageLoader />;

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">Orders <span className="text-dark-400 font-normal text-xl">({orders.length})</span></h1>
        <div className="flex items-center gap-2">
          <FiFilter size={15} className="text-dark-400" />
          <select value={filter} onChange={e => setFilter(e.target.value)} className="input py-2 text-sm w-auto">
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-dark-700/50 border-b border-dark-700">
              <tr>
                {['Order ID','Customer','Items','Amount','Payment','Status','Update Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-dark-400 font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {orders.map(order => (
                <tr key={order._id} className="hover:bg-dark-700/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-dark-400">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-dark-200 font-medium">{order.user?.name || 'Unknown'}</p>
                      <p className="text-dark-500 text-xs">{order.user?.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-dark-300">{order.orderItems?.length}</td>
                  <td className="px-4 py-3 font-bold text-brand-400">₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${order.isPaid ? 'badge-success' : 'badge-warning'}`}>
                      {order.isPaid ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge capitalize ${STATUS_BADGE[order.orderStatus] || 'badge-info'}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.orderStatus}
                      onChange={e => handleStatusUpdate(order._id, e.target.value)}
                      disabled={updating === order._id || order.orderStatus === 'delivered' || order.orderStatus === 'cancelled'}
                      className="input py-1.5 text-xs w-auto cursor-pointer disabled:opacity-50">
                      {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <div className="text-center py-12 text-dark-400">
              <FiPackage size={40} className="mx-auto mb-3 text-dark-600" />
              <p>No orders found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
