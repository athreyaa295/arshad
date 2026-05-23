import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiX, FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import { closeCart, updateCartItem, removeFromCart } from '../redux/slices/cartSlice';
import toast from 'react-hot-toast';

export default function CartSidebar() {
  const dispatch = useDispatch();
  const { isOpen, items, total } = useSelector(s => s.cart);
  const { isAuthenticated } = useSelector(s => s.auth);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const handleQuantityChange = async (productId, newQty) => {
    if (newQty < 1) return;
    await dispatch(updateCartItem({ productId, quantity: newQty }));
  };

  const handleRemove = async (productId, name) => {
    await dispatch(removeFromCart(productId));
    toast.success(`${name} removed from cart`);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={() => dispatch(closeCart())}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md flex flex-col animate-slide-in-right
                      bg-dark-800 border-l border-dark-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-dark-700">
          <div>
            <h2 className="font-bold text-lg text-dark-50">Shopping Cart</h2>
            <p className="text-xs text-dark-400">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
          </div>
          <button onClick={() => dispatch(closeCart())}
            className="p-2 rounded-xl text-dark-400 hover:text-dark-50 hover:bg-dark-700 transition-all">
            <FiX size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto py-4 px-5 space-y-3">
          {!isAuthenticated ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <FiShoppingBag size={48} className="text-dark-600" />
              <div>
                <p className="font-semibold text-dark-200">Sign in to view your cart</p>
                <p className="text-dark-400 text-sm mt-1">Your items will be saved</p>
              </div>

            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <FiShoppingBag size={48} className="text-dark-600" />
              <div>
                <p className="font-semibold text-dark-200">Your cart is empty</p>
                <p className="text-dark-400 text-sm mt-1">Add some awesome products!</p>
              </div>
              <Link to="/products" onClick={() => dispatch(closeCart())} className="btn-primary">
                Browse Products
              </Link>
            </div>
          ) : (
            items.map((item, idx) => {
              if (!item.product) return null;
              const imgUrl = item.product.images?.[0]?.url || 'https://placehold.co/80x80/1e293b/f59e0b?text=Img';
              return (
                <div key={idx} className="flex gap-3 p-3 rounded-xl bg-dark-700/50 border border-dark-700">
                  <Link to={`/products/${item.product._id}`} onClick={() => dispatch(closeCart())}>
                    <img src={imgUrl} alt={item.product.title}
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                      onError={e => { e.target.src = 'https://placehold.co/80x80/1e293b/f59e0b?text=Img'; }}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item.product._id}`} onClick={() => dispatch(closeCart())}>
                      <h4 className="text-sm font-medium text-dark-100 line-clamp-2 hover:text-brand-400 transition-colors">
                        {item.product.title}
                      </h4>
                    </Link>
                    <p className="text-brand-400 font-bold text-sm mt-1">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                          className="w-6 h-6 rounded-md bg-dark-600 flex items-center justify-center
                                     text-dark-300 hover:bg-brand-500 hover:text-dark-900 transition-all">
                          <FiMinus size={12} />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold text-dark-100">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="w-6 h-6 rounded-md bg-dark-600 flex items-center justify-center
                                     text-dark-300 hover:bg-brand-500 hover:text-dark-900 transition-all
                                     disabled:opacity-40">
                          <FiPlus size={12} />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemove(item.product._id, item.product.title)}
                        className="p-1.5 rounded-lg text-dark-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && isAuthenticated && (
          <div className="border-t border-dark-700 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-dark-400">Subtotal</span>
              <span className="font-bold text-dark-50 text-lg">₹{total.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-xs text-dark-500">Shipping & Tax calculated at checkout</p>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/cart" onClick={() => dispatch(closeCart())} className="btn-secondary text-center text-sm py-2.5">
                View Cart
              </Link>
              <Link to="/checkout" onClick={() => dispatch(closeCart())} className="btn-primary text-center text-sm py-2.5">
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
