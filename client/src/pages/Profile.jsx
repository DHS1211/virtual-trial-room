import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Briefcase, 
  Calendar, 
  Edit3, 
  Camera,
  CheckCircle,
  AlertCircle,
  X,
  Save
} from 'lucide-react';

const Profile = () => {
  const { user: authUser, setUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    businessName: ''
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get('/api/auth/profile');
        setProfileData(response.data);
        setEditForm({
          name: response.data.name || '',
          email: response.data.email || '',
          phone: response.data.phone || '',
          address: response.data.address || '',
          businessName: response.data.businessName || ''
        });
      } catch (err) {
        console.error('Error fetching profile:', err);
        // Fallback to authUser data if API fails
        setProfileData(authUser);
        if (authUser) {
          setEditForm({
            name: authUser.name || '',
            email: authUser.email || '',
            phone: authUser.phone || '',
            address: authUser.address || '',
            businessName: authUser.businessName || ''
          });
        }
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      fetchProfile();
    }
  }, [authUser]);

  const showStatus = (type, message) => {
    setStatus({ type, message });
    setTimeout(() => setStatus({ type: '', message: '' }), 3000);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    try {
      const response = await axios.put('/api/auth/profile', editForm);
      setProfileData(response.data);
      // Update AuthContext and LocalStorage
      const updatedUser = { ...authUser, ...response.data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setIsEditing(false);
      showStatus('success', 'Profile updated successfully!');
    } catch (err) {
      console.error('Update profile error:', err);
      showStatus('error', err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    setPhotoLoading(true);
    try {
      const response = await axios.post('/api/auth/profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const updatedUser = { ...authUser, profileImage: response.data.profileImage };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setProfileData(prev => ({ ...prev, profileImage: response.data.profileImage }));
      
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
      
      const updatedUser = { ...authUser, profileImage: '' };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setProfileData(prev => ({ ...prev, profileImage: '' }));
      
      showStatus('success', 'Profile photo deleted!');
    } catch (err) {
      console.error('Photo delete error:', err);
      showStatus('error', err.response?.data?.message || 'Failed to delete photo.');
    } finally {
      setPhotoLoading(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  const userData = profileData || authUser;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20" style={{ color: 'var(--text-color)' }}>
      {/* Status Toast */}
      {status.message && (
        <div className={`fixed top-24 right-12 z-50 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right duration-300 ${
          status.type === 'success' ? 'bg-primary text-white' : 'bg-red-500 text-white'
        }`}>
          {status.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <span className="text-xs font-black uppercase tracking-widest">{status.message}</span>
        </div>
      )}

      {/* Header / Cover Section */}
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-primary to-green-800 rounded-[40px] shadow-lg"></div>
        <div className="absolute -bottom-16 left-12 flex items-end gap-6">
          <div className="relative group">
            <div className="h-32 w-32 rounded-3xl p-1 shadow-2xl border overflow-hidden relative" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
              {photoLoading && (
                <div className="absolute inset-0 z-20 bg-black/20 flex items-center justify-center rounded-[22px]">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                </div>
              )}
              {userData?.profileImage ? (
                <img 
                  src={userData.profileImage.startsWith('http') ? userData.profileImage : `/${userData.profileImage}`} 
                  alt={userData.name} 
                  className="h-full w-full object-cover rounded-2xl"
                />
              ) : (
                <div className="h-full w-full bg-gray-50 dark:bg-slate-800 flex items-center justify-center text-primary rounded-[22px]">
                  <User className="h-12 w-12" />
                </div>
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 flex gap-2">
              <label className="p-2 bg-primary text-white rounded-xl shadow-lg cursor-pointer hover:scale-110 transition-all opacity-0 group-hover:opacity-100">
                <Camera className="h-4 w-4" />
                <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
              </label>
              {userData?.profileImage && (
                <button 
                  onClick={handlePhotoDelete}
                  className="p-2 bg-red-500 text-white rounded-xl shadow-lg hover:scale-110 transition-all opacity-0 group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <div className="mb-4">
            <h1 className="text-3xl font-black tracking-tight" style={{ color: 'var(--text-color)' }}>{userData?.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                userData?.role === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' : 
                userData?.role === 'dealer' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 
                'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
              }`}>
                {userData?.role || 'Buyer'}
              </span>
              {userData?.isVerified && (
                <span className="flex items-center gap-1 text-[10px] font-black text-primary uppercase tracking-widest">
                  <CheckCircle className="h-3 w-3" /> Verified
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 right-8">
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="flex items-center gap-2 px-6 py-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-white/20 dark:border-slate-700 text-gray-900 dark:text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-white dark:hover:bg-slate-700 transition-all"
          >
            {isEditing ? <><X className="h-4 w-4" /> Cancel</> : <><Edit3 className="h-4 w-4" /> Edit Profile</>}
          </button>
        </div>
      </div>

      <div className="pt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Quick Info */}
        <div className="space-y-6">
          <div className="p-8 rounded-[32px] border shadow-soft space-y-6" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <h3 className="text-lg font-black tracking-tight" style={{ color: 'var(--text-color)' }}>Account Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Status</span>
                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                  userData?.accountStatus === 'verified' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
                }`}>
                  {userData?.accountStatus || 'Pending'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Member Since</span>
                <span className="text-xs font-bold" style={{ color: 'var(--text-color)' }}>April 2026</span>
              </div>
            </div>
          </div>

          <div className="bg-primary p-8 rounded-[32px] text-white shadow-2xl shadow-primary/20 space-y-4">
            <ShieldCheck className="h-8 w-8 text-secondary" />
            <h3 className="text-xl font-black tracking-tight">Eco Impact</h3>
            <p className="text-sm text-green-100 font-medium">You've helped prevent <span className="text-white font-black underline underline-offset-4 decoration-secondary">12.4kg</span> of textile waste!</p>
          </div>
        </div>

        {/* Right Column: Detailed Info */}
        <div className="md:col-span-2 space-y-8">
          <div className="p-10 rounded-[40px] border shadow-dashboard space-y-10" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--text-color)' }}>Personal Details</h2>
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Full Name</label>
                  <input 
                    type="text" 
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                    style={{ color: 'var(--text-color)' }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Email Address</label>
                  <input 
                    type="email" 
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                    style={{ color: 'var(--text-color)' }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Phone Number</label>
                  <input 
                    type="text" 
                    value={editForm.phone}
                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                    style={{ color: 'var(--text-color)' }}
                  />
                </div>
                {userData?.role === 'dealer' && (
                  <div className="space-y-2">
                    <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Business Name</label>
                    <input 
                      type="text" 
                      value={editForm.businessName}
                      onChange={(e) => setEditForm({...editForm, businessName: e.target.value})}
                      className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                      style={{ color: 'var(--text-color)' }}
                    />
                  </div>
                )}
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Default Address</label>
                  <textarea 
                    rows="3"
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                    className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-primary outline-none transition-all resize-none"
                    style={{ color: 'var(--text-color)' }}
                  ></textarea>
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button 
                    type="submit"
                    disabled={updateLoading}
                    className={`flex items-center gap-2 px-10 py-5 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-all ${updateLoading ? 'opacity-50' : ''}`}
                  >
                    <Save className="h-4 w-4" /> {updateLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest">
                    <Mail className="h-3 w-3" /> Email Address
                  </div>
                  <p className="text-lg font-bold" style={{ color: 'var(--text-color)' }}>{userData?.email}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest">
                    <Phone className="h-3 w-3" /> Phone Number
                  </div>
                  <p className="text-lg font-bold" style={{ color: 'var(--text-color)' }}>{userData?.phone || 'Not provided'}</p>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest">
                    <MapPin className="h-3 w-3" /> Default Address
                  </div>
                  <p className="text-lg font-bold leading-relaxed" style={{ color: 'var(--text-color)' }}>
                    {userData?.address || 'No address saved'}
                  </p>
                </div>

                {userData?.role === 'dealer' && (
                  <div className="sm:col-span-2 space-y-2 pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-black uppercase tracking-widest">
                      <Briefcase className="h-3 w-3" /> Business Name
                    </div>
                    <p className="text-xl font-black text-primary">{userData?.businessName}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-10 rounded-[40px] border shadow-dashboard" style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)' }}>
            <h2 className="text-2xl font-black tracking-tight mb-8" style={{ color: 'var(--text-color)' }}>Security</h2>
            <div className="flex items-center justify-between p-6 bg-gray-50 dark:bg-slate-800 rounded-[24px] border border-gray-100 dark:border-slate-700">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-black uppercase tracking-widest" style={{ color: 'var(--text-color)' }}>Password</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Manage your account security</p>
                </div>
              </div>
              {userData?.role === 'admin' && (
                <button 
                  onClick={() => {
                    const settingsTab = document.querySelector('[data-tab="security"]');
                    if (settingsTab) settingsTab.click();
                    window.location.href = '/settings';
                  }}
                  className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline"
                >
                  Update
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
