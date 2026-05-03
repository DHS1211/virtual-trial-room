import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Bell, 
  Shield, 
  Lock, 
  Eye, 
  Globe, 
  CreditCard, 
  HelpCircle, 
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  Moon,
  Smartphone,
  Mail,
  CheckCircle,
  Info,
  ShoppingBag,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };
  const [activeTab, setActiveTab] = useState('account');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  // Account State
  const [accountForm, setAccountForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    businessName: user?.businessName || ''
  });

  // Fetch full user profile on mount to ensure we have phone/address
  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        try {
          const { data } = await axios.get('/api/auth/profile');
          const fullUser = { ...user, ...data };
          setUser(fullUser);
          localStorage.setItem('user', JSON.stringify(fullUser));
          setAccountForm({
            name: fullUser.name || '',
            email: fullUser.email || '',
            phone: fullUser.phone || '',
            address: fullUser.address || '',
            businessName: fullUser.businessName || ''
          });
        } catch (err) {
          console.error('Failed to fetch profile:', err);
        }
      }
    };
    fetchProfile();
  }, []);

  // Security State
  const [securityForm, setSecurityForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Notifications State
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    orders: true,
    marketing: false
  });

  // Privacy State
  const [privacy, setPrivacy] = useState({
    publicProfile: true,
    searchVisibility: true
  });

  const showStatus = (type, message) => {
    setStatus({ type, message });
    setTimeout(() => setStatus({ type: '', message: '' }), 3000);
  };

  const handleAccountUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.put('/api/auth/profile', accountForm);
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showStatus('success', 'Profile updated successfully!');
    } catch (err) {
      console.error('Account update error:', err);
      showStatus('error', err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSecurityUpdate = async (e) => {
    e.preventDefault();
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      return showStatus('error', 'New passwords do not match!');
    }
    
    setLoading(true);
    try {
      await axios.put('/api/auth/profile', {
        password: securityForm.newPassword
      });
      showStatus('success', 'Password updated successfully!');
      setSecurityForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      console.error('Security update error:', err);
      showStatus('error', err.response?.data?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    setPhotoLoading(true);
    try {
      const response = await axios.post('/api/auth/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const updatedUser = { ...user, profileImage: response.data.profileImage };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showStatus('success', 'Profile photo updated!');
    } catch (err) {
      console.error('Photo upload error:', err);
      showStatus('error', err.response?.data?.message || 'Failed to upload photo.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const handlePhotoDelete = async () => {
    if (!window.confirm('Are you sure you want to delete your profile photo?')) return;

    setPhotoLoading(true);
    try {
      await axios.delete('/api/auth/profile-image');
      const updatedUser = { ...user, profileImage: '' };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      showStatus('success', 'Profile photo deleted!');
    } catch (err) {
      console.error('Photo delete error:', err);
      showStatus('error', err.response?.data?.message || 'Failed to delete photo.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    showStatus('success', 'Preferences updated');
  };

  const togglePrivacy = (key) => {
    setPrivacy(prev => ({ ...prev, [key]: !prev[key] }));
    showStatus('success', 'Privacy settings updated');
  };

  const handleSecurityAction = (action) => {
    showStatus('info', `${action} functionality coming soon!`);
  };

  const tabs = [
    { id: 'account', name: 'Account', icon: User },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'privacy', name: 'Privacy', icon: Lock },
    { id: 'billing', name: 'Billing', icon: CreditCard }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Status Toast */}
      {status.message && (
        <div className={`fixed top-24 right-12 z-50 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right duration-300 ${
          status.type === 'success' ? 'bg-primary text-white' : 
          status.type === 'error' ? 'bg-red-500 text-white' : 
          'bg-blue-600 text-white'
        }`}>
          {status.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <Info className="h-5 w-5" />}
          <span className="text-xs font-black uppercase tracking-widest">{status.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Settings</h1>
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">
            Configure your Virtual trial-room experience
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all font-bold ${
                  activeTab === tab.id 
                  ? 'bg-primary text-white shadow-xl shadow-primary/20' 
                  : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  <span className="text-sm uppercase tracking-widest">{tab.name}</span>
                </div>
                {activeTab === tab.id && <ChevronRight className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <div key={activeTab} className="bg-white rounded-[40px] border border-gray-100 shadow-dashboard overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'account' && (
              <form onSubmit={handleAccountUpdate} className="p-10 space-y-10">
                <div className="space-y-6">
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Public Profile</h2>
                  <div className="flex items-center gap-8 p-8 bg-gray-50 rounded-[32px] border border-gray-100">
                    <div className="h-20 w-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary relative overflow-hidden">
                      {photoLoading && (
                        <div className="absolute inset-0 z-10 bg-black/20 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
                        </div>
                      )}
                      {user?.profileImage ? (
                        <img src={user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5000/${user.profileImage}`} className="h-full w-full object-cover rounded-2xl" alt="" />
                      ) : (
                        <User className="h-10 w-10" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Profile Photo</p>
                      <p className="text-xs text-gray-400 font-bold mt-1">PNG, JPG up to 10MB</p>
                    </div>
                    <div className="flex gap-3">
                      <label className="px-6 py-3 bg-white border border-gray-100 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-soft hover:bg-gray-100 transition-all cursor-pointer">
                        {user?.profileImage ? 'Change' : 'Upload'}
                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                      </label>
                      {user?.profileImage && (
                        <button 
                          type="button"
                          onClick={handlePhotoDelete}
                          className="px-6 py-3 bg-red-50 text-red-500 border border-red-100 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-soft hover:bg-red-100 transition-all"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Full Name</label>
                    <input 
                      type="text" 
                      value={accountForm.name}
                      onChange={(e) => setAccountForm({...accountForm, name: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Email Address</label>
                    <input 
                      type="email" 
                      value={accountForm.email}
                      onChange={(e) => setAccountForm({...accountForm, email: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Phone Number</label>
                    <input 
                      type="text" 
                      value={accountForm.phone}
                      onChange={(e) => setAccountForm({...accountForm, phone: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                    />
                  </div>
                  {user?.role === 'dealer' && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Business Name</label>
                      <input 
                        type="text" 
                        value={accountForm.businessName}
                        onChange={(e) => setAccountForm({...accountForm, businessName: e.target.value})}
                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                      />
                    </div>
                  )}
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Default Address</label>
                    <textarea 
                      rows="3"
                      placeholder="Enter your shipping address..."
                      value={accountForm.address}
                      onChange={(e) => setAccountForm({...accountForm, address: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all resize-none"
                    ></textarea>
                  </div>
                </div>

                <div className="pt-10 border-t border-gray-50 flex justify-between items-center">
                  <button 
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-100 transition-all"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    className={`px-10 py-5 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all ${loading ? 'opacity-50' : ''}`}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'notifications' && (
              <div className="p-10 space-y-10">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Notification Settings</h2>
                
                <div className="space-y-4">
                  {[
                    { id: 'email', name: 'Email Notifications', desc: 'Receive updates about your orders and account via email.', icon: Mail },
                    { id: 'push', name: 'Push Notifications', desc: 'Get real-time alerts on your browser or mobile device.', icon: Smartphone },
                    { id: 'orders', name: 'Order Updates', desc: 'Notifications when your items are shipped or delivered.', icon: ShoppingBag },
                    { id: 'marketing', name: 'Marketing & Offers', desc: 'Stay updated with new trends and exclusive eco-deals.', icon: Zap }
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-8 bg-gray-50 rounded-[32px] border border-gray-100 hover:bg-white hover:shadow-soft transition-all group">
                      <div className="flex items-center gap-6">
                        <div className="p-4 bg-white rounded-2xl shadow-sm text-gray-400 group-hover:text-primary transition-colors">
                          <item.icon className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 uppercase tracking-widest">{item.name}</p>
                          <p className="text-xs text-gray-400 font-bold mt-1">{item.desc}</p>
                        </div>
                      </div>
                      <button onClick={() => toggleNotification(item.id)} className="transition-transform active:scale-90">
                        {notifications[item.id] ? (
                          <ToggleRight className="h-10 w-10 text-primary" />
                        ) : (
                          <ToggleLeft className="h-10 w-10 text-gray-300" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="p-10 space-y-10">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Security Center</h2>
                
                <div className="space-y-6">
                  <div className="p-8 bg-eco-50 rounded-[32px] border border-eco-100 flex items-center gap-6">
                    <ShieldCheck className="h-10 w-10 text-primary" />
                    <div>
                      <p className="text-sm font-black text-primary uppercase tracking-widest">Two-Factor Authentication</p>
                      <p className="text-xs text-green-700 font-bold mt-1">Recommended for better account protection</p>
                    </div>
                    <button 
                      onClick={() => handleSecurityAction('Enable 2FA')}
                      className="ml-auto px-6 py-3 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                    >
                      Enable
                    </button>
                  </div>

                  <form onSubmit={handleSecurityUpdate} className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 space-y-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 bg-white rounded-xl shadow-sm">
                        <Lock className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="text-lg font-black text-gray-900 tracking-tight">Update Password</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">New Password</label>
                        <input 
                          type="password" 
                          required
                          value={securityForm.newPassword}
                          onChange={(e) => setSecurityForm({...securityForm, newPassword: e.target.value})}
                          className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Confirm New Password</label>
                        <input 
                          type="password" 
                          required
                          value={securityForm.confirmPassword}
                          onChange={(e) => setSecurityForm({...securityForm, confirmPassword: e.target.value})}
                          className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <button 
                        type="submit"
                        disabled={loading}
                        className={`px-8 py-4 bg-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all ${loading ? 'opacity-50' : ''}`}
                      >
                        {loading ? 'Updating...' : 'Update Password'}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-8 bg-gray-50 rounded-[32px] border border-gray-100 hover:bg-white hover:shadow-soft transition-all group">
                      <div className="flex items-center gap-6">
                        <div className="p-4 bg-white rounded-2xl shadow-sm text-gray-400 group-hover:text-red-500 transition-colors">
                          <Smartphone className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Active Sessions</p>
                          <p className="text-xs text-gray-400 font-bold mt-1">Logged in on 2 devices</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleSecurityAction('Logout All Devices')}
                        className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline"
                      >
                        Logout All
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="p-10 space-y-10">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Privacy Control</h2>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-8 bg-gray-50 rounded-[32px] border border-gray-100 hover:bg-white hover:shadow-soft transition-all group">
                    <div className="flex items-center gap-6">
                      <div className="p-4 bg-white rounded-2xl shadow-sm text-gray-400 group-hover:text-primary transition-colors">
                        <Globe className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Public Profile</p>
                        <p className="text-xs text-gray-400 font-bold mt-1">Allow others to see your sustainable impact & collection</p>
                      </div>
                    </div>
                    <button onClick={() => togglePrivacy('publicProfile')} className="transition-transform active:scale-90">
                      {privacy.publicProfile ? (
                        <ToggleRight className="h-10 w-10 text-primary" />
                      ) : (
                        <ToggleLeft className="h-10 w-10 text-gray-300" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-8 bg-gray-50 rounded-[32px] border border-gray-100 hover:bg-white hover:shadow-soft transition-all group">
                    <div className="flex items-center gap-6">
                      <div className="p-4 bg-white rounded-2xl shadow-sm text-gray-400 group-hover:text-primary transition-colors">
                        <Eye className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-900 uppercase tracking-widest">Visibility in Search</p>
                        <p className="text-xs text-gray-400 font-bold mt-1">Make your profile discoverable to other fashion lovers</p>
                      </div>
                    </div>
                    <button onClick={() => togglePrivacy('searchVisibility')} className="transition-transform active:scale-90">
                      {privacy.searchVisibility ? (
                        <ToggleRight className="h-10 w-10 text-primary" />
                      ) : (
                        <ToggleLeft className="h-10 w-10 text-gray-300" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'billing' && (
              <div className="p-10 space-y-10">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Billing & Payments</h2>
                
                <div className="bg-gray-900 rounded-[32px] p-10 text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-all"></div>
                  <div className="relative z-10 space-y-12">
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md border border-white/20">
                        <CreditCard className="h-8 w-8 text-white" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">ReWear Card</span>
                    </div>
                    <div>
                      <p className="text-2xl font-black tracking-[0.2em]">•••• •••• •••• 4242</p>
                      <div className="flex justify-between items-end mt-8">
                        <div>
                          <p className="text-[8px] font-black uppercase tracking-widest opacity-40 mb-1">Card Holder</p>
                          <p className="text-sm font-bold uppercase tracking-widest">{user?.name}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-black uppercase tracking-widest opacity-40 mb-1">Expires</p>
                          <p className="text-sm font-bold tracking-widest">12/28</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-6">
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest">Recent Transactions</h3>
                  <div className="space-y-2">
                    {[
                      { date: 'Apr 02, 2026', desc: 'Order #RW9421', amount: '-$124.00' },
                      { date: 'Mar 28, 2026', desc: 'Seller Payout', amount: '+$85.50' }
                    ].map((tx, i) => (
                      <div key={i} className="flex justify-between items-center p-6 bg-gray-50 rounded-2xl border border-gray-100">
                        <div>
                          <p className="text-xs font-black text-gray-900 uppercase tracking-widest">{tx.desc}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{tx.date}</p>
                        </div>
                        <span className={`text-sm font-black ${tx.amount.startsWith('+') ? 'text-primary' : 'text-gray-900'}`}>{tx.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Zap = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

export default Settings;
