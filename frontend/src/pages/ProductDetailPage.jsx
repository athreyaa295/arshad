import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct } from '../redux/slices/productSlice';
import { addToCart, openCart } from '../redux/slices/cartSlice';
import { toggleWishlist } from '../redux/slices/authSlice';
import { addReview } from '../redux/slices/productSlice';
import StarRating from '../components/StarRating';
import { PageLoader } from '../components/Loader';
import {
  FiShoppingCart, FiHeart, FiShare2, FiTruck, FiShield, FiRefreshCw,
  FiChevronLeft, FiChevronRight, FiStar, FiCheck, FiMinus, FiPlus
} from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProduct: product, productLoading } = useSelector(s => s.products);
  const { isAuthenticated, user } = useSelector(s => s.auth);
  const { loading: cartLoading } = useSelector(s => s.cart);

  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    dispatch(fetchProduct(id));
    setActiveImage(0);
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id]);

  const isWishlisted = user?.wishlist?.includes(id);
  const discount = product?.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please login first'); return; }
    if (product.stock === 0) { toast.error('Out of stock'); return; }
    const result = await dispatch(addToCart({ productId: product._id, quantity }));
    if (result.meta.requestStatus === 'fulfilled') {
      dispatch(openCart());
      toast.success('Added to cart!');
    } else {
      toast.error(result.payload);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) { toast.error('Please login first'); return; }
    await handleAddToCart();
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to review'); return; }
    if (!reviewComment.trim()) { toast.error('Please write a comment'); return; }
    setSubmittingReview(true);
    const result = await dispatch(addReview({ id, data: { rating: reviewRating, comment: reviewComment } }));
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success('Review submitted!');
      setReviewComment('');
      setReviewRating(5);
      dispatch(fetchProduct(id));
    } else {
      toast.error(result.payload);
    }
    setSubmittingReview(false);
  };

  if (productLoading) return <PageLoader text="Loading product..." />;
  if (!product) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <p className="text-2xl">😕</p>
      <h2 className="text-xl font-bold text-dark-200">Product not found</h2>
      <button onClick={() => navigate('/products')} className="btn-primary">Back to Products</button>
    </div>
  );

  const images = product.images?.length > 0
    ? product.images
    : [{ url: 'https://placehold.co/600x500/1e293b/f59e0b?text=Product' }];

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-dark-400 mb-6">
        <button onClick={() => navigate('/')} className="hover:text-brand-400 transition-colors">Home</button>
        <span>/</span>
        <button onClick={() => navigate('/products')} className="hover:text-brand-400 transition-colors">Products</button>
        <span>/</span>
        <button onClick={() => navigate(`/products?category=${product.category}`)} className="hover:text-brand-400 transition-colors">
          {product.category}
        </button>
        <span>/</span>
        <span className="text-dark-200 truncate max-w-[200px]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-dark-700">
            <img
              src={images[activeImage]?.url}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://placehold.co/600x500/1e293b/f59e0b?text=Product'; }}
            />
            {discount > 0 && (
              <div className="absolute top-3 left-3 bg-brand-500 text-dark-900 font-bold text-sm px-3 py-1 rounded-full">
                -{discount}%
              </div>
            )}
            {images.length > 1 && (
              <>
                <button onClick={() => setActiveImage(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glassmorphism flex items-center justify-center text-dark-200 hover:text-brand-400 transition-all">
                  <FiChevronLeft size={18} />
                </button>
                <button onClick={() => setActiveImage(i => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glassmorphism flex items-center justify-center text-dark-200 hover:text-brand-400 transition-all">
                  <FiChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    i === activeImage ? 'border-brand-500 shadow-glow' : 'border-dark-600 hover:border-dark-400'
                  }`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover"
                    onError={e => { e.target.src = 'https://placehold.co/80x80/1e293b/f59e0b?text=Img'; }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider bg-brand-500/10 px-2.5 py-1 rounded-full">
                {product.category}
              </span>
              {product.isFeatured && (
                <span className="text-xs font-semibold text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-full">
                  ⭐ Featured
                </span>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-dark-50 leading-tight">{product.title}</h1>
            <p className="text-dark-400 text-sm mt-1">by <span className="text-dark-300 font-medium">{product.brand}</span></p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} size="md" />
            <span className="text-dark-300 text-sm font-medium">{product.rating?.toFixed(1)}</span>
            <span className="text-dark-500 text-sm">({product.numReviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-black text-brand-400">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > 0 && (
              <>
                <span className="text-xl text-dark-500 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-emerald-400 font-bold text-sm">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <>
                <FiCheck size={16} className="text-emerald-400" />
                <span className="text-emerald-400 font-medium text-sm">
                  {product.stock <= 5 ? `Only ${product.stock} left!` : 'In Stock'}
                </span>
              </>
            ) : (
              <span className="text-red-400 font-medium text-sm">Out of Stock</span>
            )}
          </div>

          {/* Quantity */}
          {product.stock > 0 && (
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-dark-300">Quantity:</span>
              <div className="flex items-center gap-2 bg-dark-700 rounded-xl p-1">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-300 hover:bg-dark-600 hover:text-brand-400 transition-all">
                  <FiMinus size={14} />
                </button>
                <span className="w-10 text-center font-bold text-dark-100">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-300 hover:bg-dark-600 hover:text-brand-400 transition-all disabled:opacity-40">
                  <FiPlus size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={handleAddToCart}
              disabled={cartLoading || product.stock === 0}
              className="btn-secondary flex-1 py-3.5 flex items-center gap-2 disabled:opacity-50">
              <FiShoppingCart size={18} />
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="btn-primary flex-1 py-3.5 disabled:opacity-50">
              Buy Now
            </button>
            <button onClick={() => dispatch(toggleWishlist(product._id))}
              className={`p-3.5 rounded-xl border transition-all ${
                isWishlisted
                  ? 'border-red-500/50 bg-red-500/10 text-red-400'
                  : 'border-dark-600 bg-dark-700 text-dark-400 hover:text-red-400 hover:border-red-500/30'
              }`}>
              <FiHeart size={20} className={isWishlisted ? 'fill-current' : ''} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            {[
              { icon: FiTruck, text: 'Free delivery on ₹499+', color: 'text-blue-400' },
              { icon: FiShield, text: '100% Secure Payment', color: 'text-emerald-400' },
              { icon: FiRefreshCw, text: '30-day Easy Returns', color: 'text-purple-400' },
            ].map(({ icon: Icon, text, color }) => (
              <div key={text} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-dark-700/50 border border-dark-700 text-center">
                <Icon size={18} className={color} />
                <span className="text-xs text-dark-400 leading-tight">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card overflow-hidden">
        <div className="flex border-b border-dark-700">
          {['description', 'reviews', 'specifications'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-semibold capitalize transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-brand-500 text-brand-400'
                  : 'border-transparent text-dark-400 hover:text-dark-200'
              }`}>
              {tab} {tab === 'reviews' && `(${product.numReviews})`}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'description' && (
            <p className="text-dark-300 leading-relaxed">{product.description}</p>
          )}

          {activeTab === 'specifications' && (
            <div className="space-y-3">
              {[
                { label: 'Brand', value: product.brand },
                { label: 'Category', value: product.category },
                { label: 'Stock', value: `${product.stock} units` },
                { label: 'Rating', value: `${product.rating?.toFixed(1) || 0} / 5` },
                { label: 'Total Reviews', value: product.numReviews },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-4 py-2.5 border-b border-dark-700 last:border-0">
                  <span className="text-dark-400 text-sm w-32 shrink-0">{label}</span>
                  <span className="text-dark-200 text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Average */}
              <div className="flex items-center gap-6 p-5 bg-dark-700/50 rounded-2xl">
                <div className="text-center">
                  <div className="text-5xl font-black text-brand-400">{product.rating?.toFixed(1) || '0.0'}</div>
                  <StarRating rating={product.rating} size="sm" />
                  <p className="text-dark-400 text-xs mt-1">{product.numReviews} reviews</p>
                </div>
              </div>

              {/* Write review */}
              {isAuthenticated && (
                <form onSubmit={handleReviewSubmit} className="card p-5 space-y-4">
                  <h3 className="font-bold text-dark-100">Write a Review</h3>
                  <div>
                    <label className="label">Your Rating</label>
                    <StarRating rating={reviewRating} size="lg" interactive onRate={setReviewRating} />
                  </div>
                  <div>
                    <label className="label">Your Review</label>
                    <textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)}
                      placeholder="Share your experience with this product..." rows={4}
                      className="input resize-none" required />
                  </div>
                  <button type="submit" disabled={submittingReview} className="btn-primary">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {/* Reviews list */}
              <div className="space-y-4">
                {product.reviews?.length === 0 ? (
                  <p className="text-dark-400 text-center py-8">No reviews yet. Be the first!</p>
                ) : (
                  product.reviews?.slice().reverse().map((review, i) => (
                    <div key={i} className="p-4 rounded-xl bg-dark-700/50 border border-dark-700">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
                            {review.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-dark-100 text-sm">{review.name}</p>
                            <p className="text-dark-500 text-xs">{new Date(review.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <p className="text-dark-300 text-sm leading-relaxed">{review.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
