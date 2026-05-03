import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  ChevronRight,
  Camera,
  ArrowLeft,
  RotateCcw
} from 'lucide-react';

const Cart = () => {
  const { cart, removeFromCart, addToCart, cartTotal, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-gray-500 font-bold">Updating your bag...</p>
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex items-center gap-4 mb-12">
          <Link to="/products" className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
            <ArrowLeft className="h-6 w-6" />
          </Link>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Shopping Bag</h1>
          <span className="px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-gray-400 text-xs font-bold rounded-lg">
            {cart.items.length} Items
          </span>
        </div>

        {cart.items.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 dark:bg-slate-800/30 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-slate-700">
            <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-8 shadow-sm">
              <ShoppingBag className="h-10 w-10 text-gray-300" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Your bag is empty</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mb-10 font-medium">
              Looks like you haven't added any fashion treasures to your bag yet.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-3 px-10 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 transform hover:scale-105"
            >
              Start Browsing <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-12 lg:gap-16">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-8">
              {cart.items.map((item) => (
                <div key={item.product?.id || item.product?._id} className="group relative flex flex-col sm:flex-row gap-8 p-6 bg-white dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
                  <div className="w-full sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50 dark:bg-slate-900 flex-shrink-0">
                    <img
                      src={item.product?.images[0]?.startsWith('http') ? item.product.images[0] : `/${item.product?.images[0]}`}
                      alt={item.product?.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between py-2">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">{item.product?.brand}</p>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white hover:text-blue-600 transition-colors">
                            <Link to={`/products/${item.product?.id || item.product?._id}`}>{item.product?.title}</Link>
                          </h3>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Size: <span className="text-gray-900 dark:text-white">{item.product?.size}</span></span>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">In Stock: <span className="text-gray-900 dark:text-white capitalize">{item.product?.stock}</span></span>
                          </div>
                        </div>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">₹{item.price * item.quantity}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-50 dark:border-slate-700">
                      <div className="flex items-center bg-gray-50 dark:bg-slate-900 rounded-xl p-1 border border-gray-100 dark:border-slate-700">
                        <button 
                          onClick={() => item.quantity > 1 && addToCart(item.product?.id || item.product?._id, -1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-10 text-center font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                        <button 
                          onClick={() => addToCart(item.product?.id || item.product?._id, 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Link 
                          to="/virtual-trial" 
                          state={{ product: item.product }}
                          className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-600 hover:text-white transition-all"
                        >
                          <Camera className="h-4 w-4" /> Virtual Try-On
                        </Link>
                        <button 
                          onClick={() => removeFromCart(item.product?.id || item.product?._id)}
                          className="p-2.5 text-gray-400 hover:text-red-500 transition-all hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 mt-12 lg:mt-0">
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-10 border border-gray-100 dark:border-slate-700 shadow-xl sticky top-24 space-y-10">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Order Summary</h2>
                
                <div className="space-y-6">
                  <div className="flex justify-between items-center text-gray-500">
                    <span className="text-sm font-bold uppercase tracking-wider">Subtotal</span>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-500">
                    <span className="text-sm font-bold uppercase tracking-wider">Shipping</span>
                    <span className="text-sm font-bold text-green-500 uppercase tracking-widest">Free</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-500">
                    <span className="text-sm font-bold uppercase tracking-wider">Taxes</span>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">₹0.00</span>
                  </div>
                  
                  <div className="pt-8 border-t border-gray-100 dark:border-slate-700 flex justify-between items-center">
                    <span className="text-xl font-extrabold text-gray-900 dark:text-white">Total</span>
                    <span className="text-3xl font-black text-blue-600">₹{cartTotal}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => navigate('/checkout')}
                    className="w-full flex items-center justify-center gap-4 py-5 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Secure Checkout <ChevronRight className="h-5 w-5" />
                  </button>
                  <p className="text-center text-[10px] text-gray-400 font-medium">
                    Taxes and shipping calculated at checkout
                  </p>
                </div>

                <div className="pt-8 border-t border-gray-100 dark:border-slate-700 grid grid-cols-2 gap-4">
                  <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-700">
                    <ShieldCheck className="h-5 w-5 text-blue-600" />
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">Secure Payments</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-700">
                    <RotateCcw className="h-5 w-5 text-blue-600" />
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">Easy Returns</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;