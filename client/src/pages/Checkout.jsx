import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ShieldCheck, CreditCard, Truck, CheckCircle2, Leaf, ArrowRight, ArrowLeft } from 'lucide-react';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [formData, setFormData] = useState({
    shippingAddress: user?.address || '',
    paymentMethod: 'card',
    cardName: user?.name || '',
    cardNumber: '4242 4242 4242 4242',
    expiryDate: '12/26',
    cvv: '123'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        items: cart.items.map(item => ({
          product: item.product.id,
          quantity: item.quantity,
          price: item.price,
          seller: item.product.seller,
          size: item.size
        })),
        shippingAddress: formData.shippingAddress,
        paymentMethod: formData.paymentMethod,
        totalAmount: cartTotal
      };

      const response = await axios.post('/api/orders', orderData);
      if (response.status === 201) {
        setOrderSuccess(true);
        clearCart();
        setTimeout(() => {
          navigate('/dashboard');
        }, 3000);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl p-16 shadow-xl shadow-green-100 border border-green-50 flex flex-col items-center">
          <div className="p-6 bg-green-50 rounded-full mb-8">
            <CheckCircle2 className="h-20 w-20 text-green-600 animate-bounce" />
          </div>
          <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Order Confirmed!</h2>
          <p className="text-xl text-gray-500 mb-8 max-w-md">Thank you for choosing Virtual trial-room. Your sustainable fashion treasures are on their way!</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-8 py-4 bg-green-600 text-white rounded-2xl font-bold hover:bg-green-700 transition-all shadow-lg"
            >
              Track Your Order
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-8 py-4 bg-gray-50 text-gray-500 rounded-2xl font-bold hover:bg-gray-100 transition-all border border-gray-100"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Checkout Form */}
        <div className="flex-1 space-y-8">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/cart')} className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-green-600 hover:bg-green-50 transition-all border border-gray-100">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Checkout</h1>
          </div>

          <form onSubmit={handlePlaceOrder} className="space-y-8">
            {/* Delivery Address */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-xl">
                  <Truck className="h-5 w-5 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Delivery Information</h2>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Shipping Address</label>
                <textarea
                  name="shippingAddress"
                  required
                  value={formData.shippingAddress}
                  onChange={handleChange}
                  rows="3"
                  className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-green-500 focus:bg-white transition-all outline-none resize-none font-medium"
                  placeholder="Enter your full address..."
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-xl">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Payment Simulation</h2>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div 
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'card' ? 'border-blue-600 bg-blue-50/50 ring-4 ring-blue-50' : 'border-gray-100 hover:border-blue-200 bg-gray-50/50'}`}
                  onClick={() => setFormData({...formData, paymentMethod: 'card'})}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <CreditCard className={`h-5 w-5 ${formData.paymentMethod === 'card' ? 'text-blue-600' : 'text-gray-400'}`} />
                    <span className={`font-bold uppercase tracking-widest text-xs ${formData.paymentMethod === 'card' ? 'text-blue-600' : 'text-gray-400'}`}>Credit/Debit Card</span>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed font-medium">Mock card processing enabled.</p>
                </div>
                <div 
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'cod' ? 'border-green-600 bg-green-50/50 ring-4 ring-green-50' : 'border-gray-100 hover:border-green-200 bg-gray-50/50'}`}
                  onClick={() => setFormData({...formData, paymentMethod: 'cod'})}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Truck className={`h-5 w-5 ${formData.paymentMethod === 'cod' ? 'text-green-600' : 'text-gray-400'}`} />
                    <span className={`font-bold uppercase tracking-widest text-xs ${formData.paymentMethod === 'cod' ? 'text-green-600' : 'text-gray-400'}`}>Cash on Delivery</span>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed font-medium">Pay when your items arrive.</p>
                </div>
              </div>

              {formData.paymentMethod === 'card' && (
                <div className="space-y-4 pt-4 border-t border-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Card Holder Name</label>
                      <input
                        name="cardName"
                        type="text"
                        value={formData.cardName}
                        onChange={handleChange}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-green-500 focus:bg-white outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Card Number</label>
                      <input
                        name="cardNumber"
                        type="text"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-green-500 focus:bg-white outline-none font-medium"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Expiry Date</label>
                      <input
                        name="expiryDate"
                        type="text"
                        value={formData.expiryDate}
                        onChange={handleChange}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-green-500 focus:bg-white outline-none font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">CVV</label>
                      <input
                        name="cvv"
                        type="text"
                        value={formData.cvv}
                        onChange={handleChange}
                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-green-500 focus:bg-white outline-none font-medium"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Order Sidebar Summary */}
        <div className="w-full lg:w-[450px]">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm sticky top-24 space-y-8">
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Order Details</h2>
            
            <div className="max-h-60 overflow-y-auto pr-2 space-y-4">
              {cart.items.map((item) => (
                <div key={item.product?.id} className="flex gap-4 group">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 border border-gray-100">
                    <img src={item.product?.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h3 className="text-sm font-bold text-gray-900 truncate">{item.product?.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{item.quantity} x ${item.price}</p>
                  </div>
                  <p className="text-sm font-black text-gray-900 flex items-center">${item.price * item.quantity}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-gray-100">
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Subtotal</span>
                <span className="text-gray-900 font-bold">${cartTotal}</span>
              </div>
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Carbon Neutral Shipping</span>
                <span className="text-green-600 font-bold uppercase tracking-widest text-xs mt-1">Free</span>
              </div>
              <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
                <span className="text-xl font-bold text-gray-900">Total to Pay</span>
                <span className="text-3xl font-black text-gray-900 tracking-tighter">${cartTotal}</span>
              </div>
            </div>

            <div className="space-y-6">
              <button
                onClick={handlePlaceOrder}
                disabled={loading || cart.items.length === 0}
                className={`w-full flex items-center justify-center gap-3 py-5 bg-green-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-green-100 hover:bg-green-700 hover:scale-[1.02] transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Processing...' : (
                  <>
                    Confirm Order <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>

              {/* Trust Section */}
              <div className="flex flex-col gap-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-3 group">
                  <div className="p-2 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors">
                    <Leaf className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-tight">Every purchase supports sustainable fashion</p>
                </div>
                <div className="flex items-center gap-3 group">
                  <div className="p-2 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-tight">Verified Secure Simulation Environment</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
