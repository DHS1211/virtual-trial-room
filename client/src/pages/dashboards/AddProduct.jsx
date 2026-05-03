import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { 
  Plus, 
  Upload, 
  Tag, 
  DollarSign, 
  Layers, 
  CheckCircle, 
  Info, 
  ChevronLeft,
  X,
  Store,
  Leaf,
  Edit3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AddProduct = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    price: '',
    category: 'Clothing',
    size: 'M',
    gender: 'unisex',
    color: 'Mixed',
    material: 'Cotton',
    stock: 1,
    description: '',
    images: [],
    location: 'India',
    productType: 'new'
  });

  // Fetch product data if in edit mode
  useEffect(() => {
    const fetchProduct = async () => {
      if (!isEdit) return;
      try {
        const response = await axios.get(`/api/products/${id}`);
        const product = response.data;
        setFormData({
          title: product.title || '',
          brand: product.brand || '',
          price: product.price || '',
          category: product.category || 'Clothing',
          size: product.size || 'M',
          gender: product.gender || 'unisex',
          color: product.color || 'Mixed',
          material: product.material || 'Cotton',
          stock: product.stock || 1,
          description: product.description || '',
          images: product.images || [],
          location: product.location || 'India',
          productType: product.productType || 'new'
        });
        setImagePreview(product.images.map(img => img.startsWith('http') ? img : `/${img}`));
      } catch (err) {
        setError('Failed to fetch product details');
        console.error(err);
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();
  }, [id, isEdit]);

  // Role-based initialization (only if not editing)
  useEffect(() => {
    if (isEdit) return;
    if (user?.role === 'dealer') {
      setFormData(prev => ({
        ...prev,
        productType: 'new',
        stock: 10 // Business listings usually have more stock
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        productType: 'used',
        stock: 1
      }));
    }
  }, [user, isEdit]);

  const [imagePreview, setImagePreview] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // Image upload preview
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setImagePreview(prev => [...prev, ...newPreviews]);
      setSelectedFiles(prev => [...prev, ...files]);
    }
  };

  const removeImage = (index) => {
    // If it's an existing image (from server), we might need to handle it differently
    // but for now let's just remove it from preview and formData.images
    const previewToRemove = imagePreview[index];
    setImagePreview(prev => prev.filter((_, i) => i !== index));
    
    // If it was a newly selected file
    if (index >= (isEdit ? formData.images.length : 0)) {
      const fileIndex = index - (isEdit ? formData.images.length : 0);
      setSelectedFiles(prev => prev.filter((_, i) => i !== fileIndex));
    } else {
      // It was an existing image
      setFormData(prev => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Upload images first
      let uploadedImageUrls = isEdit ? [...formData.images] : [];
      if (selectedFiles.length > 0) {
        const imageFormData = new FormData();
        selectedFiles.forEach(file => {
          imageFormData.append('images', file);
        });

        const uploadRes = await axios.post('/api/products/upload-images', imageFormData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        uploadedImageUrls = [...uploadedImageUrls, ...uploadRes.data.images];
      }

      // 2. Submit product with real image paths
      const finalFormData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        images: uploadedImageUrls
      };

      if (isEdit) {
        await axios.put(`/api/products/${id}`, finalFormData);
      } else {
        await axios.post('/api/products', finalFormData);
      }
      
      setSuccess(true);
      setTimeout(() => navigate(user?.role === 'dealer' ? '/dealer' : '/seller'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEdit ? 'update' : 'list'} product`);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] bg-[#0B1220]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6]"></div>
        <p className="mt-4 text-sm font-black text-[#9CA3AF] uppercase tracking-widest">Loading Product Details...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-8 animate-in zoom-in duration-500 bg-[#0B1220]">
        <div className="p-8 bg-[#3B82F6]/10 text-[#3B82F6] rounded-[40px] shadow-xl shadow-[#3B82F6]/10">
          <CheckCircle className="h-20 w-20" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-[#F9FAFB] tracking-tight">Listing {isEdit ? 'Updated' : 'Created'}!</h2>
          <p className="text-sm text-[#9CA3AF] font-bold uppercase tracking-widest">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to={user?.role === 'dealer' ? '/dealer' : '/seller'} className="p-4 bg-[#111827] border border-[#3B82F6]/20 rounded-2xl text-[#9CA3AF] hover:text-[#3B82F6] transition-all shadow-soft group">
            <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          </Link>
          <div>
            <h1 className="text-3xl font-black text-[#F9FAFB] tracking-tight">{isEdit ? 'Edit Listing' : 'Add New Listing'}</h1>
            <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest mt-1">
              {isEdit ? 'Update your product details and inventory' : (user?.role === 'dealer' ? 'Expand your sustainable business inventory 🚀' : 'Give your pre-loved items a second life 🌿')}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Image Upload */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#111827] p-8 rounded-[40px] border border-[#3B82F6]/20 shadow-dashboard space-y-6">
            <h3 className="text-sm font-black text-[#F9FAFB] uppercase tracking-widest flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#3B82F6]" /> Product Media
            </h3>
            
            <div className="space-y-4">
              <label className="block w-full aspect-[4/5] bg-[#1F2937] border-2 border-dashed border-[#3B82F6]/20 rounded-[32px] cursor-pointer hover:border-[#3B82F6] hover:bg-[#3B82F6]/5 transition-all group overflow-hidden relative">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={handleImageChange}
                  className="hidden" 
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-[#9CA3AF] group-hover:text-[#3B82F6] p-8 text-center">
                  <Plus className="h-10 w-10 mb-4 group-hover:scale-110 transition-transform" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Upload Images</p>
                  <p className="text-[8px] font-bold mt-2 opacity-60">High quality photos sell faster!</p>
                </div>
              </label>

              {/* Previews */}
              <div className="grid grid-cols-2 gap-4">
                {imagePreview.map((src, index) => (
                  <div key={index} className="aspect-square bg-[#1F2937] rounded-2xl overflow-hidden relative group border border-[#3B82F6]/10 shadow-sm">
                    <img src={src} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                    <button 
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#3B82F6] p-8 rounded-[40px] text-white shadow-2xl shadow-[#3B82F6]/20 space-y-4">
            <Leaf className="h-8 w-8 text-[#0B1220]" />
            <h4 className="text-xl font-black tracking-tight leading-tight">Selling Sustainably</h4>
            <p className="text-sm text-blue-50 font-medium">By reselling this item, you're preventing roughly <span className="text-white font-black">2.5kg</span> of carbon emissions. Good for you, better for the planet!</p>
          </div>
        </div>

        {/* Right Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-[#111827] p-10 rounded-[40px] border border-[#3B82F6]/20 shadow-dashboard space-y-10">
            <h3 className="text-sm font-black text-[#F9FAFB] uppercase tracking-widest flex items-center gap-2">
              <Info className="h-4 w-4 text-[#3B82F6]" /> Listing Information
            </h3>

            {error && (
              <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl border border-red-500/20 text-xs font-black uppercase tracking-widest flex items-center gap-3">
                <X className="h-4 w-4" /> {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Listing Title</label>
                <input 
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Vintage 90s Oversized Denim Jacket"
                  className="w-full px-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Brand</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
                  <input 
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    required
                    placeholder="Brand name"
                    className="w-full pl-12 pr-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Price (₹)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#9CA3AF]">₹</span>
                  <input 
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    placeholder="0.00"
                    className="w-full pl-12 pr-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Category</label>
                <select 
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="Clothing">Clothing</option>
                  <option value="Shoes">Shoes</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Quantity in Stock</label>
                <div className="relative">
                  <Layers className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
                  <input 
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="1"
                    className="w-full pl-12 pr-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Gender</label>
                <select 
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Description</label>
                <textarea 
                  name="description"
                  rows="5"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  placeholder="Describe the condition, fit, material, and any flaws..."
                  className="w-full px-6 py-4 bg-[#1F2937] border border-[#3B82F6]/10 rounded-2xl text-sm font-bold text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all resize-none"
                ></textarea>
              </div>
            </div>

            <div className="pt-10 border-t border-white/10 flex justify-end gap-4">
              <button 
                type="button"
                onClick={() => navigate(user?.role === 'dealer' ? '/dealer' : '/seller')}
                className="px-10 py-5 bg-[#1F2937] text-[#9CA3AF] rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#374151] transition-all"
              >
                Discard
              </button>
              <button 
                type="submit"
                disabled={loading}
                className="px-10 py-5 bg-[#3B82F6] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#3B82F6]/20 hover:scale-105 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? 'Processing...' : (isEdit ? <><Edit3 className="h-4 w-4" /> Update Listing</> : <><Plus className="h-4 w-4" /> Create Listing</>)}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
