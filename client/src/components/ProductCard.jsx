import React, { useState, useEffect, useCallback, memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Camera, Star, ShoppingBag } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductCard = memo(({ product }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const checkWishlistStatus = async () => {
      if (!user) return;
      try {
        const response = await axios.get(`/api/wishlist/check/${product.id || product._id}`);
        setIsInWishlist(response.data.isInWishlist);
      } catch (error) {
        console.error('Error checking wishlist status:', error);
      }
    };
    checkWishlistStatus();
  }, [user, product.id, product._id]);

  const toggleWishlist = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (isInWishlist) {
        await axios.delete(`/api/wishlist/${product.id || product._id}`);
        setIsInWishlist(false);
      } else {
        await axios.post(`/api/wishlist/${product.id || product._id}`);
        setIsInWishlist(true);
      }
    } catch (err) {
      console.error('Error toggling wishlist:', err);
    }
  }, [user, isInWishlist, product.id, product._id, navigate]);

  const handleAddToCart = useCallback(async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    setAddingToCart(true);
    try {
      const size = Array.isArray(product.size) ? product.size[0] : (product.size || '');
      const result = await addToCart(product.id || product._id, 1, size);
      if (result.success) {
        // Show success state or toast
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
    } finally {
      setAddingToCart(false);
    }
  }, [user, product.id, product._id, product.size, addToCart, navigate]);

  return (
    <div className="group bg-[#111827] rounded-2xl p-3 shadow-sm hover:shadow-xl transition-all duration-300 border border-[#3B82F6]/10 relative flex flex-col h-full">
      <div className="aspect-[3/4] rounded-xl overflow-hidden relative mb-4 bg-[#1F2937]">
        <img 
          src={product.images?.[0]?.startsWith('http') ? product.images[0] : `/${product.images?.[0]}`} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          alt={product.title}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop';
          }}
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="px-2 py-1 bg-[#0B1220]/80 backdrop-blur-sm text-[10px] font-bold text-[#3B82F6] rounded-md shadow-sm border border-[#3B82F6]/20">
            {product.stock > 0 ? `${product.stock} IN STOCK` : 'OUT OF STOCK'}
          </span>
        </div>
        <button 
          onClick={toggleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-lg shadow-sm transition-all transform hover:scale-110 ${
            isInWishlist 
            ? 'bg-red-500 text-white' 
            : 'bg-[#0B1220]/80 backdrop-blur-sm text-[#9CA3AF] hover:text-red-500 border border-white/10'
          }`}
        >
          <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-current' : ''}`} />
        </button>
        
        <div className="absolute inset-x-3 bottom-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 space-y-2">
          <Link 
            to="/virtual-trial" 
            state={{ product }}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#3B82F6] text-white text-xs font-bold rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
          >
            <Camera className="h-4 w-4" /> Try It On
          </Link>
          <button 
            onClick={handleAddToCart}
            disabled={addingToCart}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1F2937] text-[#F9FAFB] text-xs font-bold rounded-lg shadow-lg hover:bg-[#374151] transition-colors disabled:opacity-50 border border-white/5"
          >
            <ShoppingBag className="h-4 w-4" /> {addingToCart ? 'Adding...' : 'Add to Bag'}
          </button>
        </div>
      </div>
      
      <div className="px-1 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-sm font-bold text-[#F9FAFB] truncate group-hover:text-[#3B82F6] transition-colors">
            <Link to={`/products/${product.id || product._id}`}>{product.title}</Link>
          </h3>
        </div>
        <p className="text-[10px] text-[#9CA3AF] font-semibold uppercase tracking-wider">{product.brand}</p>
        
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-white/5">
          <p className="text-base font-extrabold text-[#F9FAFB]">₹{product.price}</p>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 text-yellow-400 fill-current" />
            <span className="text-[10px] font-bold text-[#9CA3AF]">4.8</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ProductCard;