import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, ShieldCheck, Zap, Camera, ShoppingBag, Heart, Star, ChevronRight, Truck } from 'lucide-react';
import Navbar from '../components/Navbar';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await axios.get('/api/products?limit=4');
        // Handle both array and object responses for safety
        const products = Array.isArray(response.data) ? response.data : (response.data.products || []);
        setFeaturedProducts(products);
      } catch (error) {
        console.error('Error fetching featured products:', error);
        setFeaturedProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen transition-colors">
      <Navbar />
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <h1 className="text-5xl tracking-tight font-extrabold text-gray-900 dark:text-white sm:text-6xl md:text-7xl">
                <span className="block">Try Clothes</span>
                <span className="block text-blue-600">Virtually</span>
              </h1>
              <p className="mt-6 text-lg text-gray-500 dark:text-gray-400 sm:mt-8 sm:text-xl lg:text-lg xl:text-xl leading-relaxed">
                Experience the future of fashion. See how you look in any outfit before you buy, using our advanced virtual try-on technology. No more guesswork, just perfect style.
              </p>
              <div className="mt-10 sm:flex sm:justify-center lg:justify-start gap-4">
                <Link
                  to="/virtual-trial"
                  className="flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 md:py-4 md:text-lg md:px-10 shadow-lg shadow-blue-600/20 transition-all transform hover:scale-105"
                >
                  Start Try-On <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/products"
                  className="mt-3 sm:mt-0 flex items-center justify-center px-8 py-4 border border-gray-200 dark:border-slate-700 text-base font-bold rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 md:py-4 md:text-lg md:px-10 transition-all"
                >
                  Browse Collection
                </Link>
              </div>
              <div className="mt-8 flex items-center justify-center lg:justify-start gap-6 text-sm text-gray-400 font-medium">
                <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-blue-500" /> Trusted by 10k+ users</span>
                <span className="flex items-center gap-2"><Zap className="h-5 w-5 text-blue-500" /> Instant AI results</span>
              </div>
            </div>
            <div className="mt-16 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
              <div className="relative mx-auto w-full rounded-[2rem] shadow-2xl overflow-hidden aspect-[4/5] max-w-[450px] border-8 border-white dark:border-slate-800">
                <img
                  className="w-full h-full object-cover"
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1600&q=80"
                  alt="Fashion model"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute bottom-8 left-8 right-8 p-6 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-lg">
                      <Camera className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-bold uppercase tracking-wider">Virtual Mirror</p>
                      <p className="text-white/70 text-xs">AI-powered body mapping active</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="bg-gray-50 dark:bg-slate-800/30 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-16 gap-4">
            <div className="text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Featured Collection</h2>
              <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">Discover our most popular items available for virtual try-on.</p>
            </div>
            <Link to="/products" className="group flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 transition-colors">
              View All Products <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse bg-white dark:bg-slate-800 rounded-2xl p-4 h-[450px] shadow-sm">
                  <div className="bg-gray-200 dark:bg-slate-700 rounded-xl h-3/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                </div>
              ))
            ) : (
              featuredProducts.map((product) => (
                <div key={product.id} className="group bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 dark:border-slate-700 relative overflow-hidden">
                  <div className="aspect-[3/4] rounded-xl overflow-hidden relative mb-6">
                    <img 
                      src={product.images[0]?.startsWith('http') ? product.images[0] : `/${product.images[0]}`} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      alt={product.title}
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/95 backdrop-blur-sm text-[10px] font-bold text-blue-600 rounded-lg shadow-sm">
                        {product.productType === 'new' ? 'NEW' : 'PRE-OWNED'}
                      </span>
                    </div>
                    <button className="absolute top-4 right-4 p-2.5 bg-white/95 backdrop-blur-sm rounded-xl text-gray-400 hover:text-red-500 shadow-sm transition-colors transform hover:scale-110">
                      <Heart className="h-5 w-5" />
                    </button>
                    
                    <div className="absolute inset-x-4 bottom-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                      <Link 
                        to="/virtual-trial" 
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-xl hover:bg-blue-700 transition-colors"
                      >
                        <Camera className="h-4 w-4" /> Virtual Try-On
                      </Link>
                    </div>
                  </div>
                  
                  <div className="px-2">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-600 transition-colors">{product.title}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold uppercase tracking-wider">{product.brand}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <p className="text-lg font-extrabold text-gray-900 dark:text-white">₹{product.price}</p>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        <span className="text-xs font-bold text-gray-500">4.8</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 dark:bg-slate-800/50 pt-20 pb-10 border-t border-gray-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="text-2xl font-bold text-blue-600 mb-6 block">Virtual trial-room</Link>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              Making fashion sustainable and accessible through innovative AI technology and virtual try-ons.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Shop</h4>
            <ul className="space-y-4">
              <li><Link to="/products" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">All Products</Link></li>
              <li><Link to="/products?category=Men" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Men's Wear</Link></li>
              <li><Link to="/products?category=Women" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Women's Wear</Link></li>
              <li><Link to="/products?category=Accessories" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Accessories</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Company</h4>
            <ul className="space-y-4">
              <li><Link to="/about" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-6">Contact</h4>
            <ul className="space-y-4 text-sm text-gray-500 dark:text-gray-400">
              <li>Email: support@virtualtrialroom.com</li>
              <li>Phone: +91 96233 61894</li>
              <li>Location: Pune, Maharashtra, India</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-gray-200 dark:border-slate-700 text-center">
          <p className="text-xs text-gray-400 font-medium">© 2026 Virtual trial-room – Virtual Trial Room. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;