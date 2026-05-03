import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Package, DollarSign, TrendingUp, Edit3, Trash2, ArrowRight, Store, User, CheckCircle, AlertCircle, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DealerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSales: 0,
    totalEarnings: 0,
    activeListings: 0,
    lowStock: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/products/myproducts');
        const data = Array.isArray(response.data) ? response.data : [];
        setProducts(data);
        
        // Calculate stats
        const activeListings = data.filter(p => p.status === 'active').length;
        const lowStock = data.filter(p => p.stock < 5 && p.stock > 0).length;
        const totalEarnings = data.reduce((acc, p) => acc + (p.price * (p.stock < 10 ? 5 : 0)), 0); // Mock calculation
        
        setStats({
          totalSales: 12, // Mock
          totalEarnings,
          activeListings,
          lowStock
        });
      } catch (error) {
        console.error('Error fetching dealer data:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Business Hub</h1>
            <span className="px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">Verified Dealer</span>
          </div>
          <p className="text-gray-500 font-medium">Manage your brand new inventory and scale your sustainable business.</p>
        </div>
        <Link to="/dealer/add-product" className="flex items-center gap-2 px-8 py-4 bg-green-600 text-white rounded-2xl font-black shadow-xl shadow-green-100 hover:bg-green-700 hover:scale-[1.02] transition-all">
          <Plus className="h-5 w-5" /> List New Product
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-md transition-shadow">
          <div className="p-3 bg-green-50 rounded-2xl w-fit mb-6 group-hover:bg-green-100 transition-colors">
            <DollarSign className="h-6 w-6 text-green-600" />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Business Revenue</p>
          <h3 className="text-3xl font-black text-gray-900">${stats.totalEarnings}</h3>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-md transition-shadow">
          <div className="p-3 bg-blue-50 rounded-2xl w-fit mb-6 group-hover:bg-blue-100 transition-colors">
            <Package className="h-6 w-6 text-blue-600" />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Stock Items</p>
          <h3 className="text-3xl font-black text-gray-900">{stats.activeListings}</h3>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-md transition-shadow">
          <div className="p-3 bg-purple-50 rounded-2xl w-fit mb-6 group-hover:bg-purple-100 transition-colors">
            <ShoppingCart className="h-6 w-6 text-purple-600" />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Total Orders</p>
          <h3 className="text-3xl font-black text-gray-900">{stats.totalSales}</h3>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-md transition-shadow">
          <div className="p-3 bg-red-50 rounded-2xl w-fit mb-6 group-hover:bg-red-100 transition-colors">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Low Stock Alerts</p>
          <h3 className="text-3xl font-black text-gray-900">{stats.lowStock}</h3>
        </div>
      </div>

      {/* Inventory Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Store className="h-6 w-6 text-green-600" /> Inventory Management
          </h2>
          <Link to="/dealer/inventory" className="text-sm font-bold text-green-600 hover:text-green-700 transition-colors">View All Inventory</Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-3xl"></div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(product => (
              <div key={product.id} className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-4 mb-6">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100 relative">
                    <img src={product.images[0]?.startsWith('http') ? product.images[0] : `/${product.images[0]}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-1 right-1">
                       <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded-md ${product.status === 'active' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                        {product.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h3 className="text-lg font-bold text-gray-900 truncate mb-1">{product.title}</h3>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">{product.brand}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-black text-green-600">₹{product.price}</p>
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-lg ${product.stock < 5 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}`}>
                        Qty: {product.stock}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-2 border-t border-gray-50 pt-6">
                  <Link to={`/products/${product.id}`} className="flex items-center justify-center p-3 bg-gray-50 text-gray-400 rounded-xl hover:text-green-600 hover:bg-green-50 transition-all border border-gray-100 shadow-sm">
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to={`/dealer/edit-product/${product.id}`} className="flex items-center justify-center p-3 bg-gray-50 text-gray-400 rounded-xl hover:text-blue-600 hover:bg-blue-50 transition-all border border-gray-100 shadow-sm">
                    <Edit3 className="h-4 w-4" />
                  </Link>
                  <button className="flex items-center justify-center p-3 bg-gray-50 text-gray-400 rounded-xl hover:text-red-600 hover:bg-red-50 transition-all border border-gray-100 shadow-sm">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-3xl p-16 text-center border-2 border-dashed border-gray-200">
            <Package className="h-16 w-16 text-gray-300 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No business inventory</h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">Start scaling your sustainable fashion brand by listing your first product.</p>
            <Link to="/dealer/add-product" className="inline-flex items-center gap-2 px-8 py-4 bg-green-600 text-white rounded-2xl font-black shadow-xl shadow-green-100 hover:bg-green-700 transition-all">
              <Plus className="h-5 w-5" /> Add New Listing
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default DealerDashboard;
