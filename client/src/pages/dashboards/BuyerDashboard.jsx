import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Truck, CheckCircle, Clock, ArrowRight, User, Settings, ShoppingBag, Heart, Eye, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const BuyerDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersRes, cartRes, wishlistRes] = await Promise.all([
          axios.get('/api/orders/myorders'),
          axios.get('/api/cart'),
          axios.get('/api/wishlist')
        ]);
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
        setCart(cartRes.data);
        setWishlistCount(Array.isArray(wishlistRes.data) ? wishlistRes.data.length : 0);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 dark:bg-secondary/20 text-green-700 dark:text-secondary';
      case 'confirmed': return 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400';
      case 'shipped': return 'bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400';
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400';
      case 'cancelled': return 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400';
      default: return 'bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/40';
    }
  };

  const getStatusText = (status) => {
    if (status === 'confirmed') return 'Order Confirmed';
    return status;
  };

  const activeOrders = orders.filter(o => o.orderStatus !== 'delivered').length;
  const cartItemsCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const totalSpent = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

  // Mock value for "Recently Viewed" for now as there is no backend for this yet.
  const recentlyViewedCount = 0; 

  return (
    <div className="space-y-10">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-[#F9FAFB] tracking-tight leading-tight">Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
          <p className="text-sm text-[#9CA3AF] font-bold uppercase tracking-widest mt-2">
            {totalSpent > 0 
              ? `You've saved roughly ${(totalSpent / 100).toFixed(1)}kg of textile waste 🌿`
              : "Start your sustainable journey today! 🌿"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/products" className="px-8 py-4 bg-[#3B82F6] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#3B82F6]/20 hover:scale-105 transition-all">
            Browse New Arrivals
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Active Orders', value: activeOrders, icon: Package, color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/10' },
          { label: 'Items in Cart', value: cartItemsCount, icon: ShoppingBag, color: 'text-rose-500', bg: 'bg-rose-500/10' },
          { label: 'Wishlist Items', value: wishlistCount, icon: Heart, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
          { label: 'Total Spent', value: `₹${totalSpent.toLocaleString()}`, icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-500/10' }
        ].map((stat, i) => (
          <div key={i} className="bg-[#111827] p-8 rounded-[32px] border border-[#3B82F6]/20 shadow-sm hover:shadow-md transition-all group">
            <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest mb-2">{stat.label}</p>
            <h3 className="text-3xl font-black text-[#F9FAFB]">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#F9FAFB] tracking-tight flex items-center gap-3">
              <Clock className="h-6 w-6 text-[#3B82F6]" /> Recent Orders
            </h2>
            <Link to="/orders" className="text-xs font-black text-[#3B82F6] hover:text-[#3B82F6]/80 uppercase tracking-widest transition-colors">View All History</Link>
          </div>

          <div className="bg-[#111827] rounded-[32px] border border-[#3B82F6]/20 shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-12 space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-[#1F2937] animate-pulse rounded-2xl" />)}
              </div>
            ) : orders.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#1F2937]/50 border-b border-[#3B82F6]/10">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Order Details</th>
                      <th className="px-8 py-5 text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Date</th>
                      <th className="px-8 py-5 text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest">Status</th>
                      <th className="px-8 py-5 text-[10px] font-black text-[#9CA3AF] uppercase tracking-widest text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3B82F6]/10">
                    {orders.slice(0, 5).map(order => (
                      <tr key={order.id} className="group hover:bg-[#1F2937]/50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-[#1F2937] rounded-xl overflow-hidden flex-shrink-0 border border-[#3B82F6]/10">
                              {order.items[0]?.product?.images ? (
                                <img src={order.items[0].product.images[0]?.startsWith('http') ? order.items[0].product.images[0] : `/${order.items[0].product.images[0]}`} className="h-full w-full object-cover" />
                              ) : (
                                <Package className="h-5 w-5 m-auto text-[#9CA3AF]/20" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-black text-[#F9FAFB]">Order #{String(order.id).padStart(6, '0')}</p>
                              <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest">{order.items.length} Items</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-sm font-bold text-[#9CA3AF]">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${getStatusColor(order.orderStatus)}`}>
                            {getStatusText(order.orderStatus)}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-right font-black text-[#F9FAFB]">
                          ₹{order.totalAmount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-20 text-center space-y-6">
                <div className="p-8 bg-[#1F2937] rounded-[32px] w-fit mx-auto">
                  <ShoppingBag className="h-12 w-12 text-[#3B82F6]/20" />
                </div>
                <p className="text-[#9CA3AF] font-bold uppercase tracking-widest text-xs">No orders found yet</p>
                <Link to="/products" className="inline-block text-[#3B82F6] font-black uppercase tracking-widest text-[10px] hover:text-[#3B82F6]/80 transition-colors">Start Shopping</Link>
              </div>
            )}
          </div>
        </div>

        {/* Impact Sidebar */}
        <div className="space-y-8">
          <div className="bg-[#3B82F6] rounded-[40px] p-10 text-white shadow-2xl shadow-[#3B82F6]/30 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            <div className="relative z-10 space-y-6">
              <div className="h-14 w-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                <Leaf className="h-8 w-8 text-green-300" />
              </div>
              <h3 className="text-2xl font-black tracking-tight leading-tight">Your Eco Impact <br />is Growing!</h3>
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-blue-100">
                  <span>Waste Prevented</span>
                  <span>12.4kg / 20kg Goal</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full w-3/5 bg-green-400 rounded-full shadow-lg" />
                </div>
              </div>
              <p className="text-sm text-blue-50 font-medium">You're just 3 purchases away from becoming an <span className="text-white font-black underline underline-offset-4 decoration-green-400">Eco-Warrior</span>!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;
