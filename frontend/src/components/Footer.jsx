import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiInstagram, FiFacebook, FiYoutube, FiLinkedin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-[#f5f5f5] pt-12 pb-6 font-sans text-dark-800 border-t border-gray-200 mt-auto">
      
      {/* Main 5-Column Navigation */}
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12">
          
          {/* Column 1 */}
          <div>
            <h4 className="font-bold text-[15px] text-[#333] mb-4">Get support</h4>
            <ul className="space-y-3 text-[13px] text-[#666]">
              <li><Link to="#" className="hover:underline">Help Center</Link></li>
              <li><Link to="#" className="hover:underline">Live chat</Link></li>
              <li><Link to="#" className="hover:underline">Check order status</Link></li>
              <li><Link to="#" className="hover:underline">Refunds</Link></li>
              <li><Link to="#" className="hover:underline">Report abuse</Link></li>
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <h4 className="font-bold text-[15px] text-[#333] mb-4">Payments and protections</h4>
            <ul className="space-y-3 text-[13px] text-[#666]">
              <li><Link to="#" className="hover:underline">Safe and easy payments</Link></li>
              <li><Link to="#" className="hover:underline">Money-back policy</Link></li>
              <li><Link to="#" className="hover:underline">On-time shipping</Link></li>
              <li><Link to="#" className="hover:underline">After-sales protections</Link></li>
              <li><Link to="#" className="hover:underline">Product monitoring services</Link></li>
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h4 className="font-bold text-[15px] text-[#333] mb-4">Source on IkraFancy.com</h4>
            <ul className="space-y-3 text-[13px] text-[#666]">
              <li><Link to="#" className="hover:underline">Request for Quotation</Link></li>
              <li><Link to="#" className="hover:underline">Membership program</Link></li>
              <li><Link to="#" className="hover:underline">Sales tax and VAT</Link></li>
              <li><Link to="/admin" className="hover:underline">IkraFancy.com Reads</Link></li>
            </ul>
          </div>

          {/* Column 4 */}
          <div>
            <h4 className="font-bold text-[15px] text-[#333] mb-4">Sell on IkraFancy.com</h4>
            <ul className="space-y-3 text-[13px] text-[#666]">
              <li><Link to="#" className="hover:underline">Start selling</Link></li>
              <li><Link to="#" className="hover:underline">Seller Central</Link></li>
              <li><Link to="#" className="hover:underline">Become a Verified Supplier</Link></li>
              <li><Link to="#" className="hover:underline">Partnerships</Link></li>
              <li><Link to="#" className="hover:underline">Download the app for suppliers</Link></li>
            </ul>
          </div>

          {/* Column 5 */}
          <div>
            <h4 className="font-bold text-[15px] text-[#333] mb-4">Get to know us</h4>
            <ul className="space-y-3 text-[13px] text-[#666] mb-8">
              <li><Link to="#" className="hover:underline">About IkraFancy.com</Link></li>
              <li><Link to="#" className="hover:underline">Corporate responsibility</Link></li>
              <li><Link to="#" className="hover:underline">News center</Link></li>
              <li><Link to="#" className="hover:underline">Careers</Link></li>
            </ul>

            <h4 className="font-bold text-[15px] text-[#333] mb-4">Stay Connected</h4>
            <div className="flex gap-4 text-[#666]">
               <a href="#" className="hover:text-[#ff6a00] transition-colors"><FiFacebook size={18} /></a>
               <a href="#" className="hover:text-[#ff6a00] transition-colors"><FiLinkedin size={18} /></a>
               <a href="#" className="hover:text-[#ff6a00] transition-colors"><FiTwitter size={18} /></a>
               <a href="#" className="hover:text-[#ff6a00] transition-colors"><FiInstagram size={18} /></a>
               <a href="#" className="hover:text-[#ff6a00] transition-colors"><FiYoutube size={18} /></a>
               <a href="#" className="hover:text-[#ff6a00] transition-colors"><FiGithub size={18} /></a>
            </div>
          </div>

        </div>

        {/* Payments Row */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
           <div className="h-[24px] px-2 bg-white border border-[#ddd] rounded text-[10px] font-bold text-red-600 flex items-center shadow-sm">Mastercard</div>
           <div className="h-[24px] px-2 bg-white border border-[#ddd] rounded text-[10px] font-bold text-blue-800 flex items-center shadow-sm">VISA</div>
           <div className="h-[24px] px-2 bg-white border border-[#ddd] rounded text-[10px] font-bold text-blue-500 flex items-center shadow-sm">AMEX</div>
           <div className="h-[24px] px-2 bg-white border border-[#ddd] rounded text-[10px] font-bold text-sky-600 flex items-center shadow-sm">PayPal</div>
           <div className="h-[24px] px-2 bg-white border border-[#ddd] rounded text-[10px] font-bold text-orange-600 flex items-center shadow-sm">Discover</div>
           <div className="h-[24px] px-2 bg-white border border-[#ddd] rounded text-[10px] font-bold text-green-600 flex items-center shadow-sm">T/T</div>
        </div>

        {/* Apps & Extensions Row */}
        <div className="flex flex-wrap items-center justify-between py-6 border-t border-[#ddd]">
          <div className="flex items-center gap-4 text-[13px] text-[#333]">
             <span>Add <strong>IkraFancy Lens</strong> to Chrome</span>
             <div className="w-[18px] h-[24px] bg-[#ff6a00] rounded-sm"></div>
          </div>
          
          <div className="flex items-center gap-4 text-[13px] text-[#333]">
             <span>Trade on the go with the <strong>IkraFancy.com app</strong></span>
             <div className="flex gap-2">
                <button className="bg-black text-white px-3 py-1.5 rounded-md text-[10px] sm:text-[12px] font-semibold flex items-center gap-1">
                   <svg viewBox="0 0 384 512" className="w-3 h-3 fill-current"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
                   App Store
                </button>
                <button className="bg-black text-white px-3 py-1.5 rounded-md text-[10px] sm:text-[12px] font-semibold flex items-center gap-1">
                   <svg viewBox="0 0 512 512" className="w-3 h-3 fill-current"><path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/></svg>
                   Google Play
                </button>
             </div>
          </div>
        </div>

      </div>

      {/* Very Bottom Strip */}
      <div className="bg-[#ebebeb] py-6 text-center text-[12px] text-[#666]">
         <div className="max-w-[1500px] mx-auto px-4 flex flex-wrap justify-center gap-2">
            <a href="#" className="hover:underline hover:text-[#ff6a00]">AliExpress</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">1688.com</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">Tmall Taobao World</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">Alipay</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">Lazada</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">Taobao Global</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">TAO</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">Trendyol</a> |
            <a href="#" className="hover:underline hover:text-[#ff6a00]">Europages</a>
         </div>
         <p className="mt-4">© 2026 IkraFancy.com. All rights reserved.</p>
      </div>

    </footer>
  );
}
