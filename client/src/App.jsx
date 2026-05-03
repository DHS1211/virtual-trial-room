import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Users, ShoppingBag, RefreshCw } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Optimized Page Loading with React.lazy
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const BrowseProducts = lazy(() => import('./pages/BrowseProducts'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const VirtualTrialPage = lazy(() => import('./pages/VirtualTrialPage'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));

// Dashboards
const BuyerDashboard = lazy(() => import('./pages/dashboards/BuyerDashboard'));
const SellerDashboard = lazy(() => import('./pages/dashboards/SellerDashboard'));
const DealerDashboard = lazy(() => import('./pages/dashboards/DealerDashboard'));
const AdminDashboard = lazy(() => import('./pages/dashboards/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/dashboards/AdminUsers'));
const AdminOrders = lazy(() => import('./pages/dashboards/AdminOrders'));
const AddProduct = lazy(() => import('./pages/dashboards/AddProduct'));
const MyListings = lazy(() => import('./pages/dashboards/MyListings'));
const Earnings = lazy(() => import('./pages/dashboards/Earnings'));
const SalesAnalytics = lazy(() => import('./pages/dashboards/SalesAnalytics'));

const LoadingFallback = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-slate-950">
    <RefreshCw className="h-12 w-12 text-blue-600 animate-spin mb-4" />
    <p className="text-sm font-black text-blue-600 uppercase tracking-[0.3em]">Optimizing Experience...</p>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/virtual-trial" element={<VirtualTrialPage />} />

              {/* Dashboard Layout Wrapper for Authenticated/Product Routes */}
              <Route element={<DashboardLayout />}>
                <Route path="/products" element={<BrowseProducts />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={
                  <ProtectedRoute roles={['admin']}>
                    <Settings />
                  </ProtectedRoute>
                } />

                {/* Protected Routes by Role */}
                <Route path="/dashboard" element={
                  <ProtectedRoute roles={['buyer']}>
                    <BuyerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute roles={['buyer']}>
                    <OrderHistory />
                  </ProtectedRoute>
                } />
                <Route path="/checkout" element={
                  <ProtectedRoute roles={['buyer']}>
                    <Checkout />
                  </ProtectedRoute>
                } />

                <Route path="/seller" element={
                  <ProtectedRoute roles={['seller']}>
                    <SellerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/seller/products" element={
                  <ProtectedRoute roles={['seller']}>
                    <MyListings />
                  </ProtectedRoute>
                } />
                <Route path="/seller/add-product" element={
                  <ProtectedRoute roles={['seller']}>
                    <AddProduct />
                  </ProtectedRoute>
                } />
                <Route path="/seller/edit/:id" element={
                  <ProtectedRoute roles={['seller']}>
                    <AddProduct />
                  </ProtectedRoute>
                } />
                <Route path="/seller/earnings" element={
                  <ProtectedRoute roles={['seller']}>
                    <Earnings />
                  </ProtectedRoute>
                } />

                <Route path="/dealer" element={
                  <ProtectedRoute roles={['dealer']}>
                    <DealerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/dealer/add-product" element={
                  <ProtectedRoute roles={['dealer']}>
                    <AddProduct />
                  </ProtectedRoute>
                } />
                <Route path="/dealer/edit/:id" element={
                  <ProtectedRoute roles={['dealer']}>
                    <AddProduct />
                  </ProtectedRoute>
                } />
                <Route path="/dealer/inventory" element={
                  <ProtectedRoute roles={['dealer']}>
                    <MyListings />
                  </ProtectedRoute>
                } />
                <Route path="/dealer/analytics" element={
                  <ProtectedRoute roles={['dealer']}>
                    <SalesAnalytics />
                  </ProtectedRoute>
                } />

                {/* Admin Routes */}
                <Route path="/admin" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/users" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminUsers />
                  </ProtectedRoute>
                } />
                <Route path="/admin/orders" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminOrders />
                  </ProtectedRoute>
                } />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Suspense>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
