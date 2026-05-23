import { useState, useEffect, useRef } from 'react';
import { posterAPI } from '../../services/api';
import { PageLoader } from '../../components/Loader';
import { FiUpload, FiTrash2, FiZap, FiImage, FiCalendar, FiEye, FiEyeOff, FiRefreshCw, FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const CATEGORY_OPTIONS = [
  { value: 'sports', label: 'Sports', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  { value: 'electronics', label: 'Electronics', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { value: 'sunglasses', label: 'Sunglasses', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  { value: 'toys', label: 'Toys', color: 'bg-pink-500/20 text-pink-400 border-pink-500/30' },
];

export default function AdminPosters() {
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('sports');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [selectedPosters, setSelectedPosters] = useState(new Set());
  const fileInputRef = useRef(null);

  const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5001';

  useEffect(() => {
    fetchPosters();
  }, []);

  const fetchPosters = async () => {
    try {
      const res = await posterAPI.getAll();
      setPosters(res.data.posters || []);
    } catch (err) {
      toast.error('Failed to fetch posters');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 2) {
      toast.error('Maximum 2 images allowed per upload!');
      return;
    }
    setSelectedFiles(files);

    // Create preview URLs
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select at least 1 image');
      return;
    }
    if (selectedFiles.length > 2) {
      toast.error('Maximum 2 images allowed!');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach(file => formData.append('images', file));
      formData.append('category', selectedCategory);

      const res = await posterAPI.upload(formData);
      toast.success(res.data.message || 'Posters uploaded!');

      // Reset form
      setSelectedFiles([]);
      setPreviewUrls([]);
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Refresh list
      fetchPosters();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await posterAPI.generate();
      toast.success(res.data.message || 'AI posters generated!');
      fetchPosters();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed. Check HF_TOKEN in backend .env');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await posterAPI.toggle(id);
      setPosters(prev => prev.map(p => p._id === id ? { ...p, isActive: !p.isActive } : p));
      toast.success('Poster visibility updated');
    } catch (err) {
      toast.error('Failed to toggle poster');
    }
  };

  const toggleSelection = (posterId) => {
    setSelectedPosters(prev => {
      const next = new Set(prev);
      if (next.has(posterId)) next.delete(posterId);
      else next.add(posterId);
      return next;
    });
  };

  const handleDeploy = async () => {
    if (selectedPosters.size === 0) return;
    setDeploying(true);
    try {
      const posterIds = Array.from(selectedPosters);
      const res = await posterAPI.deploy({ posterIds });
      toast.success(res.data.message || 'Deployed successfully');
      setSelectedPosters(new Set());
      fetchPosters();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Deploy failed');
    } finally {
      setDeploying(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this poster permanently?')) return;
    try {
      await posterAPI.delete(id);
      setPosters(prev => prev.filter(p => p._id !== id));
      toast.success('Poster deleted');
    } catch (err) {
      toast.error('Failed to delete poster');
    }
  };

  const getImageSrc = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${API_BASE}${url}`;
  };

  const getCategoryBadge = (cat) => {
    const opt = CATEGORY_OPTIONS.find(o => o.value === cat);
    return opt ? opt.color : 'bg-dark-700 text-dark-300 border-dark-600';
  };

  const today = new Date().getDate();
  const dayType = today % 2 === 0 ? 'even' : 'odd';
  const todayCategories = dayType === 'odd' ? 'Sports & Electronics' : 'Sunglasses & Toys';

  if (loading) return <PageLoader text="Loading posters..." />;

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/admin" className="p-2 rounded-xl bg-dark-800 hover:bg-dark-700 transition-colors border border-dark-700">
          <FiArrowLeft size={20} className="text-dark-300" />
        </Link>
        <div className="flex-1">
          <h1 className="section-title flex items-center gap-3">
            <FiImage className="text-brand-400" /> AI Poster Management
          </h1>
          <p className="text-dark-400 mt-1">
            Day {today} ({dayType}) → Today's categories: <span className="text-brand-400 font-semibold">{todayCategories}</span>
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="card p-5 mb-8 bg-gradient-to-r from-brand-500/10 to-purple-500/10 border border-brand-500/20">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-brand-500/20">
            <FiZap size={24} className="text-brand-400" />
          </div>
          <div>
            <h3 className="font-bold text-dark-100 text-lg">How it works</h3>
            <ul className="text-dark-400 text-sm mt-2 space-y-1">
              <li>• <strong className="text-dark-200">Odd days</strong> (1, 3, 5...): AI generates <span className="text-green-400">Sports</span> & <span className="text-blue-400">Electronics</span> posters</li>
              <li>• <strong className="text-dark-200">Even days</strong> (2, 4, 6...): AI generates <span className="text-amber-400">Sunglasses</span> & <span className="text-pink-400">Toys</span> posters</li>
              <li>• Automated at <strong className="text-dark-200">12:00 AM IST</strong> daily (even when your computer is off, if deployed to cloud)</li>
              <li>• You can also upload up to <strong className="text-dark-200">2 custom images</strong> below</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="card p-6 mb-8">
        <h2 className="font-bold text-dark-100 text-lg mb-5 flex items-center gap-2">
          <FiUpload className="text-brand-400" /> Upload Custom Poster (Max 2 Images)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Category Selector */}
          <div>
            <label className="text-sm font-semibold text-dark-300 mb-2 block">Category</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORY_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedCategory(opt.value)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${
                    selectedCategory === opt.value
                      ? opt.color + ' ring-2 ring-offset-2 ring-offset-dark-900 ring-brand-500/50 scale-105'
                      : 'bg-dark-800 text-dark-400 border-dark-700 hover:border-dark-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* File Input */}
          <div>
            <label className="text-sm font-semibold text-dark-300 mb-2 block">Select Images (Max 2)</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative border-2 border-dashed border-dark-600 hover:border-brand-500/50 rounded-2xl p-6 text-center cursor-pointer transition-colors group"
            >
              <FiImage size={32} className="mx-auto text-dark-500 group-hover:text-brand-400 transition-colors mb-2" />
              <p className="text-sm text-dark-400 group-hover:text-dark-300">
                {selectedFiles.length > 0 ? `${selectedFiles.length} file(s) selected` : 'Click to browse'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Preview & Upload */}
          <div>
            <label className="text-sm font-semibold text-dark-300 mb-2 block">Preview</label>
            {previewUrls.length > 0 ? (
              <div className="flex gap-2 mb-3">
                {previewUrls.map((url, i) => (
                  <img key={i} src={url} alt={`Preview ${i + 1}`} className="w-20 h-20 object-cover rounded-xl border border-dark-600" />
                ))}
              </div>
            ) : (
              <div className="w-20 h-20 rounded-xl bg-dark-800 border border-dark-700 flex items-center justify-center mb-3">
                <FiImage size={20} className="text-dark-600" />
              </div>
            )}
            <button
              onClick={handleUpload}
              disabled={uploading || selectedFiles.length === 0}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {uploading ? (
                <><FiRefreshCw size={16} className="animate-spin" /> Uploading...</>
              ) : (
                <><FiUpload size={16} /> Upload Poster{selectedFiles.length > 1 ? 's' : ''}</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* AI Generate Button */}
      <div className="card p-5 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-dark-100 flex items-center gap-2">
            <FiZap className="text-purple-400" /> Manual AI Generation
          </h3>
          <p className="text-dark-400 text-sm mt-1">Trigger Stable Diffusion to generate posters for today's categories right now</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 whitespace-nowrap"
        >
          {generating ? (
            <><FiRefreshCw size={18} className="animate-spin" /> Generating...</>
          ) : (
            <><FiZap size={18} /> Generate AI Posters</>
          )}
        </button>
      </div>

      {/* Posters Grid */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-bold text-dark-100 text-xl flex items-center gap-2">
          <FiCalendar className="text-brand-400" /> All Posters ({posters.length})
        </h2>
        {selectedPosters.size > 0 && (
          <button
            onClick={handleDeploy}
            disabled={deploying}
            className="btn-primary py-2 px-6 flex items-center gap-2"
          >
            {deploying ? <FiRefreshCw className="animate-spin" /> : <FiUpload />}
            Deploy Selected ({selectedPosters.size})
          </button>
        )}
      </div>

      {posters.length === 0 ? (
        <div className="card p-12 text-center">
          <FiImage size={48} className="mx-auto text-dark-600 mb-4" />
          <h3 className="text-lg font-bold text-dark-300">No posters yet</h3>
          <p className="text-dark-500 text-sm mt-1">Upload some or trigger AI generation above</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posters.map(poster => (
            <div key={poster._id} className={`card overflow-hidden group transition-all relative ${!poster.isActive ? 'opacity-70' : ''}`}>
              
              {!poster.isActive && (
                <div className="absolute top-4 left-4 z-20">
                  <input
                    type="checkbox"
                    checked={selectedPosters.has(poster._id)}
                    onChange={() => toggleSelection(poster._id)}
                    className="w-5 h-5 rounded border-dark-600 bg-dark-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-dark-900 cursor-pointer"
                  />
                </div>
              )}

              {/* Image */}
              <div className="relative h-48 overflow-hidden bg-dark-800">
                <img
                  src={getImageSrc(poster.imageUrl)}
                  alt={poster.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.target.src = `https://placehold.co/600x400/1a1a2e/e94560?text=${poster.category}`; }}
                />
                {/* Generation Type Badge */}
                <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md ${
                  poster.generationType === 'ai'
                    ? 'bg-purple-500/80 text-white'
                    : 'bg-brand-500/80 text-dark-950'
                }`}>
                  {poster.generationType === 'ai' ? '🤖 AI Generated' : '📤 Admin Upload'}
                </div>
                {/* Day Type Badge */}
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-dark-900/80 text-dark-200 backdrop-blur-md">
                  {poster.dayType === 'odd' ? '☀️ Odd Day' : '🌙 Even Day'}
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`badge text-xs border ${getCategoryBadge(poster.category)}`}>
                    {poster.category}
                  </span>
                  <span className="text-xs text-dark-500">
                    {new Date(poster.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <h3 className="font-semibold text-dark-200 text-sm line-clamp-1 mb-3">{poster.title}</h3>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(poster._id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                      poster.isActive
                        ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                        : 'bg-dark-700 text-dark-400 hover:bg-dark-600 border border-dark-600'
                    }`}
                  >
                    {poster.isActive ? <><FiEye size={14} /> Visible</> : <><FiEyeOff size={14} /> Hidden</>}
                  </button>
                  <button
                    onClick={() => handleDelete(poster._id)}
                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
