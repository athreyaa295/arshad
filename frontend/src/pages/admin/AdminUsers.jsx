import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { FiUsers, FiShield, FiUserX } from 'react-icons/fi';
import { PageLoader } from '../../components/Loader';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getUsers().then(res => { setUsers(res.data.users); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId, role) => {
    try {
      await adminAPI.updateUser(userId, { role });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed'); }
  };

  const handleToggleActive = async (user) => {
    try {
      await adminAPI.updateUser(user._id, { isActive: !user.isActive });
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, isActive: !u.isActive } : u));
      toast.success(user.isActive ? 'User disabled' : 'User enabled');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">Users <span className="text-dark-400 font-normal text-xl">({users.length})</span></h1>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-dark-700/50 border-b border-dark-700">
              <tr>
                {['User','Email','Role','Status','Joined','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-dark-400 font-semibold uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {users.map(user => (
                <tr key={user._id} className="hover:bg-dark-700/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-xs flex-shrink-0">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-dark-200">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-dark-400">{user.email}</td>
                  <td className="px-4 py-3">
                    <select value={user.role} onChange={e => handleRoleChange(user._id, e.target.value)}
                      className="input py-1.5 text-xs w-auto cursor-pointer">
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${user.isActive ? 'badge-success' : 'badge-error'}`}>
                      {user.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-dark-400 text-xs">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleToggleActive(user)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        user.isActive
                          ? 'text-red-400 hover:bg-red-500/10 border border-red-500/20'
                          : 'text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/20'
                      }`}>
                      {user.isActive ? <><FiUserX size={12} /> Disable</> : <><FiShield size={12} /> Enable</>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12 text-dark-400">
              <FiUsers size={40} className="mx-auto mb-3 text-dark-600" />
              <p>No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
