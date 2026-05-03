import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  DollarSign, 
  Package, 
  TrendingUp, 
  CheckCircle, 
  Plus, 
  Store, 
  ArrowRight, 
  Edit3, 
  Trash2, 
  AlertCircle,
  Clock,
  LayoutDashboard
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SellerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/products/myproducts');
        setProducts(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching seller data:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalEarnings = products.reduce((acc, p) => acc + (p.price * (p.stock === 0 ? 1 : 0)), 0);
  const activeListings = products.filter(p => p.status === 'active').length;
  const totalSales = products.filter(p => p.stock === 0).length;
  const pendingApproval = products.filter(p => p.status === 'pending').length;

  const stats = [
    { label: 'Total Earnings', value: `₹${totalEarnings}`, icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Active Listings', value: activeListings, icon: Package, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Sales', value: totalSales, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Pending Approval', value: pendingApproval, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-400/10' }
  ];

  return (
    <div className="space-y-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">Seller Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-2">
            Manage your sustainable fashion inventory
          </p>
        </div>
        <Link to="/seller/add-product" className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:scale-105 transition-all flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add New Listing
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-8 rounded-[32px] border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group">
            <div className={`p-4 ${stat.bg} dark:bg-slate-700 ${stat.color} dark:text-white rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <p className="text-[10px] text-slate-600 dark:text-slate-400 font-black uppercase tracking-widest mb-2">{stat.label}</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Listings Table */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Store className="h-6 w-6 text-blue-600" /> Active Listings
          </h2>
          <Link to="/seller/products" className="text-xs font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 transition-colors">Manage All Inventory</Link>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-[32px] border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-50 dark:bg-slate-700/50 animate-pulse rounded-2xl" />)}
            </div>
          ) : products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest">Product</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest">Price</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest">Stock</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-700 dark:text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {products.map(product => (
                    <tr key={product.id} className="group hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 bg-slate-50 dark:bg-slate-900/50 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-700">
                            <img src={product.images[0]?.startsWith('http') ? product.images[0] : `/${product.images[0]}`} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-900 dark:text-white">{product.title}</p>
                            <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest">{product.brand} • {product.size}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm font-black text-blue-600">
                        ₹{product.price}
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${product.stock < 5 ? 'bg-red-500/20 text-red-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'}`}>
                          {product.stock} Units
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${product.status === 'active' ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/products/${product.id}`} className="p-2 bg-slate-50 dark:bg-slate-700 text-slate-400 dark:text-slate-500 rounded-lg hover:text-blue-600 transition-all">
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                          <Link to={`/seller/edit/${product.id}`} className="p-2 bg-slate-50 dark:bg-slate-700 text-slate-400 dark:text-slate-500 rounded-lg hover:text-blue-400 transition-all">
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button 
                            onClick={async () => {
                              if (window.confirm('Are you sure you want to delete this listing?')) {
                                try {
                                  await axios.delete(`/api/products/${product.id}`);
                                  window.location.reload();
                                } catch (error) {
                                  console.error('Error deleting product:', error);
                                }
                              }
                            }}
                            className="p-2 bg-slate-50 dark:bg-slate-700 text-slate-400 dark:text-slate-500 rounded-lg hover:text-red-400 transition-all"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-20 text-center space-y-6">
              <div className="p-8 bg-slate-50 dark:bg-slate-900/50 rounded-[32px] w-fit mx-auto">
                <Package className="h-12 w-12 text-slate-300 dark:text-white/10" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">No products listed yet</h3>
              <p className="text-slate-600 dark:text-slate-500 font-bold uppercase tracking-widest text-xs">Start your sustainable business journey today</p>
              <Link to="/seller/add-product" className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 hover:scale-105 transition-all">
                <Plus className="h-4 w-4" /> List First Item
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
