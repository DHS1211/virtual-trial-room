import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, 
  Plus, 
  Store, 
  ArrowRight, 
  Edit3, 
  Trash2, 
  Search,
  ChevronLeft
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const MyListings = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/products/myproducts');
        setProducts(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching seller products:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = products.filter(product => 
    product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this listing?')) {
      try {
        await axios.delete(`/api/products/${id}`);
        setProducts(products.filter(p => p.id !== id));
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  const handleUpdateStock = async (id, newStock) => {
    if (newStock < 0) return;
    try {
      await axios.put(`/api/products/${id}`, { stock: newStock });
      setProducts(products.map(p => p.id === id ? { ...p, stock: newStock } : p));
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Failed to update stock');
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-3 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-primary transition-all shadow-soft group"
          >
            <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">My Listings</h1>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">
              Manage your inventory and product status
            </p>
          </div>
        </div>
        <Link 
          to={user?.role === 'dealer' ? '/dealer/add-product' : '/seller/add-product'} 
          className="px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add New Listing
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-[32px] border border-gray-100 shadow-soft flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search your listings by title or brand..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
          />
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-white rounded-[40px] border border-gray-100 shadow-dashboard overflow-hidden">
        {loading ? (
          <div className="p-12 space-y-4">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 bg-gray-50 animate-pulse rounded-2xl" />)}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product Details</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Pricing</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Inventory</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredProducts.map(product => (
                  <tr key={product.id} className="group hover:bg-gray-50/30 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0 border border-gray-200">
                          <img 
                            src={product.images[0]?.startsWith('http') ? product.images[0] : `/${product.images[0]}`} 
                            className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" 
                            alt={product.title}
                          />
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900">{product.title}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                            {product.brand} • {product.size} • {product.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-sm font-black text-primary">
                      ₹{product.price}
                      {product.discountPrice && (
                        <span className="ml-2 text-[10px] text-gray-400 line-through font-bold">₹{product.discountPrice}</span>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleUpdateStock(product.id, Math.max(0, product.stock - 1))}
                          className="p-1.5 bg-gray-50 text-gray-400 rounded-lg hover:text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                        >
                          -
                        </button>
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${product.stock < 5 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}`}>
                          {product.stock} Units
                        </span>
                        <button 
                          onClick={() => handleUpdateStock(product.id, product.stock + 1)}
                          className="p-1.5 bg-gray-50 text-gray-400 rounded-lg hover:text-primary hover:bg-eco-50 transition-all border border-transparent hover:border-eco-100"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
                        product.status === 'active' ? 'bg-eco-100 text-primary' : 
                        product.status === 'pending' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-500'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/products/${product.id}`} className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:text-primary hover:bg-eco-50 transition-all border border-transparent hover:border-eco-100">
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link to={`/${user?.role}/edit/${product.id}`} className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:text-blue-600 hover:bg-blue-50 transition-all border border-transparent hover:border-blue-100">
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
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
            <div className="p-8 bg-gray-50 rounded-[40px] w-fit mx-auto">
              <Package className="h-16 w-16 text-gray-200" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">No Listings Found</h3>
              <p className="text-gray-400 font-bold uppercase tracking-widest text-xs max-w-xs mx-auto">
                {searchTerm ? "Try adjusting your search terms" : "Start your sustainable business journey by listing your first item"}
              </p>
            </div>
            {!searchTerm && (
              <Link to={user?.role === 'dealer' ? '/dealer/add-product' : '/seller/add-product'} className="inline-flex items-center gap-2 px-10 py-4 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                <Plus className="h-4 w-4" /> List First Item
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;
