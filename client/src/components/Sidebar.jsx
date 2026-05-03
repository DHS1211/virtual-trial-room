import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Heart, 
  Clock, 
  Package, 
  User, 
  Settings, 
  LogOut, 
  BarChart3, 
  Users, 
  Camera,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = {
    buyer: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/buyer-dashboard' },
      { name: 'Try-On Room', icon: Camera, path: '/virtual-trial' },
      { name: 'Browse Shop', icon: ShoppingBag, path: '/products' },
      { name: 'My Wishlist', icon: Heart, path: '/wishlist' },
      { name: 'My Orders', icon: Clock, path: '/orders' },
    ],
    seller: [
      { name: 'Seller Hub', icon: LayoutDashboard, path: '/seller-dashboard' },
      { name: 'Inventory', icon: Package, path: '/seller/products' },
      { name: 'Analytics', icon: BarChart3, path: '/seller/earnings' },
      { name: 'Add Product', icon: ShoppingBag, path: '/seller/add-product' },
    ],
    admin: [
        { name: 'Admin Hub', icon: LayoutDashboard, path: '/admin' },
        { name: 'Manage Users', icon: Users, path: '/admin/users' },
        { name: 'All Orders', icon: ShoppingBag, path: '/admin/orders' },
        { name: 'Platform Stats', icon: BarChart3, path: '/admin' },
      ],
    };

  const currentMenu = menuItems[user?.role] || menuItems.buyer;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 w-64 bg-[#0B1220] z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 border-r border-[#3B82F6]/20 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-[#3B82F6]/10 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl font-black text-[#3B82F6] tracking-tight">Virtual trial-room</span>
            </Link>
            <button onClick={toggleSidebar} className="lg:hidden p-1 text-[#9CA3AF] hover:text-[#3B82F6]">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-8">
            <div>
              <p className="px-4 text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">Main Menu</p>
              <nav className="space-y-1">
                {currentMenu.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${isActive ? 'bg-[#3B82F6]/20 text-[#3B82F6] shadow-sm border border-[#3B82F6]/30' : 'text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937]'}`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="px-4 text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">Account</p>
              <nav className="space-y-1">
                <Link to="/profile" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937] transition-all">
                  <User className="h-5 w-5" />
                  <span>Profile</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937] transition-all">
                    <Settings className="h-5 w-5" />
                    <span>Settings</span>
                  </Link>
                )}
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-rose-500 hover:bg-rose-500/10 transition-all"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;