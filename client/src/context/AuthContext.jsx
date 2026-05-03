import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUserString = localStorage.getItem('user');
      if (storedUserString) {
        const storedUser = JSON.parse(storedUserString);
        if (storedUser && storedUser.token) {
          setUser(storedUser);
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedUser.token}`;
        }
      }
    } catch (error) {
      console.error('AuthContext: Error parsing user from localStorage:', error);
      localStorage.removeItem('user');
    }
    setLoading(false);
  }, []);

  const setAuthData = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    if (userData?.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${userData.token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      setAuthData(response.data);
      return { success: true, user: response.data };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      setAuthData(response.data);
      return { success: true, user: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Registration failed' 
      };
    }
  };

  const logout = () => {
    setAuthData(null);
  };

  const value = {
    user,
    setUser: setAuthData, // Allow direct setting
    loading,
    login,
    register,
    logout,
    isSeller: user?.role === 'seller',
    isBuyer: user?.role === 'buyer',
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
