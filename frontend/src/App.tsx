import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/customer/DashboardPage';
import ProfilePage from './pages/customer/ProfilePage';
import MyWorkoutPlansPage from './pages/customer/MyWorkoutPlansPage';
import MyWorkoutPlanDetailsPage from './pages/customer/MyWorkoutPlanDetailsPage';
import WorkoutPlansPage from './pages/workout/WorkoutPlansPage';
import WorkoutPlanDetailsPage from './pages/workout/WorkoutPlanDetailsPage';
import WorkoutPlanPaymentPage from './pages/payment/WorkoutPlanPaymentPage';
import EnrollmentSuccessPage from './pages/payment/EnrollmentSuccessPage';
import ShopPage from './pages/shop/ShopPage';
import ProductDetailsPage from './pages/shop/ProductDetailsPage';
import CartPage from './pages/shop/CartPage';
import CheckoutPage from './pages/shop/CheckoutPage';
import ContactPage from './pages/ContactPage';
import MembershipPage from './pages/MembershipPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEnrollments from './pages/admin/AdminEnrollments';
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import TrainerWorkoutPlans from './pages/trainer/TrainerWorkoutPlans';
import RoleBasedDashboard from './components/dashboard/RoleBasedDashboard';
import FeedbackPage from './pages/customer/FeedbackPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import MyOrders from './pages/customer/MyOrders';
import Forgotpassword from './pages/auth/forgotpassword';

// Scroll to top component
const ScrollToTop = () => {
  const { pathname } = useLocation();
  
  React.useEffect(() => {
    // Scroll to top when route changes
    try {
      window.scrollTo(0, 0);
    } catch (error) {
      // Fallback for older browsers
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname]);
  
  return null;
};

function App() {
  return (
    <>
    <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
    <AuthProvider>
      <CartProvider>
        <Router>
          <ScrollToTop />
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<Forgotpassword />}/>
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/membership" element={<MembershipPage />} />
                <Route path="/workout-plans" element={<WorkoutPlansPage />} />
                <Route path="/workout-plan/:id" element={<WorkoutPlanDetailsPage />} />
                <Route 
                  path="/payment/workout-plan/:id" 
                  element={
                    <ProtectedRoute>
                      <WorkoutPlanPaymentPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/enrollment-success/:id" 
                  element={
                    <ProtectedRoute>
                      <EnrollmentSuccessPage />
                    </ProtectedRoute>
                  } 
                />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/myorders" element={<MyOrders />} />
                <Route 
                  path="/checkout" 
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <RoleBasedDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-workout-plans" 
                  element={
                    <ProtectedRoute>
                      <MyWorkoutPlansPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-workout-plan/:id" 
                  element={
                    <ProtectedRoute>
                      <MyWorkoutPlanDetailsPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/feedback" 
                  element={
                    <ProtectedRoute>
                      <FeedbackPage />
                    </ProtectedRoute>
                  } 
                />
                {/* Role-specific dashboard routes */}
                <Route 
                  path="/admin/*" 
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/trainer" 
                  element={
                    <ProtectedRoute trainerOnly>
                      <TrainerDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/trainer/workout-plans" 
                  element={
                    <ProtectedRoute trainerOnly>
                      <TrainerWorkoutPlans />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/customer/*" 
                  element={
                    <ProtectedRoute customerOnly>
                      <DashboardPage />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
    </>
  );
}

export default App;