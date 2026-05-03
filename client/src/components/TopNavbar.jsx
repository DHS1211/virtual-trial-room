import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Search, Bell, ShoppingCart, User, Menu, X, Clock, Package, DollarSign, Info, Sun, Moon } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const TopNavbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const { cartItemsCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllRead = async () => {
    try {
      await axios.put('/api/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const deleteNotification = async (e, id) => {
    e.stopPropagation();
    try {
      await axios.delete(`/api/notifications/${id}`);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order': return <Package className="h-4 w-4" />;
      case 'payout': return <DollarSign className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Home';
    if (path === '/products') return 'Shop';
    if (path === '/cart') return 'Bag';
    if (path === '/profile') return 'Profile';
    if (path.includes('/dashboard')) return 'Dashboard';
    if (path.includes('/seller')) return 'Seller Hub';
    return 'Virtual trial-room';
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#3B82F6]/20 bg-[#0B1220]/80 backdrop-blur-md px-6 shadow-sm transition-all duration-200">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 text-[#9CA3AF] hover:text-[#3B82F6] lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="text-lg font-black text-[#F9FAFB] tracking-tight uppercase lg:block hidden">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex flex-1 items-center justify-center px-8 lg:max-w-xl">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search for items..."
            className="w-full pl-10 pr-4 py-2 bg-[#1F2937] border border-[#3B82F6]/20 rounded-xl text-sm text-[#F9FAFB] placeholder-[#9CA3AF] focus:ring-2 focus:ring-[#3B82F6]/50 outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-[#9CA3AF] hover:text-[#3B82F6] transition-colors group"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#3B82F6] border-2 border-[#0B1220] group-hover:scale-125 transition-transform" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-4 w-80 bg-[#111827] border border-[#3B82F6]/20 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-black text-sm text-[#F9FAFB]">Notifications</h3>
                <button 
                  onClick={() => setNotifications([])}
                  className="text-[10px] font-bold text-[#3B82F6] hover:underline"
                >
                  Clear all
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-4 border-b border-white/5 hover:bg-[#1F2937] transition-colors cursor-pointer">
                      <p className="text-xs font-bold text-[#F9FAFB]">{notif.message}</p>
                      <p className="text-[10px] text-[#9CA3AF] mt-1">{notif.time}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <p className="text-xs text-[#9CA3AF] font-bold">No new notifications</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <Link 
          to="/cart"
          className="relative p-2 text-[#9CA3AF] hover:text-[#3B82F6] transition-colors group"
        >
          <ShoppingCart className="h-5 w-5" />
          {cartItemsCount > 0 && (
            <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#3B82F6] text-[10px] font-black text-white border-2 border-[#0B1220] group-hover:scale-125 transition-transform">
              {cartItemsCount}
            </span>
          )}
        </Link>

        <Link 
          to="/profile"
          className="flex items-center gap-3 pl-4 border-l border-white/10 group"
        >
          <div className="text-right hidden sm:block">
            <p className="text-xs font-black text-[#F9FAFB] group-hover:text-[#3B82F6] transition-colors leading-none">
              {user?.name || 'Guest User'}
            </p>
            <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest mt-1">
              {user?.role || 'Buyer'}
            </p>
          </div>
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-blue-700 p-0.5 shadow-md group-hover:scale-105 transition-all">
            <div className="h-full w-full rounded-[10px] bg-[#111827] flex items-center justify-center overflow-hidden">
              {user?.profileImage ? (
                <img src={`/${user.profileImage}`} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-5 w-5 text-[#3B82F6]" />
              )}
            </div>
          </div>
        </Link>
      </div>
    </header>
  );
};

export default TopNavbar;