import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 bg-white dark:bg-slate-900 min-h-screen">
        <div className="bg-gray-50 dark:bg-slate-800/50 rounded-[3rem] p-16 shadow-xl border border-gray-100 dark:border-slate-700 flex flex-col items-center text-center space-y-8 animate-in zoom-in duration-500">
          <div className="p-8 bg-blue-100 dark:bg-blue-900/30 rounded-full">
            <CheckCircle2 className="h-20 w-20 text-blue-600 animate-bounce" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Message Received!</h2>
            <p className="text-xl text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium">
              Thank you for reaching out. Our team will get back to you within 24 hours.
            </p>
          </div>
          <button 
            onClick={() => setSubmitted(false)}
            className="px-10 py-5 bg-blue-600 text-white rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-blue-600/20 hover:bg-blue-700 transform hover:scale-105 transition-all"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-24">
        {/* Hero Section */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
            Let's Start a <br />
            <span className="text-blue-600">Conversation.</span>
          </h1>
          <p className="text-xl text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
            Have questions about sustainable fashion or need help with your order? Our team is here to help you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Info Cards */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm group hover:shadow-md transition-all">
              <div className="flex items-center gap-6">
                <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 group-hover:scale-110 transition-transform">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Email Us</p>
                  <p className="text-base font-bold text-gray-900 dark:text-white">support@virtualtrialroom.com</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm group hover:shadow-md transition-all">
              <div className="flex items-center gap-6">
                <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 group-hover:scale-110 transition-transform">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Call Us</p>
                  <p className="text-base font-bold text-gray-900 dark:text-white">+91 96233 61894</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-gray-100 dark:border-slate-700 shadow-sm group hover:shadow-md transition-all">
              <div className="flex items-center gap-6">
                <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 group-hover:scale-110 transition-transform">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Visit Us</p>
                  <p className="text-base font-bold text-gray-900 dark:text-white">Pune, Maharashtra, India</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-600 p-10 rounded-[2.5rem] text-white shadow-2xl shadow-blue-600/30 space-y-6 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <Clock className="h-10 w-10 text-white/80" />
              <h4 className="text-2xl font-bold tracking-tight">Operating Hours</h4>
              <div className="space-y-3 opacity-90 text-sm font-medium">
                <p className="flex justify-between"><span>Mon - Fri:</span> <span>9 AM - 6 PM</span></p>
                <p className="flex justify-between"><span>Saturday:</span> <span>10 AM - 4 PM</span></p>
                <p className="flex justify-between"><span>Sunday:</span> <span className="font-bold">Closed</span></p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 p-8 sm:p-12 rounded-[2.5rem] border border-gray-100 dark:border-slate-700 shadow-xl">
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest ml-1">Email Address</label>
                    <input 
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest ml-1">Subject</label>
                  <input 
                    type="text"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help you?"
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest ml-1">Message</label>
                  <textarea 
                    name="message"
                    required
                    rows="6"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us more about your inquiry..."
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none text-gray-900 dark:text-white"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 py-5 bg-blue-600 text-white rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg shadow-blue-600/20 hover:bg-blue-700 transform hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
                >
                  {loading ? 'Sending...' : (
                    <>
                      Send Message <Send className="h-5 w-5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* FAQ Link Section */}
        <div className="bg-gray-50 dark:bg-slate-800/50 rounded-[3rem] p-12 flex flex-col md:flex-row items-center justify-between gap-8 border border-gray-100 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Check our FAQ</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Quick answers to common questions about shipping and returns.</p>
            </div>
          </div>
          <button className="px-10 py-5 bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-gray-200 dark:border-slate-700 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-gray-100 dark:hover:bg-slate-700 transition-all shadow-sm">
            View FAQ
          </button>
        </div>
      </div>
    </div>
  );
};

export default Contact;