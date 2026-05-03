import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { ShoppingCart, User, LogOut, Menu, X, ShieldCheck, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItemsCount } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return null;
    switch (user.role) {
      case 'seller': return '/seller';
      case 'admin': return '/admin';
      default: return '/dashboard';
    }
  };

  const navLinks = [
    { name: 'Marketplace', path: '/products' },
    { name: 'How it Works', path: '/about' },
    { name: 'Sustainability', path: '/sustainability' },
    { name: 'Support', path: '/contact' },
  ];

  return (
    <nav className="bg-[#0B1220]/90 backdrop-blur-md border-b border-[#3B82F6]/20 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#3B82F6]">Virtual trial-room</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className={`text-sm font-bold transition-colors hover:text-[#3B82F6] ${location.pathname === '/' ? 'text-[#3B82F6]' : 'text-[#9CA3AF]'}`}>
                Home
              </Link>
              <Link to="/products" className={`text-sm font-bold transition-colors hover:text-[#3B82F6] ${location.pathname === '/products' ? 'text-[#3B82F6]' : 'text-[#9CA3AF]'}`}>
                Products
              </Link>
              <Link to="/virtual-trial" className={`text-sm font-bold transition-colors hover:text-[#3B82F6] ${location.pathname === '/virtual-trial' ? 'text-[#3B82F6]' : 'text-[#9CA3AF]'}`}>
                Try-On
              </Link>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative p-2 text-[#9CA3AF] hover:text-[#3B82F6] transition-colors">
              <ShoppingCart className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-[#3B82F6] text-[10px] font-bold text-white border-2 border-[#0B1220]">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            <div className="hidden md:flex items-center gap-4 ml-2">
              {user ? (
                <div className="flex items-center gap-4">
                  <Link to={getDashboardLink()} className="text-sm font-bold text-[#9CA3AF] hover:text-[#3B82F6]">
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-sm font-bold text-rose-500 hover:text-rose-600"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-bold text-[#9CA3AF] hover:text-[#3B82F6]">
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2 bg-[#3B82F6] text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-[#3B82F6]/20"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg text-[#9CA3AF] md:hidden hover:bg-[#1F2937]"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-[#0B1220] border-b border-[#3B82F6]/20 animate-in slide-in-from-top duration-200">
          <div className="px-4 pt-2 pb-6 space-y-2">
            <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-bold text-[#9CA3AF] hover:bg-[#1F2937] hover:text-[#F9FAFB]">Home</Link>
            <Link to="/products" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-bold text-[#9CA3AF] hover:bg-[#1F2937] hover:text-[#F9FAFB]">Products</Link>
            <Link to="/virtual-trial" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-bold text-[#9CA3AF] hover:bg-[#1F2937] hover:text-[#F9FAFB]">Try-On</Link>
            
            <div className="pt-4 border-t border-white/5">
              {user ? (
                <>
                  <Link to={getDashboardLink()} onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 text-base font-bold text-[#9CA3AF]">Dashboard</Link>
                  <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="w-full text-left px-3 py-2 text-base font-bold text-rose-500">Sign Out</button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 text-center text-sm font-bold text-[#9CA3AF] border border-[#3B82F6]/20 rounded-xl hover:bg-[#1F2937]">Login</Link>
                  <Link to="/register" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 text-center text-sm font-bold bg-[#3B82F6] text-white rounded-xl shadow-lg">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
