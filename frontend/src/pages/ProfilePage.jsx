import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../redux/slices/authSlice';
import { fetchProfile } from '../redux/slices/authSlice';
import { FiUser, FiMail, FiPhone, FiMapPin, FiEdit2, FiSave, FiPackage, FiHeart } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    address: { street: user?.address?.street || '', city: user?.address?.city || '',
      state: user?.address?.state || '', zipCode: user?.address?.zipCode || '', country: 'India' }
  });

  useEffect(() => { dispatch(fetchProfile()); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(updateProfile(form));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Profile updated!'); setEditing(false);
    } else toast.error('Update failed');
  };

  return (
    <div className="page-container py-8 animate-fade-in max-w-4xl">
      <h1 className="section-title mb-8">My Profile</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="card p-6 text-center md:col-span-1">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-dark-900 font-black text-4xl mx-auto mb-4 shadow-glow">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <h2 className="font-bold text-dark-50 text-xl">{user?.name}</h2>
          <p className="text-dark-400 text-sm mt-1">{user?.email}</p>
          <span className={`badge mt-3 inline-flex ${user?.role === 'admin' ? 'badge-warning' : 'badge-info'} capitalize`}>
            {user?.role}
          </span>
          <div className="grid grid-cols-2 gap-3 mt-6">
            <Link to="/orders" className="btn-secondary btn-sm text-xs flex items-center gap-1.5 justify-center">
              <FiPackage size={13} /> Orders
            </Link>
            <button className="btn-secondary btn-sm text-xs flex items-center gap-1.5 justify-center">
              <FiHeart size={13} /> Wishlist
            </button>
          </div>
        </div>

        {/* Info Form */}
        <div className="card p-6 md:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-dark-100 text-lg">Account Information</h2>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-outline btn-sm flex items-center gap-1.5">
                <FiEdit2 size={14} /> Edit
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <FiUser size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                    disabled={!editing} className="input pl-10 disabled:opacity-60" />
                </div>
              </div>
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <FiMail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input value={user?.email} disabled className="input pl-10 opacity-60 cursor-not-allowed" />
                </div>
              </div>
              <div>
                <label className="label">Phone</label>
                <div className="relative">
                  <FiPhone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
                  <input value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))}
                    disabled={!editing} placeholder="10-digit number" className="input pl-10 disabled:opacity-60" />
                </div>
              </div>
            </div>

            <div className="border-t border-dark-700 pt-4">
              <div className="flex items-center gap-2 mb-3">
                <FiMapPin size={14} className="text-brand-400" />
                <h3 className="font-semibold text-dark-300 text-sm">Address</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Street</label>
                  <input value={form.address.street}
                    onChange={e => setForm(f => ({...f, address: {...f.address, street: e.target.value}}))}
                    disabled={!editing} placeholder="Street address" className="input disabled:opacity-60" />
                </div>
                <div>
                  <label className="label">City</label>
                  <input value={form.address.city}
                    onChange={e => setForm(f => ({...f, address: {...f.address, city: e.target.value}}))}
                    disabled={!editing} placeholder="City" className="input disabled:opacity-60" />
                </div>
                <div>
                  <label className="label">State</label>
                  <input value={form.address.state}
                    onChange={e => setForm(f => ({...f, address: {...f.address, state: e.target.value}}))}
                    disabled={!editing} placeholder="State" className="input disabled:opacity-60" />
                </div>
                <div>
                  <label className="label">Pincode</label>
                  <input value={form.address.zipCode}
                    onChange={e => setForm(f => ({...f, address: {...f.address, zipCode: e.target.value}}))}
                    disabled={!editing} placeholder="Pincode" className="input disabled:opacity-60" />
                </div>
              </div>
            </div>

            {editing && (
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <FiSave size={16} /> Save Changes
                </button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
