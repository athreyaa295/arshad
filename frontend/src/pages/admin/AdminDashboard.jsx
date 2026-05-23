import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiTrendingUp, FiArrowRight, FiAlertCircle, FiImage } from 'react-icons/fi';
import { useState } from 'react';
import { PageLoader } from '../../components/Loader';

const ADMIN_LINKS = [
  { to: '/admin/products', label: 'Manage Products', icon: FiShoppingBag, color: 'from-blue-500/20 to-blue-900/5', border: 'border-blue-500/20' },
  { to: '/admin/orders', label: 'Manage Orders', icon: FiPackage, color: 'from-emerald-500/20 to-emerald-900/5', border: 'border-emerald-500/20' },
  { to: '/admin/users', label: 'Manage Users', icon: FiUsers, color: 'from-purple-500/20 to-purple-900/5', border: 'border-purple-500/20' },
  { to: '/admin/gold-rent', label: 'Gold Rental Requests', icon: FiPackage, color: 'from-amber-500/20 to-amber-900/5', border: 'border-amber-500/20' },
  { to: '/admin/posters', label: 'AI Poster Management', icon: FiImage, color: 'from-pink-500/20 to-pink-900/5', border: 'border-pink-500/20' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats().then(res => {
      setStats(res.data.stats);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader text="Loading dashboard..." />;

  const STAT_CARDS = [
    { label: 'Total Revenue', value: `₹${stats?.totalRevenue?.toLocaleString('en-IN') || 0}`, icon: FiDollarSign, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20' },
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: FiUsers, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Total Products', value: stats?.totalProducts || 0, icon: FiShoppingBag, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: FiPackage, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  ];

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="text-dark-400 mt-1">Welcome back! Here's what's happening.</p>
        </div>
        {stats?.pendingOrders > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm">
            <FiAlertCircle size={16} />
            {stats.pendingOrders} pending order(s)
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`card p-5 border ${bg}`}>
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${bg}`}>
                <Icon size={20} className={color} />
              </div>
              <FiTrendingUp size={14} className="text-dark-500 mt-1" />
            </div>
            <div className={`text-2xl font-black ${color}`}>{value}</div>
            <div className="text-xs text-dark-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Nav */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {ADMIN_LINKS.map(({ to, label, icon: Icon, color, border }) => (
          <Link key={to} to={to}
            className={`card p-5 bg-gradient-to-br ${color} border ${border} hover:scale-[1.02] transition-all flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <Icon size={22} className="text-dark-300" />
              <span className="font-semibold text-dark-100">{label}</span>
            </div>
            <FiArrowRight size={16} className="text-dark-400" />
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      {stats?.recentOrders?.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-dark-100 text-lg">Recent Orders</h2>
            <Link to="/admin/orders" className="text-brand-400 hover:text-brand-300 flex items-center gap-1 text-sm">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700 text-dark-400 text-xs uppercase tracking-wider">
                  <th className="pb-3 text-left">Order ID</th>
                  <th className="pb-3 text-left">Customer</th>
                  <th className="pb-3 text-left">Amount</th>
                  <th className="pb-3 text-left">Status</th>
                  <th className="pb-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-700">
                {stats.recentOrders.map(order => (
                  <tr key={order._id} className="hover:bg-dark-700/30 transition-colors">
                    <td className="py-3 font-mono text-xs text-dark-400">#{order._id.slice(-6).toUpperCase()}</td>
                    <td className="py-3 text-dark-200">{order.user?.name || 'Unknown'}</td>
                    <td className="py-3 font-semibold text-brand-400">₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                    <td className="py-3">
                      <span className={`badge capitalize ${
                        order.orderStatus === 'delivered' ? 'badge-success' :
                        order.orderStatus === 'shipped' ? 'badge-info' :
                        order.orderStatus === 'cancelled' ? 'badge-error' : 'badge-warning'
                      }`}>{order.orderStatus}</span>
                    </td>
                    <td className="py-3 text-dark-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top Products */}
      {stats?.topProducts?.length > 0 && (
        <div className="card p-6 mt-4">
          <h2 className="font-bold text-dark-100 text-lg mb-5">Top Selling Products</h2>
          <div className="space-y-3">
            {stats.topProducts.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3">
                <span className="text-dark-500 text-sm w-5 font-bold">{i + 1}.</span>
                <div className="flex-1">
                  <p className="text-sm text-dark-200 font-medium line-clamp-1">{p._id}</p>
                  <p className="text-xs text-dark-400">{p.totalSold} units sold</p>
                </div>
                <span className="text-brand-400 font-bold text-sm">₹{p.revenue?.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
