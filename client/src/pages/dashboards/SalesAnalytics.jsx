import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  BarChart2, 
  PieChart, 
  Target, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar,
  ChevronLeft,
  Filter,
  Download,
  Users,
  ShoppingBag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SalesAnalytics = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersRes, productsRes] = await Promise.all([
          axios.get('/api/orders/sellerorders'),
          axios.get('/api/products/myproducts')
        ]);
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
        setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Calculate stats
  const totalRevenue = orders.reduce((acc, order) => {
    const sellerItems = order.items.filter(item => item.sellerId === user?.id);
    return acc + sellerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, 0);

  const totalSales = orders.filter(o => o.orderStatus !== 'cancelled').length;
  const conversionRate = totalSales > 0 ? ((totalSales / (totalSales + 45)) * 100).toFixed(1) : 0; // 45 is mock visitors

  const categoryData = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  const stats = [
    { label: 'Avg Order Value', value: `₹${totalSales > 0 ? (totalRevenue / totalSales).toFixed(0) : 0}`, icon: Target, color: 'text-primary', bg: 'bg-eco-50' },
    { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Store Visitors', value: '1.2k', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Inventory Health', value: '94%', icon: ShoppingBag, color: 'text-yellow-600', bg: 'bg-yellow-50' }
  ];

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
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Sales Analytics</h1>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">
              Deep dive into your business performance
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-4 bg-white border border-gray-100 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-500 hover:text-primary transition-all flex items-center gap-2 shadow-soft">
            <Calendar className="h-4 w-4" /> Last 30 Days
          </button>
          <button className="px-6 py-4 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all flex items-center gap-2">
            <Download className="h-4 w-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-soft hover:shadow-dashboard transition-all group">
            <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-3xl font-black text-gray-900">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales Performance Chart (Mock) */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-dashboard space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              <BarChart2 className="h-6 w-6 text-primary" /> Sales Performance
            </h2>
          </div>
          <div className="h-64 flex items-end justify-between gap-4">
            {[45, 65, 35, 85, 55, 75, 95].map((h, i) => (
              <div key={i} className="flex-1 space-y-3">
                <div 
                  className="bg-primary/10 rounded-xl hover:bg-primary transition-all cursor-pointer relative group" 
                  style={{ height: `${h}%` }}
                >
                   <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[8px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    ₹{h * 100}
                  </div>
                </div>
                <p className="text-[8px] text-gray-400 font-black uppercase text-center">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory Distribution */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-dashboard space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              <PieChart className="h-6 w-6 text-blue-600" /> Category Distribution
            </h2>
          </div>
          <div className="space-y-6">
            {Object.entries(categoryData).map(([cat, count], i) => (
              <div key={cat} className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-gray-900">{cat}</span>
                  <span className="text-gray-400">{count} Items ({((count / products.length) * 100).toFixed(0)}%)</span>
                </div>
                <div className="h-2 bg-gray-50 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${['bg-primary', 'bg-blue-600', 'bg-purple-600', 'bg-yellow-600'][i % 4]}`} 
                    style={{ width: `${(count / products.length) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {Object.keys(categoryData).length === 0 && (
              <div className="h-full flex items-center justify-center text-gray-400 text-xs font-bold uppercase tracking-widest">
                No inventory data available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesAnalytics;
