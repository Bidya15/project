import axios from 'axios';

// Ensure the base URL has the correct format
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API_URL = `${API_BASE}/api`;

// Create a clean Axios instance with minimal default headers
const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor to clean up headers
axiosInstance.interceptors.request.use(
  (config) => {
    // Create a clean headers object with only allowed headers
    const cleanHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    // Add Authorization header for non-auth requests
    if (!config.url?.includes('/auth/')) {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        cleanHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    // Log the request for debugging
    console.log(`[${config.method?.toUpperCase()}] ${config.url}`, {
      headers: cleanHeaders,
      data: config.data
    });

    return {
      ...config,
      headers: cleanHeaders
    };
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Only add auth header for non-authentication endpoints
    if (!config.url?.includes('/auth/')) {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // Ensure credentials are included for all requests
    config.withCredentials = true;
    
    // Add timestamp to prevent caching
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Handle successful responses
    if (response.data?.token) {
      // Store the new token if received in the response
      localStorage.setItem('token', response.data.token);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Log error for debugging
    if (error.response) {
      console.error('Response error:', {
        status: error.response.status,
        statusText: error.response.statusText,
        url: error.config.url,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Request setup error:', error.message);
    }
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Skip refresh token attempt for auth endpoints
      if (originalRequest.url?.includes('/auth/')) {
        return Promise.reject(error);
      }
      
      try {
        // Attempt to refresh the token
        const response = await axiosInstance.post('/auth/refresh-token', {}, { withCredentials: true });
        
        if (response.data?.token) {
          const { token } = response.data;
          localStorage.setItem('token', token);
          
          // Update the Authorization header
          originalRequest.headers.Authorization = `Bearer ${token}`;
          
          // Retry the original request
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // If refresh token fails, redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
