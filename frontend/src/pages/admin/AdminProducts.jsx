import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../../redux/slices/productSlice';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSearch, FiPackage } from 'react-icons/fi';
import { PageLoader } from '../../components/Loader';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics','Clothing','Books','Home & Kitchen','Sports','Beauty','Automotive','Toys','Jewelry','Grocery','Other', 'Stationery', 'Accessories', 'Daily Use', 'Plastic Items', 'Silver', 'Shoes', 'Bags'];
const EMPTY = { title:'', description:'', price:'', originalPrice:'', category:'Electronics', brand:'', stock:'', isFeatured:false, images:[{url:''}] };

export default function AdminProducts() {
  const dispatch = useDispatch();
  const { items: products, loading } = useSelector(s => s.products);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { dispatch(fetchProducts({ limit: 1000 })); }, []);

  const openCreate = () => { setForm(EMPTY); setEditProduct(null); setShowModal(true); };
  const openEdit = (p) => {
    setForm({ ...p, price: p.price.toString(), originalPrice: p.originalPrice?.toString() || '', stock: p.stock.toString(), images: p.images?.length ? p.images : [{url:''}] });
    setEditProduct(p);
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageChange = (e) => {
    setForm(f => ({ ...f, images: [{ url: e.target.value }] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, price: parseFloat(form.price), originalPrice: parseFloat(form.originalPrice) || 0, stock: parseInt(form.stock) };
    let result;
    if (editProduct) {
      result = await dispatch(updateProduct({ id: editProduct._id, data }));
    } else {
      result = await dispatch(createProduct(data));
    }
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success(editProduct ? 'Product updated!' : 'Product created!');
      setShowModal(false);
    } else {
      toast.error(result.payload || 'Failed');
    }
    setSaving(false);
  };

  const handleDelete = async (product) => {
    if (!confirm(`Delete "${product.title}"?`)) return;
    const result = await dispatch(deleteProduct(product._id));
    if (result.meta.requestStatus === 'fulfilled') toast.success('Product deleted');
    else toast.error('Failed to delete');
  };

  const filtered = products.filter(p => p.title?.toLowerCase().includes(search.toLowerCase()));

  if (loading && !products.length) return <PageLoader />;

  return (
    <div className="page-container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">Products <span className="text-dark-400 font-normal text-xl">({products.length})</span></h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><FiPlus size={16} /> Add Product</button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <FiSearch size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="input pl-10 text-sm" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-dark-700/50 border-b border-dark-700">
              <tr>
                {['Product','Category','Price','Stock','Featured','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-dark-400 font-semibold uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {filtered.map(p => (
                <tr key={p._id} className="hover:bg-dark-700/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url} alt={p.title}
                        className="w-10 h-10 rounded-lg object-cover bg-dark-700 flex-shrink-0"
                        onError={e => { e.target.src = 'https://placehold.co/40x40/1e293b/f59e0b?text=Img'; }} />
                      <span className="font-medium text-dark-200 line-clamp-1 max-w-[200px]">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="badge badge-info">{p.category}</span></td>
                  <td className="px-4 py-3 font-semibold text-brand-400">₹{p.price?.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${p.stock > 10 ? 'text-emerald-400' : p.stock > 0 ? 'text-amber-400' : 'text-red-400'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${p.isFeatured ? 'badge-warning' : 'text-dark-500'}`}>
                      {p.isFeatured ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-dark-400 hover:text-brand-400 hover:bg-brand-500/10 rounded-lg transition-all"><FiEdit2 size={15} /></button>
                      <button onClick={() => handleDelete(p)} className="p-1.5 text-dark-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><FiTrash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-dark-400">
              <FiPackage size={40} className="mx-auto mb-3 text-dark-600" />
              <p>No products found</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b border-dark-700">
              <h2 className="font-bold text-dark-100 text-lg">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 text-dark-400 hover:text-dark-50 hover:bg-dark-700 rounded-lg"><FiX size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Product Title *</label>
                <input name="title" value={form.title} onChange={handleChange} required placeholder="Product name" className="input" />
              </div>
              <div>
                <label className="label">Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} required rows={3} className="input resize-none" placeholder="Product description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Price (₹) *</label>
                  <input name="price" type="number" value={form.price} onChange={handleChange} required min="0" step="0.01" className="input" />
                </div>
                <div>
                  <label className="label">Original Price (₹)</label>
                  <input name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} min="0" step="0.01" className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className="input">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Brand</label>
                  <input name="brand" value={form.brand} onChange={handleChange} placeholder="Brand name" className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Stock *</label>
                  <input name="stock" type="number" value={form.stock} onChange={handleChange} required min="0" className="input" />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange}
                      className="w-4 h-4 accent-brand-500" />
                    <span className="text-sm text-dark-300 font-medium">Featured Product</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="label">Image URL</label>
                <input value={form.images[0]?.url || ''} onChange={handleImageChange} placeholder="https://..." className="input" />
                {form.images[0]?.url && (
                  <img src={form.images[0].url} alt="Preview" className="mt-2 h-24 rounded-xl object-cover"
                    onError={e => { e.target.style.display = 'none'; }} />
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
