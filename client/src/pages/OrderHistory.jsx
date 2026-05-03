import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, 
  ChevronRight, 
  Search, 
  Clock, 
  CheckCircle, 
  Truck, 
  XCircle,
  ShoppingBag,
  MapPin,
  Calendar,
  ChevronLeft
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get('/api/orders/myorders');
        setOrders(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(order => 
    order.id.toString().includes(searchTerm) ||
    order.items.some(item => item.product?.title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'bg-eco-100 text-primary';
      case 'confirmed': return 'bg-eco-50 text-primary';
      case 'shipped': return 'bg-blue-50 text-blue-600';
      case 'cancelled': return 'bg-red-50 text-red-500';
      case 'pending': return 'bg-yellow-50 text-yellow-600';
      default: return 'bg-gray-50 text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return CheckCircle;
      case 'confirmed': return CheckCircle;
      case 'shipped': return Truck;
      case 'cancelled': return XCircle;
      case 'pending': return Clock;
      default: return Package;
    }
  };

  const getStatusText = (status) => {
    if (status === 'confirmed') return 'Order Confirmed';
    return status;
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
            <h1 className="text-3xl font-black text-[#F9FAFB] tracking-tight">Order History</h1>
            <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest mt-1">
              Track and manage your recent purchases
            </p>
          </div>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
          <input 
            type="text" 
            placeholder="Search by Order ID or Product..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-6 py-4 bg-[#1F2937] border border-[#3B82F6]/20 rounded-2xl text-sm font-bold text-[#F9FAFB] focus:ring-2 focus:ring-[#3B82F6] outline-none transition-all shadow-soft"
          />
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-100 animate-pulse h-48" />
            ))}
          </div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <div key={order.id} className="bg-[#111827] rounded-[32px] border border-[#3B82F6]/20 shadow-soft hover:shadow-dashboard transition-all overflow-hidden group">
              {/* Order Header */}
              <div className="p-8 border-b border-white/5 bg-[#1F2937]/30 flex flex-wrap justify-between items-center gap-6">
                <div className="flex items-center gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Order ID</p>
                    <p className="text-sm font-black text-[#F9FAFB]">#ORD-{order.id.toString().padStart(4, '0')}</p>
                  </div>
                  <div className="h-8 w-[1px] bg-white/10 hidden sm:block" />
                  <div className="space-y-1">
                    <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Placed On</p>
                    <div className="flex items-center gap-2 text-sm font-bold text-[#9CA3AF]">
                      <Calendar className="h-3 w-3" />
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm ${getStatusColor(order.orderStatus)}`}>
                    {React.createElement(getStatusIcon(order.orderStatus), { className: "h-3 w-3" })}
                    {getStatusText(order.orderStatus)}
                  </div>
                  <button className="p-3 bg-[#1F2937] border border-white/5 rounded-xl text-[#9CA3AF] hover:text-[#3B82F6] transition-all shadow-sm">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-8 space-y-6">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-6">
                    <div className="h-20 w-20 bg-[#1F2937] rounded-2xl overflow-hidden border border-white/5 flex-shrink-0">
                      <img 
                        src={item.product?.images?.[0]?.startsWith('http') ? item.product.images[0] : `/${item.product?.images?.[0]}`} 
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt={item.product?.title}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-black text-[#F9FAFB] truncate">{item.product?.title || 'Product Unavailable'}</h3>
                      <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest mt-1">
                        Qty: {item.quantity} • Size: {item.size || 'N/A'} • Price: ₹{item.price}
                      </p>
                    </div>
                    <div className="text-right hidden sm:block">
                       <Link to={`/products/${item.productId}`} className="text-[10px] font-black text-[#3B82F6] uppercase tracking-widest hover:underline">Buy Again</Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer */}
              <div className="px-8 py-6 bg-[#1F2937]/30 border-t border-white/5 flex flex-wrap justify-between items-center gap-6">
                <div className="flex items-center gap-2 text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">
                  <MapPin className="h-3 w-3" />
                  Shipping to: <span className="text-[#F9FAFB] ml-1">{order.shippingAddress}</span>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-widest">Total Amount</p>
                  <p className="text-xl font-black text-[#3B82F6]">₹{order.totalAmount.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-20 text-center bg-[#111827] rounded-[40px] border border-[#3B82F6]/20 shadow-soft space-y-6">
            <div className="p-8 bg-[#1F2937] rounded-[40px] w-fit mx-auto">
              <ShoppingBag className="h-16 w-16 text-[#3B82F6]/20" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-[#F9FAFB] tracking-tight">No Orders Found</h3>
              <p className="text-[#9CA3AF] font-bold uppercase tracking-widest text-xs max-w-xs mx-auto">
                {searchTerm ? "We couldn't find any orders matching your search" : "Start your sustainable journey by placing your first order!"}
              </p>
            </div>
            {!searchTerm && (
              <Link to="/products" className="inline-flex items-center gap-2 px-10 py-4 bg-[#3B82F6] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-[#3B82F6]/20 hover:scale-105 transition-all">
                Browse Products
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
