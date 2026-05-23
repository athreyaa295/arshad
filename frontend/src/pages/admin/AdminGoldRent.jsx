import { useState, useEffect } from 'react';
import axios from 'axios';
import { FiClock, FiCheckCircle, FiTrash2, FiCalendar, FiUser, FiPhone } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminGoldRent() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await axios.get('http://localhost:5001/api/gold-rent', {
        headers: { Authorization: `Bearer ${localStorage.getItem('arshad_token')}` }
      });
      if (data.success) setRequests(data.data);
    } catch (error) {
      toast.error('Failed to fetch rental requests');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-[#ff6a00] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-dark-800">Gold Rental Requests</h1>
        <span className="bg-[#ff6a00]/10 text-[#ff6a00] px-4 py-1.5 rounded-full text-sm font-bold">
          {requests.length} Requests
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {requests.length === 0 ? (
          <div className="bg-white p-12 rounded-[32px] text-center border-2 border-dashed border-gray-100">
            <FiClock size={48} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 font-medium">No gold rental requests yet</p>
          </div>
        ) : (
          requests.map((req) => (
            <div key={req._id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="flex flex-wrap items-start justify-between gap-4">
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-[#ff6a00] group-hover:bg-[#ff6a00] group-hover:text-white transition-colors">
                    <FiUser size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-dark-800">{req.name}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><FiPhone size={14} /> {req.phone}</span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full" />
                      <span>{req.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    req.status === 'Pending' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {req.status}
                  </span>
                  <span className="text-[11px] text-gray-400 font-medium">
                    Requested on {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                </div>

              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 py-6 border-t border-b border-gray-50">
                 <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Jewelry Item</p>
                    <p className="font-bold text-dark-700">{req.jewelryType}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Rental Date</p>
                    <p className="font-bold text-dark-700 flex items-center gap-2"><FiCalendar className="text-[#ff6a00]" /> {new Date(req.rentalDate).toLocaleDateString()}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Duration</p>
                    <p className="font-bold text-dark-700">{req.duration}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Occasion</p>
                    <p className="font-bold text-dark-700">{req.occasion}</p>
                 </div>
              </div>

              {req.message && (
                <div className="mt-4 bg-gray-50 p-4 rounded-2xl">
                   <p className="text-xs font-bold text-gray-400 uppercase mb-2">Requirements</p>
                   <p className="text-sm text-gray-600 leading-relaxed font-medium">{req.message}</p>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                 <button className="px-5 py-2 text-sm font-bold text-gray-500 hover:text-red-500 transition-colors flex items-center gap-2 border border-gray-100 rounded-full">
                    <FiTrash2 /> Reject
                 </button>
                 <button className="px-5 py-2 text-sm font-bold text-white bg-[#1d1d1f] hover:bg-[#ff6a00] transition-all rounded-full flex items-center gap-2 shadow-lg shadow-black/5 hover:shadow-[#ff6a00]/20">
                    <FiCheckCircle /> Approve Request
                 </button>
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  );
}
