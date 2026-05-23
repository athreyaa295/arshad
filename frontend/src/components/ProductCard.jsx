import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, openCart } from '../redux/slices/cartSlice';
import { FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(s => s.auth);
  const { loading } = useSelector(s => s.cart);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please login to add to cart');
    if (product.stock === 0) return toast.error('Out of stock');
    
    const result = await dispatch(addToCart({ productId: product._id, quantity: 1 }));
    if (result.meta.requestStatus === 'fulfilled') {
      dispatch(openCart());
      toast.success('Added to cart');
    } else {
      toast.error(result.payload || 'Failed to add');
    }
  };

  const imageUrl = product.images?.[0]?.url || 'https://placehold.co/400x500/f8f9fa/333333?text=Product';

  // Format pricing
  const formattedPrice = product.price.toLocaleString('en-IN');

  return (
    <Link to={`/products/${product._id}`} className="group relative flex flex-col items-center w-full bg-white rounded-[28px] p-3 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(255,106,0,0.1)] transition-all duration-300 border border-transparent hover:border-[#ff6a00]/20">
      
      {/* Floating Heart Button */}
      <button 
        className="absolute top-6 right-6 z-20 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-400 hover:text-[#ff6a00] hover:scale-110 transition-all border border-gray-100"
        onClick={(e) => {
          e.preventDefault();
          toast.success("Added to favorites");
        }}
      >
        <FiHeart size={16} />
      </button>

      {/* Image Container (Bubbly / Rounded Inside) */}
      <div className="w-full relative bg-[#f7f8fac2] rounded-[24px] aspect-square overflow-hidden flex items-center justify-center p-6 group-hover:bg-[#fff5ef] transition-colors duration-500">
        <img
          src={imageUrl}
          alt={product.title}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500 ease-out"
          loading="lazy"
          onError={e => { e.target.src = 'https://placehold.co/400x500/f8f9fa/333333?text=Product'; }}
        />
      </div>

      {/* Details Container - Centered */}
      <div className="pt-5 pb-3 px-2 flex flex-col items-center w-full text-center relative z-10">
        
        {/* Top Item Pill */}
        {product.rating >= 4.5 && (
           <span className="inline-block bg-[#ffc107] text-[#5e4100] text-[10px] font-bold px-3 py-1 rounded-full mb-3 shadow-[0_2px_8px_rgba(255,193,7,0.4)]">
             Top Item
           </span>
        )}

        {/* Title */}
        <h3 className="font-bold text-[#1e293b] text-sm md:text-[15px] leading-tight line-clamp-2 max-w-[90%] mb-1">
          {product.title}
        </h3>
        
        {/* Brand/Subtext */}
        <p className="text-gray-400 font-medium text-xs truncate w-full mb-4">
          {product.brand || 'Premium Quality'}
        </p>

        {/* Price Pill & Add to Cart Container */}
        <div className="w-full flex justify-center pb-2">
            <button 
               onClick={handleAddToCart}
               disabled={loading || product.stock === 0}
               className="group-hover:bg-[#ff6a00] group-hover:text-white border-2 border-[#ff6a00]/30 text-[#ff6a00] px-5 py-1.5 rounded-full font-extrabold text-sm flex items-center justify-center transition-all duration-300 disabled:opacity-50"
            >
               {product.stock === 0 ? 'Out of Stock' : `Rs. ${formattedPrice}`}
            </button>
        </div>

      </div>
    </Link>
  );
}
