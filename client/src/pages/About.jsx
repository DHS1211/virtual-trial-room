import React from 'react';
import { Leaf, Recycle, Heart, Users, ShieldCheck, Globe, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest mb-8 shadow-sm">
            <Leaf className="h-4 w-4" /> Our Mission
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-8">
            Revolutionizing Fashion, <span className="text-blue-600">One Garment at a Time.</span>
          </h1>
          <p className="text-xl text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
            Virtual trial-room is more than just a marketplace. We're a movement dedicated to reducing textile waste and promoting a circular fashion economy that benefits both people and the planet.
          </p>
        </div>

        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">
          <div className="relative">
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-[3rem] -z-10"></div>
            <img 
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80" 
              alt="Sustainable fashion" 
              className="rounded-[2.5rem] shadow-2xl w-full object-cover h-[500px] border border-white dark:border-slate-800"
            />
          </div>
          <div className="space-y-10">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">The Problem We're Solving</h2>
            <p className="text-lg text-gray-500 dark:text-gray-400 leading-relaxed">
              Every year, millions of tons of clothing end up in landfills. Fast fashion has created a "take-make-waste" culture that is unsustainable. Virtual trial-room was founded to change this by making it easy for anyone to participate in the resale revolution.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600">
                  <Recycle className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Circular Economy</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Extending garment life by 9 months reduces waste footprints by up to 30%.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600">
                  <Globe className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Global Impact</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Our goal is to prevent 100+ tons of textile waste by 2026.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="bg-gray-50 dark:bg-slate-800/50 rounded-[3rem] p-12 sm:p-20 border border-gray-100 dark:border-slate-700 relative overflow-hidden">
          <div className="relative z-10 text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">Our Core Values</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto font-medium">The principles that guide every decision we make at Virtual trial-room.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Trust & Integrity</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">We verify sellers and moderate listings to ensure a safe, honest marketplace.</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Community First</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">We empower individuals and small businesses to thrive through sustainable fashion.</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 text-center">
              <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <Heart className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Radical Inclusion</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">Fashion is for everyone. We support all sizes, styles, and backgrounds.</p>
            </div>
          </div>
        </div>

        {/* Join Section */}
        <div className="mt-32 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-8 tracking-tight">Ready to join the movement?</h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-12 max-w-2xl mx-auto font-medium">Whether you're looking for your next vintage find or want to clear out your closet, there's a place for you here.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/register" className="px-10 py-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transform hover:scale-105 transition-all">
              Create Free Account
            </Link>
            <Link to="/products" className="px-10 py-4 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-xl font-bold border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all">
              Browse Collection
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;