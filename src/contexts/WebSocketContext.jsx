import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

const WebSocketContext = createContext(null);

// Maximum number of reconnection attempts
const MAX_RECONNECT_ATTEMPTS = 5;

export const WebSocketProvider = ({ children }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const reconnectAttempts = React.useRef(0);
  const reconnectTimeout = React.useRef(null);

  const connectSocket = useCallback(() => {
    if (!user?.id) return null;

    const socketUrl = import.meta.env.VITE_API_URL.replace('/api', '');
    console.log('Connecting to WebSocket at:', socketUrl);
    
    const newSocket = io(socketUrl, {
      withCredentials: true,
      auth: { userId: user.id },
      reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      transports: ['websocket', 'polling']
    });

    // Connection established
    newSocket.on('connect', () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      reconnectAttempts.current = 0;
      clearTimeout(reconnectTimeout.current);
      
      // Register user with the socket server
      newSocket.emit('register', user.id);
    });

    // Handle registration success
    newSocket.on('registered', ({ userId }) => {
      console.log('Successfully registered with socket server, userId:', userId);
    });

    // Connection error
    newSocket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setIsConnected(false);
      
      if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        console.log(`Reconnection attempt ${reconnectAttempts.current + 1} in ${delay}ms`);
        reconnectAttempts.current++;
        
        reconnectTimeout.current = setTimeout(() => {
          newSocket.connect();
        }, delay);
      } else {
        toast({
          title: 'Connection Error',
          description: 'Unable to establish a connection to the server. Please refresh the page.',
          variant: 'destructive'
        });
      }
    });

    // Handle reconnection
    newSocket.on('reconnect', (attempt) => {
      console.log(`Reconnected after ${attempt} attempts`);
      setIsConnected(true);
      reconnectAttempts.current = 0;
    });

    // Handle disconnection
    newSocket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      setIsConnected(false);
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, try to reconnect
        newSocket.connect();
      }
    });

    // Handle incoming notifications
    const handleIncomingNotification = (type) => (data) => {
      console.log(`Received ${type} notification:`, data);
      const notification = {
        id: Date.now(),
        type,
        data,
        read: false,
        timestamp: new Date()
      };
      
      setNotifications(prev => [...prev, notification]);
      
      // Show toast for important events
      if (type === 'connection:request') {
        toast({
          title: 'New Connection Request',
          description: `${data.userName} wants to connect with you`,
          action: <Button variant="ghost" onClick={() => {
            // Navigate to connections page
            window.location.href = '/profile/connections';
          }}>View</Button>
        });
      } else if (type === 'learning:request') {
        toast({
          title: 'New Learning Request',
          description: `${data.userName} requested a learning session about ${data.topic}`,
          action: <Button variant="ghost" onClick={() => {
            // Navigate to learning requests page
            window.location.href = '/profile/learning-requests';
          }}>View</Button>
        });
      }
    };

    // Set up event listeners
    newSocket.on('connection:request', handleIncomingNotification('connection:request'));
    newSocket.on('connection:response', handleIncomingNotification('connection:response'));
    newSocket.on('learning:request', handleIncomingNotification('learning:request'));
    newSocket.on('learning:response', handleIncomingNotification('learning:response'));

    return newSocket;
  }, [user, toast]);

  // Initialize socket connection
  useEffect(() => {
    if (!user?.id) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const newSocket = connectSocket();
    setSocket(newSocket);

    // Cleanup on unmount or user change
    return () => {
      if (newSocket) {
        console.log('Cleaning up WebSocket connection');
        newSocket.off('connect');
        newSocket.off('registered');
        newSocket.off('connect_error');
        newSocket.off('reconnect');
        newSocket.off('disconnect');
        newSocket.off('connection:request');
        newSocket.off('connection:response');
        newSocket.off('learning:request');
        newSocket.off('learning:response');
        newSocket.disconnect();
      }
      clearTimeout(reconnectTimeout.current);
    };
  }, [user?.id]);

  const markAsRead = useCallback((id) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  }, []);

  const clearNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  }, []);

  const value = React.useMemo(() => ({
    socket,
    isConnected,
    notifications,
    markAsRead,
    clearNotification
  }), [socket, isConnected, notifications, markAsRead, clearNotification]);

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};
