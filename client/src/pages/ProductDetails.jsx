import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  ShoppingCart, 
  Heart, 
  ShieldCheck, 
  Truck, 
  Leaf, 
  Star, 
  ArrowLeft, 
  Share2, 
  Camera,
  ChevronRight,
  RotateCcw
} from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedSize, setSelectedSize] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/products/${id}`);
        const data = response.data;
        setProduct(data);
        if (data && data.size) {
          const sizes = Array.isArray(data.size) ? data.size : (typeof data.size === 'string' ? data.size.split(',') : []);
          setSelectedSize(sizes[0] || '');
        }
        
        // Check wishlist status
        const wishlistRes = await axios.get(`/api/wishlist/check/${id}`);
        setIsInWishlist(wishlistRes.data.isInWishlist);
      } catch (error) {
        console.error('Error fetching product:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const toggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (isInWishlist) {
        await axios.delete(`/api/wishlist/${id}`);
        setIsInWishlist(false);
      } else {
        await axios.post(`/api/wishlist/${id}`);
        setIsInWishlist(true);
      }
    } catch (err) {
      console.error('Error toggling wishlist:', err);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setAddingToCart(true);
    try {
      const result = await addToCart(product.id || product._id, 1, selectedSize);
      if (result.success) {
        // Success feedback
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-gray-500 font-bold">Loading product details...</p>
    </div>
  );

  if (!product) return (
    <div className="text-center py-24">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Product not found</h2>
      <Link to="/products" className="mt-4 inline-block text-blue-600 font-bold hover:underline">Back to products</Link>
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to="/products" className="hover:text-blue-600">Products</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 dark:text-white font-bold truncate">{product.title}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-2 lg:gap-16">
          {/* Left: Image Gallery */}
          <div className="space-y-6">
            <div className="aspect-[3/4] bg-gray-50 dark:bg-slate-800 rounded-3xl overflow-hidden border border-gray-100 dark:border-slate-700 shadow-sm relative group">
              <img
                src={product.images[activeImage]?.startsWith('http') ? product.images[activeImage] : `/${product.images[activeImage]}`}
                alt={product.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <button 
                onClick={toggleWishlist}
                className={`absolute top-6 right-6 p-3 rounded-full shadow-lg transition-all ${isInWishlist ? 'bg-red-500 text-white' : 'bg-white dark:bg-slate-800 text-gray-400 hover:text-red-500'}`}
              >
                <Heart className={`h-6 w-6 ${isInWishlist ? 'fill-current' : ''}`} />
              </button>
            </div>
            
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(index)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImage === index ? 'border-blue-600 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img src={img?.startsWith('http') ? img : `/${img}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Product Info */}
          <div className="mt-10 lg:mt-0 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 text-xs font-bold rounded-lg uppercase tracking-wider">
                  {product.brand}
                </span>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-bold text-gray-900 dark:text-white">4.8</span>
                  <span className="text-xs text-gray-500 font-medium">(124 Reviews)</span>
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight">{product.title}</h1>
              <div className="mt-6 flex items-baseline gap-4">
                <span className="text-4xl font-black text-gray-900 dark:text-white">₹{product.price}</span>
                {product.discountPrice && (
                  <span className="text-xl text-gray-400 line-through font-bold">₹{product.discountPrice}</span>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider">Select Size</h3>
                <div className="flex flex-wrap gap-3">
                  {Array.isArray(product.size) ? product.size.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`px-6 py-3 rounded-xl text-sm font-bold border-2 transition-all ${
                        selectedSize === s
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/30 text-blue-600'
                          : 'border-gray-100 dark:border-slate-700 text-gray-500 hover:border-blue-600'
                      }`}
                    >
                      {s}
                    </button>
                  )) : (
                    <span className="px-6 py-3 rounded-xl text-sm font-bold bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-100 dark:border-slate-700">
                      {product.size}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="flex-1 flex items-center justify-center gap-3 py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:bg-black dark:hover:bg-gray-100 transition-all shadow-xl active:scale-[0.98] disabled:opacity-50"
                >
                  <ShoppingCart className="h-5 w-5" /> {addingToCart ? 'Adding to Bag...' : 'Add to Bag'}
                </button>
                <Link 
                  to="/virtual-trial" 
                  state={{ product }}
                  className="flex-1 flex items-center justify-center gap-3 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]"
                >
                  <Camera className="h-5 w-5" /> Virtual Try-On
                </Link>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-100 dark:border-slate-800 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">Product Description</h3>
                <p className="text-gray-500 dark:text-gray-400 leading-relaxed text-sm">{product.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700">
                  <Truck className="h-6 w-6 text-blue-600" />
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Delivery</p>
                    <p className="text-xs font-bold text-gray-900 dark:text-white">3-5 Business Days</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700">
                  <RotateCcw className="h-6 w-6 text-blue-600" />
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Returns</p>
                    <p className="text-xs font-bold text-gray-900 dark:text-white">10-Day Policy</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;