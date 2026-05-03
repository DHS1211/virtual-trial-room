import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await axios.get('/api/cart');
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart({ items: [] });
    }
  }, [user]);

  const addToCart = async (productId, quantity = 1, size = null) => {
    if (!user) return { success: false, message: 'Please login to add items to cart' };
    try {
      console.log('Adding to cart:', { productId, quantity, size });
      const response = await axios.post('/api/cart/add', { productId, quantity, size });
      setCart(response.data);
      return { success: true };
    } catch (error) {
      console.error('Add to cart error:', error.response || error);
      return { success: false, message: error.response?.data?.message || 'Failed to add item' };
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const response = await axios.delete(`/api/cart/${productId}`);
      setCart(response.data);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to remove item' };
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete('/api/cart');
      setCart({ items: [] });
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Failed to clear cart' };
    }
  };

  const cartTotal = (cart?.items || []).reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartItemsCount = (cart?.items || []).reduce((count, item) => count + item.quantity, 0);

  const updateCartQuantity = async (productId, quantity) => {
    try {
      const response = await axios.put(`/api/cart/update`, { productId, quantity });
      setCart(response.data);
      return { success: true };
    } catch (error) {
      console.error('Update cart quantity error:', error.response || error);
      return { success: false, message: error.response?.data?.message || 'Failed to update quantity' };
    }
  };

  const value = {
    cart,
    loading,
    addToCart,
    removeFromCart,
    clearCart,
    cartTotal,
    cartItemsCount,
    updateCartQuantity,
    fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
