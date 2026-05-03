import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Heart, 
  ShoppingBag, 
  Trash2, 
  ArrowRight, 
  ChevronLeft,
  Star,
  Package
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const response = await axios.get('/api/wishlist');
        setWishlistItems(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, []);

  const removeFromWishlist = async (productId) => {
    try {
      await axios.delete(`/api/wishlist/${productId}`);
      setWishlistItems(wishlistItems.filter(item => item.productId !== productId));
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      alert('Failed to remove item from wishlist');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-3 bg-[#111827] border border-[#3B82F6]/20 rounded-2xl text-[#9CA3AF] hover:text-[#3B82F6] transition-all shadow-soft group"
          >
            <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-[#F9FAFB] tracking-tight">My Wishlist</h1>
            <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest mt-1">
              Your collection of items you love
            </p>
          </div>
        </div>
        <Link to="/products" className="px-8 py-4 bg-[#3B82F6] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#3B82F6]/20 hover:scale-105 transition-all">
          Continue Shopping
        </Link>
      </div>

      {/* Wishlist Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-100 animate-pulse h-[400px]" />
          ))
        ) : wishlistItems.length > 0 ? (
          wishlistItems.map(item => (
            <div key={item.id} className="group bg-[#111827] rounded-[32px] p-4 border border-[#3B82F6]/20 shadow-soft hover:shadow-dashboard transition-all hover:-translate-y-2 relative">
              <div className="aspect-[4/5] w-full rounded-[24px] overflow-hidden relative bg-[#1F2937] flex-shrink-0">
                <img 
                  src={item.product?.images?.[0]?.startsWith('http') ? item.product.images[0] : `/${item.product?.images?.[0]}`} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  alt={item.product?.title}
                />
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg ${item.product?.productType === 'new' ? 'bg-blue-600 text-white' : 'bg-[#3B82F6] text-white'}`}>
                    {item.product?.productType === 'new' ? 'New' : 'Used'}
                  </span>
                </div>
                <button 
                  onClick={() => removeFromWishlist(item.productId)}
                  className="absolute top-4 right-4 p-3 bg-black/40 backdrop-blur-md rounded-xl text-red-500 hover:bg-black/60 transition-all shadow-lg"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              
              <div className="px-2 pt-4 pb-2 space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-lg font-black text-[#F9FAFB] group-hover:text-[#3B82F6] transition-colors truncate leading-tight">
                      {item.product?.title}
                    </h3>
                    <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest mt-1">
                      {item.product?.brand} • {item.product?.size}
                    </p>
                  </div>
                  <p className="text-xl font-black text-[#3B82F6]">₹{item.product?.price}</p>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-[#1F2937] px-2 py-1 rounded-lg">
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      <span className="text-[10px] font-black text-[#F9FAFB]">4.8</span>
                    </div>
                  </div>
                  <Link 
                    to={`/products/${item.productId}`}
                    className="flex-shrink-0 px-4 py-2.5 bg-[#1F2937] text-[#3B82F6] rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-[#3B82F6] hover:text-white transition-all shadow-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full p-20 text-center bg-[#111827] rounded-[40px] border border-[#3B82F6]/20 shadow-soft space-y-6">
            <div className="p-8 bg-[#1F2937] rounded-[40px] w-fit mx-auto">
              <Heart className="h-16 w-16 text-[#3B82F6]/20" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-[#F9FAFB] tracking-tight">Your Wishlist is Empty</h3>
              <p className="text-[#9CA3AF] font-bold uppercase tracking-widest text-xs max-w-xs mx-auto">
                Save the items you love and keep track of them here!
              </p>
            </div>
            <Link to="/products" className="inline-flex items-center gap-2 px-10 py-4 bg-[#3B82F6] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#3B82F6]/20 hover:scale-105 transition-all">
              Start Exploring
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
