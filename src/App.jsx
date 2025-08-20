import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { navigationRef } from '@/contexts/AuthContext';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { Toaster } from '@/components/ui/toaster';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import Practice from '@/pages/Practice';
import Community from '@/pages/Community';
import Mentors from '@/pages/Mentors';
import Contests from '@/pages/Contests';
import Contact from '@/pages/Contact';
import Login from '@/components/auth/LoginForm';
import Register from '@/components/auth/RegisterForm';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import ResetPassword from '@/pages/auth/ResetPassword';
import UploadProblem from '@/pages/UploadProblem';
import Profile from '@/pages/Profile';
import { AuthProvider } from '@/contexts/AuthContext';
import { WebSocketProvider } from '@/contexts/WebSocketContext';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PublicOnlyRoute from '@/components/auth/PublicOnlyRoute';

// Wrapper component to set up navigation reference
const AppContent = ({ children }) => {
  const navigate = useNavigate();
  
  // Set up navigation reference for AuthContext
  useEffect(() => {
    navigationRef.current = navigate;
    
    // Cleanup function
    return () => {
      navigationRef.current = null;
    };
  }, [navigate]);
  
  return children;
};

function App() {
  return (
    <HelmetProvider>
      <Router>
        <AuthProvider>
          <WebSocketProvider>
            <div className="min-h-screen">
              <Helmet>
                <title>MathOlymp - Master Mathematical Olympiads</title>
                <meta name="description" content="The ultimate Ed-Tech platform for students to learn and practice mathematical questions for Olympiads. Join our community of learners and excel in mathematical competitions." />
              </Helmet>
              
              <Navbar />
              
              <AppContent>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route
                    path="/login"
                    element={
                      <PublicOnlyRoute>
                        <Login />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route
                    path="/register"
                    element={
                      <PublicOnlyRoute>
                        <Register />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route
                    path="/forgot-password"
                    element={
                      <PublicOnlyRoute>
                        <ForgotPassword />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route
                    path="/reset-password"
                    element={
                      <PublicOnlyRoute>
                        <ResetPassword />
                      </PublicOnlyRoute>
                    }
                  />
                  <Route path="/contact" element={<Contact />} />
                  
                  {/* Protected Routes */}
                  <Route
                    path="/practice"
                    element={
                      <ProtectedRoute>
                        <div className="min-h-screen">
                          <Practice />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/community"
                    element={
                      <ProtectedRoute>
                        <div className="min-h-screen">
                          <Community />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/mentors"
                    element={
                      <ProtectedRoute>
                        <div className="min-h-screen">
                          <Mentors />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/contests"
                    element={
                      <ProtectedRoute>
                        <div className="min-h-screen">
                          <Contests />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/upload"
                    element={
                      <ProtectedRoute>
                        <div className="min-h-screen">
                          <UploadProblem />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <div className="min-h-screen">
                          <Profile />
                        </div>
                      </ProtectedRoute>
                    }
                  />
                  
                  {/* Fallback route */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppContent>
              
              <Footer />
              <Toaster />
            </div>
          </WebSocketProvider>
        </AuthProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;