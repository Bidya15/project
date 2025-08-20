import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from '@/components/ui/use-toast';

// API Configuration - Ensure no trailing slash
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

// OAuth provider configuration
const OAUTH_CONFIG = {
  google: {
    url: `${API_BASE_URL}/api/auth/google`,
    name: 'Google'
  },
  github: {
    url: `${API_BASE_URL}/api/auth/github`,
    name: 'GitHub'
  }
};

// Create auth context
const AuthContext = createContext(undefined);

// Create and export a ref to store the navigation function
export const navigationRef = { current: null };

// Helper function to handle navigation
export const navigateTo = (path) => {
  if (navigationRef.current) {
    navigationRef.current(path);
  } else {
    window.location.href = path;
  }
};

// Configure axios defaults
axios.defaults.withCredentials = true;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Helper function to set auth token
const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  }
};

// Helper function to store user data
const storeUserData = (user, token) => {
  if (user && token) {
    localStorage.setItem('user', JSON.stringify(user));
    setAuthToken(token);
  } else {
    localStorage.removeItem('user');
    setAuthToken(null);
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Set auth state
  const setAuthState = useCallback((userData = null, token = null) => {
    setUser(userData);
    storeUserData(userData, token);
    setError(null);
  }, []);

  // Setup axios response interceptor to handle 401 errors
  useEffect(() => {
    const responseInterceptor = axios.interceptors.response.use(
      response => response,
      error => {
        // Skip if this is a login/register request
        const isAuthRequest = error.config?.url?.includes('/api/auth/') || 
                            error.config?._skipAuthCheck;
        
        if (error.response?.status === 401 && !isAuthRequest) {
          // Clear auth data
          setAuthState();
          
          // Only redirect if not already on login page
          if (!window.location.pathname.includes('/login')) {
            navigate('/login');
          }
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptor on unmount
    return () => {
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [navigate, setAuthState]);

  // Check if token exists and is valid
  const checkToken = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
        return false;
      }

      setAuthToken(token);
      const response = await axios.get(`${API_BASE_URL}/api/auth/check`);
      
      if (response.data.isAuthenticated) {
        setUser(response.data.user);
        return true;
      }
      
      setAuthState();
      return false;
    } catch (error) {
      console.error('Token check failed:', error);
      setAuthState();
      return false;
    }
  }, [setAuthState]);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
          const userData = JSON.parse(storedUser);
          setAuthState(userData, token);
          
          // Verify token with backend
          const response = await axios.get(`${API_BASE_URL}/api/auth/check`);
          if (response.data.isAuthenticated) {
            setUser(response.data.user);
            storeUserData(response.data.user, token);
          } else {
            setAuthState();
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setAuthState();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [setAuthState]);

  // Login user
  const signIn = useCallback(async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, 
        { email, password },
        {
          _skipAuthCheck: true,
          validateStatus: (status) => status < 500
        }
      );
      
      if (response.data.success && response.data.token) {
        const { token, user } = response.data;
        setAuthState(user, token);
        
        toast({
          title: 'Login successful!',
          description: `Welcome back, ${user.username || user.email || 'User'}!`,
        });
        
        navigate('/dashboard');
        return { success: true, user };
      }
      
      const errorMsg = response.data?.message || 'Login failed';
      setError(errorMsg);
      throw new Error(errorMsg);
      
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.message || 'Invalid email or password';
      setError(errorMessage);
      
      toast({
        title: 'Login failed',
        description: errorMessage,
        variant: 'destructive'
      });
      
      throw error;
    } finally {
      setLoading(false);
    }
  }, [setAuthState, toast, navigate]);

  // Register user
  const signUp = useCallback(async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post(`${API_BASE_URL}/api/auth/register`, userData, {
        _skipAuthCheck: true
      });
      
      if (response.data.success && response.data.token) {
        const { token, user } = response.data;
        setAuthState(user, token);
        
        toast({
          title: 'Registration successful!',
          description: 'Welcome! Your account has been created.',
        });
        
        navigate('/dashboard');
        return { success: true, user };
      }
      
      const errorMsg = response.data?.message || 'Registration failed';
      setError(errorMsg);
      throw new Error(errorMsg);
      
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      
      toast({
        title: 'Registration failed',
        description: errorMessage,
        variant: 'destructive'
      });
      
      throw error;
    } finally {
      setLoading(false);
    }
  }, [setAuthState, toast, navigate]);

  // Logout user
  const signOut = useCallback(async () => {
    try {
      // Try to logout on server
      await axios.post(`${API_BASE_URL}/api/auth/logout`);
    } catch (error) {
      console.error('Server logout error:', error);
      // Continue with local logout even if server logout fails
    } finally {
      // Always clear local auth state
      setAuthState();
      
      toast({
        title: 'Logged out successfully',
        description: 'You have been logged out',
      });
      
      navigate('/login');
    }
  }, [setAuthState, toast, navigate]);

  // Dummy Google login for testing
  const loginWithGoogle = useCallback(async () => {
    try {
      setLoading(true);
      
      // Create a dummy user object
      const dummyUser = {
        id: 'dummy123',
        email: 'dummy@example.com',
        name: 'Test User',
        role: 'user',
        avatar: 'https://i.pravatar.cc/150?img=1'
      };
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Set the dummy user and token
      const dummyToken = 'dummy-jwt-token';
      setAuthState(dummyUser, dummyToken);
      storeUserData(dummyUser, dummyToken);
      
      toast({
        title: 'Login successful!',
        description: `Welcome, ${dummyUser.name}!`,
      });
      
      // Redirect to dashboard
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Dummy login error:', error);
      toast({
        title: 'Login failed',
        description: 'Failed to login with dummy account',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [navigate, setAuthState, toast]);

  const loginWithGithub = useCallback(() => {
    localStorage.setItem('preOAuthPath', window.location.pathname);
    window.location.href = OAUTH_CONFIG.github.url;
  }, []);

  // Handle OAuth callback
  const handleOAuthCallback = useCallback(async () => {
    try {
      setLoading(true);
      
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get('token');
      
      if (token) {
        setAuthToken(token);
        
        const response = await axios.get(`${API_BASE_URL}/api/auth/check`);
        const user = response.data.user;
        
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        
        toast({
          title: 'Login successful!',
          description: `Welcome${user.username ? `, ${user.username}` : ''}!`,
        });
        
        const redirectPath = localStorage.getItem('preOAuthPath') || '/dashboard';
        localStorage.removeItem('preOAuthPath');
        navigate(redirectPath);
        
        return { success: true, user };
      }
      
      throw new Error('No token received');
    } catch (error) {
      console.error('OAuth callback error:', error);
      
      toast({
        title: 'Authentication failed',
        description: 'Failed to authenticate with OAuth provider',
        variant: 'destructive'
      });
      
      navigate('/login');
      return { success: false, error: 'OAuth authentication failed' };
    } finally {
      setLoading(false);
    }
  }, [toast, navigate]);

  // Check if user is authenticated
  const isAuthenticated = useCallback(() => {
    return !!user && !!localStorage.getItem('token');
  }, [user]);

  // Check if user has specific role
  const hasRole = useCallback((role) => {
    return user?.role === role;
  }, [user]);

  // Context value
  const value = {
    user,
    loading,
    error,
    isAuthenticated: isAuthenticated(),
    hasRole,
    signIn,
    signUp,
    signOut,
    checkToken,
    loginWithGoogle,
    loginWithGithub,
    handleOAuthCallback
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};