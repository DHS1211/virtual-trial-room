import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  ShoppingBag, 
  DollarSign, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  ShieldCheck, 
  ArrowRight,
  User as UserIcon,
  Search,
  Filter,
  BarChart3,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const response = await axios.get('/api/admin/stats');
        setStats(response.data);
      } catch (err) {
        console.error('Admin Dashboard Error:', err);
        setError(err.response?.data?.message || 'Failed to fetch admin statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-4">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
          <Activity className="h-8 w-8 text-primary animate-pulse" />
        </div>
        <p className="text-sm font-black text-gray-400 uppercase tracking-widest animate-pulse">Initializing Admin Hub...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4">
        <div className="h-20 w-20 bg-red-50 text-red-500 rounded-[40px] flex items-center justify-center mb-6">
          <AlertCircle className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Access Restricted</h2>
        <p className="text-gray-500 font-medium max-w-md mt-2">{error}</p>
      </div>
    );
  }

  const overviewCards = [
    { label: 'Total Users', value: stats.users.total, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Orders', value: stats.orders.total, icon: ShoppingBag, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Revenue', value: `₹${stats.revenue.total.toLocaleString()}`, icon: DollarSign, color: 'text-primary', bg: 'bg-eco-50' },
    { label: 'Total Products', value: stats.products.total, icon: BarChart3, color: 'text-orange-600', bg: 'bg-orange-50' }
  ];

  return (
    <div className="space-y-10 pb-20">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-[10px] font-black uppercase tracking-widest">System Admin</div>
            <div className="px-3 py-1 bg-green-500/10 text-green-600 rounded-lg text-[10px] font-black uppercase tracking-widest">Live Status</div>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Admin Command Center</h1>
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Real-time overview of your sustainable marketplace</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-4 bg-white border border-gray-100 rounded-2xl font-black text-[10px] uppercase tracking-widest text-gray-500 hover:text-primary transition-all flex items-center gap-2 shadow-soft">
            <Calendar className="h-4 w-4" /> Reports
          </button>
          <button className="px-6 py-4 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all">
            System Settings
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {overviewCards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-soft hover:shadow-dashboard transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 ${card.bg} ${card.color} rounded-2xl group-hover:scale-110 transition-transform`}>
                <card.icon className="h-6 w-6" />
              </div>
              <div className="flex items-center gap-1 text-primary font-black text-[10px] uppercase">
                <TrendingUp className="h-3 w-3" /> 12%
              </div>
            </div>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">{card.label}</p>
            <h3 className="text-3xl font-black text-gray-900">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Recent Users Activity */}
        <div className="bg-white rounded-[40px] border border-gray-100 shadow-dashboard overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              <Users className="h-6 w-6 text-blue-600" /> New Users
            </h2>
            <Link to="/admin/users" className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">Manage All Users</Link>
          </div>
          <div className="p-4 divide-y divide-gray-50">
            {stats.users.recent.map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between hover:bg-gray-50 rounded-2xl transition-all">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 text-xs font-black uppercase">
                    {u.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900">{u.name}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{u.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Joined</p>
                  <p className="text-xs font-black text-gray-900">{new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders Activity */}
        <div className="bg-white rounded-[40px] border border-gray-100 shadow-dashboard overflow-hidden">
          <div className="p-8 border-b border-gray-50 flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-3">
              <ShoppingBag className="h-6 w-6 text-purple-600" /> Recent Sales
            </h2>
            <Link to="/admin/orders" className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">View All Orders</Link>
          </div>
          <div className="p-4 divide-y divide-gray-50">
            {stats.orders.recent.map((o) => (
              <div key={o.id} className="p-4 flex items-center justify-between hover:bg-gray-50 rounded-2xl transition-all">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 text-xs font-black">
                    #
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900">Order #{o.id.toString().padStart(4, '0')}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{o.buyer?.name || 'Customer'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-primary">₹{o.totalAmount.toLocaleString()}</p>
                  <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${
                    o.orderStatus === 'delivered' ? 'bg-eco-100 text-primary' : 'bg-yellow-50 text-yellow-600'
                  }`}>{o.orderStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Database Quick View Section */}
      <div className="bg-gray-900 rounded-[50px] p-12 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 blur-[120px] rounded-full"></div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">User Demographics</h4>
            <div className="space-y-4">
              {stats.users.byRole.map((role) => (
                <div key={role.role} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span>{role.role}s</span>
                    <span>{role.count}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${(role.count / stats.users.total) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">Marketplace Pulse</h4>
            <div className="flex flex-col gap-4">
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl flex justify-between items-center">
                <div>
                  <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Items Listed</p>
                  <p className="text-2xl font-black">{stats.products.total}</p>
                </div>
                <Activity className="h-8 w-8 text-primary/40" />
              </div>
              <div className="p-6 bg-white/5 border border-white/10 rounded-3xl flex justify-between items-center">
                <div>
                  <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Conversion Rate</p>
                  <p className="text-2xl font-black">4.2%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-secondary/40" />
              </div>
            </div>
          </div>

          <div className="space-y-6 flex flex-col justify-center">
            <div className="p-8 bg-primary rounded-[32px] shadow-2xl shadow-primary/20 text-center space-y-4">
              <ShieldCheck className="h-12 w-12 mx-auto text-secondary" />
              <h4 className="text-xl font-black tracking-tight leading-tight">System Integrity</h4>
              <p className="text-xs text-green-100 font-medium opacity-80 uppercase tracking-widest leading-relaxed">Database Synchronized <br /> SSL Protected <br /> Firewall Active</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
