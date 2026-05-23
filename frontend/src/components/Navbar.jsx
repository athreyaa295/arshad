import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiSearch, FiCamera, FiUser, FiGlobe, FiMenu } from 'react-icons/fi';
import { MdOutlineLocalShipping } from 'react-icons/md';
import { setFilters } from '../redux/slices/productSlice';
import { openCart } from '../redux/slices/cartSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(s => s.auth);
  const { itemCount } = useSelector(s => s.cart);

  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setFilters({ search: searchQuery.trim() }));
    navigate('/home');
  };

  return (
    <header className="w-full relative z-50 bg-white font-sans border-b border-gray-200">
      
      {/* Top Main Nav */}
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-4 flex items-center gap-4 lg:gap-8">
        
        {/* Logo */}
        <Link to="/home" className="flex items-center gap-1 flex-shrink-0">
          <span className="text-3xl font-extrabold text-[#ff6a00] tracking-tight">IkraFancy.com</span>
        </Link>

        {/* Search Bar (Alibaba Style) */}
        <div className="flex-1 max-w-4xl hidden sm:block">
          <form 
            onSubmit={handleSearch} 
            className="flex items-center bg-white border-[2px] border-[#ff6a00] rounded-full overflow-hidden h-[46px] shadow-sm hover:shadow-md transition-shadow"
          >
            <input 
              type="text" 
              placeholder="What are you looking for..." 
              className="flex-1 px-5 h-full text-dark-900 outline-none text-[15px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="button" className="px-4 text-dark-500 hover:text-[#ff6a00] transition-colors">
              <FiCamera size={20} />
            </button>
            <button 
              type="submit" 
              className="h-[38px] px-8 bg-[#ff6a00] hover:bg-[#e65c00] text-white font-bold rounded-full mr-1 transition-colors flex items-center gap-2"
            >
              <FiSearch size={18} /> Search
            </button>
          </form>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-6 ml-auto flex-shrink-0">
          
          <div className="hidden lg:flex items-center gap-2 cursor-pointer group">
             <MdOutlineLocalShipping size={20} className="text-dark-600 group-hover:text-[#ff6a00]" />
             <div className="flex flex-col">
               <span className="text-[11px] text-dark-500 leading-none">Deliver to:</span>
               <span className="text-[13px] font-bold text-dark-800 leading-tight">🇮🇳 IN</span>
             </div>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 cursor-pointer hover:text-[#ff6a00] text-[13px] font-bold text-dark-800">
             <FiGlobe size={18} className="text-dark-600" /> English-INR
          </div>

          <button onClick={() => dispatch(openCart())} className="flex flex-col items-center cursor-pointer group relative">
             <div className="relative">
               <FiShoppingCart size={22} className="text-dark-800 group-hover:text-[#ff6a00]" />
               {itemCount > 0 && <span className="absolute -top-2 -right-2 bg-[#ff6a00] text-white text-[10px] font-bold px-1.5 rounded-full border-2 border-white">{itemCount}</span>}
             </div>
             <span className="text-[11px] text-dark-600 mt-1">Cart</span>
          </button>

          {isAuthenticated ? (
             <Link to="/profile" className="flex items-center gap-2 cursor-pointer hover:text-[#ff6a00]">
                <FiUser size={22} className="text-dark-800" />
                <span className="text-[13px] font-bold text-dark-800 leading-tight">Hi, {user?.name?.split(' ')[0]}</span>
             </Link>
          ) : (
             <div className="flex items-center gap-4">
                <Link to="/login" className="text-[13px] font-bold text-dark-800 hover:text-[#ff6a00]">Sign In</Link>
                <Link to="/register" className="bg-[#ff6a00] text-white px-4 py-2 rounded-full text-[13px] font-bold hover:bg-[#e65c00] transition-colors">Join for Free</Link>
             </div>
          )}

        </div>
      </div>

      {/* Sub Nav (Links) */}
      <div className="border-t border-gray-100 hidden md:block">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 h-[40px] flex items-center justify-between text-[14px]">
          
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('/categories')} className="flex items-center gap-2 font-bold text-dark-900 hover:text-[#ff6a00] transition-colors">
              <FiMenu size={18} /> All categories
            </button>
            <Link to="/home" className="text-dark-700 hover:text-[#ff6a00] font-medium transition-colors">Verified manufacturers</Link>
            <Link to="/home" className="text-dark-700 hover:text-[#ff6a00] font-medium transition-colors">Order protections</Link>
          </div>

          <div className="flex items-center gap-6 text-dark-600 font-medium">
             <Link to="/home" className="hover:text-[#ff6a00] transition-colors">Accio Work</Link>
             <Link to="/home" className="hover:text-[#ff6a00] transition-colors">Tax exemption</Link>
             <Link to="/home" className="hover:text-[#ff6a00] transition-colors">Buyer Central</Link>
             <Link to="/home" className="hover:text-[#ff6a00] transition-colors">App & extension</Link>
             <Link to="/home" className="hover:text-[#ff6a00] transition-colors border-l border-gray-300 pl-6">Become a supplier</Link>
          </div>

        </div>
      </div>
      
    </header>
  );
}
