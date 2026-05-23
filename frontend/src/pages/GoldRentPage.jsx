import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiCalendar, FiPhone, FiMail, FiUser, FiInfo } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function GoldRentPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    jewelryType: 'Necklace Set',
    occasion: '',
    rentalDate: '',
    duration: '3 Days',
    message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/gold-rent', form);
      toast.success('Your rental request has been sent! Our team will contact you shortly.');
      setForm({
        name: '', email: '', phone: '', jewelryType: 'Necklace Set',
        occasion: '', rentalDate: '', duration: '3 Days', message: ''
      });
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to send request. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] py-12 px-4 sm:px-6 lg:px-8 pt-24">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 bg-[#ca8a04]/10 text-[#ca8a04] text-xs font-bold tracking-widest rounded-full mb-4">
            PREMIUM SERVICE
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-[#1d1d1f] mb-4">Gold Rental Experience</h1>
          <p className="text-[#86868b] text-lg max-w-2xl mx-auto">
            Wear luxury for your special occasions. Choose from our exclusive collection 
            and rent premium gold jewellery at a fraction of the cost.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Info Side */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-[#e5e5ea]">
              <h3 className="text-lg font-bold text-[#1d1d1f] mb-6 flex items-center gap-2">
                <FiInfo className="text-[#ca8a04]" /> How it works
              </h3>
              <ul className="space-y-4 text-sm font-medium text-[#424245]">
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ca8a04] text-white flex items-center justify-center text-[10px] shrink-0">1</span>
                  Submit your request with occasion details.
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ca8a04] text-white flex items-center justify-center text-[10px] shrink-0">2</span>
                  Our specialist will call to confirm availability.
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ca8a04] text-white flex items-center justify-center text-[10px] shrink-0">3</span>
                  Secure deposit and identity verification.
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#ca8a04] text-white flex items-center justify-center text-[10px] shrink-0">4</span>
                  Pick up your jewellery or get it delivered.
                </li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-[#e5e5ea] overflow-hidden relative group">
               <img src="https://images.unsplash.com/photo-1599643478524-fb66f70a00d8?q=80&w=400&auto=format&fit=crop" alt="Jewelry" className="absolute inset-0 w-full h-full object-cover opacity-10 group-hover:scale-110 transition-transform duration-700" />
               <div className="relative z-10">
                  <h4 className="font-bold text-[#ca8a04]">Need help?</h4>
                  <p className="text-xs text-[#86868b] mt-1">Talk to our concierge via Whatsapp</p>
                  <button className="mt-4 text-sm font-bold text-[#1d1d1f] hover:underline flex items-center gap-1">
                    Contact Specialist →
                  </button>
               </div>
            </div>
          </div>

          {/* Form Side */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 bg-white rounded-[32px] shadow-xl border border-[#e5e5ea] p-8"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Full Name</label>
                  <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text" required
                      className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium transition-all"
                      placeholder="Enter your name"
                      value={form.name}
                      onChange={e => setForm({...form, name: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Phone Number</label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="tel" required
                      className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium transition-all"
                      placeholder="+91 00000 00000"
                      value={form.phone}
                      onChange={e => setForm({...form, phone: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="email" required
                    className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium transition-all"
                    placeholder="email@example.com"
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Jewelry Type</label>
                  <select 
                    className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium cursor-pointer"
                    value={form.jewelryType}
                    onChange={e => setForm({...form, jewelryType: e.target.value})}
                  >
                    <option>Necklace Set</option>
                    <option>Bangles / Bracelets</option>
                    <option>Rings & Earrings</option>
                    <option>Antique Bridal Set</option>
                    <option>Temple Jewelry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Duration</label>
                  <div className="relative">
                    <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select 
                      className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium cursor-pointer appearance-none"
                      value={form.duration}
                      onChange={e => setForm({...form, duration: e.target.value})}
                    >
                      <option>1 Day</option>
                      <option>2 Days</option>
                      <option>3 Days</option>
                      <option>1 Week</option>
                      <option>1 Month</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Rental Date</label>
                  <div className="relative">
                    <FiCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="date" required
                      className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium transition-all"
                      value={form.rentalDate}
                      onChange={e => setForm({...form, rentalDate: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Occasion Type</label>
                  <input 
                    type="text" required
                    className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium transition-all"
                    placeholder="e.g. Wedding, Party"
                    value={form.occasion}
                    onChange={e => setForm({...form, occasion: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#86868b] uppercase tracking-wider mb-2 ml-1">Special Requirements</label>
                <textarea 
                  className="w-full bg-[#f5f5f7] border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-[#ca8a04] text-[#1d1d1f] font-medium transition-all h-32 resize-none"
                  placeholder="Tell us more about your requirements..."
                  value={form.message}
                  onChange={e => setForm({...form, message: e.target.value})}
                ></textarea>
              </div>

              <button 
                type="submit" disabled={loading}
                className="w-full py-5 bg-[#1d1d1f] hover:bg-[#101828] text-white font-black text-lg rounded-2xl shadow-xl transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? 'Sending Request...' : 'Confirm Rental Request'}
              </button>
            </form>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
