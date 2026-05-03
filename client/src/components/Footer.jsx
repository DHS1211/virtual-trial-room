import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Instagram, Twitter, Facebook } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-green-600" />
              <span className="text-xl font-bold text-gray-900 uppercase">Virtual trial-room</span>
            </Link>
            <p className="mt-4 text-gray-500 text-sm">
              Promoting sustainable fashion and reducing textile waste through a community-driven resale marketplace.
            </p>
            <div className="mt-6 flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-green-600"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-gray-400 hover:text-green-600"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-gray-400 hover:text-green-600"><Facebook className="h-5 w-5" /></a>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Shop</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="/products?type=new" className="text-base text-gray-500 hover:text-gray-900">New Arrivals</Link></li>
              <li><Link to="/products?type=used" className="text-base text-gray-500 hover:text-gray-900">Pre-owned</Link></li>
              <li><Link to="/products?category=women" className="text-base text-gray-500 hover:text-gray-900">Women's Collection</Link></li>
              <li><Link to="/products?category=men" className="text-base text-gray-500 hover:text-gray-900">Men's Collection</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Company</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="/about" className="text-base text-gray-500 hover:text-gray-900">About Us</Link></li>
              <li><Link to="/sustainability" className="text-base text-gray-500 hover:text-gray-900">Eco Impact</Link></li>
              <li><Link to="/contact" className="text-base text-gray-500 hover:text-gray-900">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Support</h3>
            <ul className="mt-4 space-y-4">
              <li><Link to="/faq" className="text-base text-gray-500 hover:text-gray-900">FAQ</Link></li>
              <li><Link to="/shipping" className="text-base text-gray-500 hover:text-gray-900">Shipping Info</Link></li>
              <li><Link to="/returns" className="text-base text-gray-500 hover:text-gray-900">Returns</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-base text-gray-400 text-center">
            &copy; {new Date().getFullYear()} Virtual trial-room Marketplace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
