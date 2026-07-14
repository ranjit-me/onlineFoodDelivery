import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public
import HomePage from './pages/customer/HomePage';
import RestaurantDetailPage from './pages/customer/RestaurantDetailPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';

// Owner
import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import ManageRestaurantPage from './pages/owner/ManageRestaurantPage';
import ManageMenuPage from './pages/owner/ManageMenuPage';
import IncomingOrdersPage from './pages/owner/IncomingOrdersPage';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="flex flex-col" style={{ minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1, padding: '20px 0' }}>
              <div className="container">
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />

                  {/* Customer */}
                  <Route path="/checkout" element={
                    <ProtectedRoute roles={['ROLE_CUSTOMER']}>
                      <CheckoutPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/orders" element={
                    <ProtectedRoute roles={['ROLE_CUSTOMER']}>
                      <OrderHistoryPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/orders/:id/track" element={
                    <ProtectedRoute roles={['ROLE_CUSTOMER']}>
                      <OrderTrackingPage />
                    </ProtectedRoute>
                  } />

                  {/* Owner */}
                  <Route path="/owner/dashboard" element={
                    <ProtectedRoute roles={['ROLE_RESTAURANT_OWNER']}>
                      <OwnerDashboardPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/owner/restaurant" element={
                    <ProtectedRoute roles={['ROLE_RESTAURANT_OWNER']}>
                      <ManageRestaurantPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/owner/menu" element={
                    <ProtectedRoute roles={['ROLE_RESTAURANT_OWNER']}>
                      <ManageMenuPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/owner/orders" element={
                    <ProtectedRoute roles={['ROLE_RESTAURANT_OWNER']}>
                      <IncomingOrdersPage />
                    </ProtectedRoute>
                  } />

                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </div>
            </main>
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
