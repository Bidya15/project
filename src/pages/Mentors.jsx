import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { HeartHandshake as Handshake, UserPlus, BrainCircuit, DollarSign, Filter, Check, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useWebSocket } from '@/contexts/WebSocketContext';
import axios from '@/lib/axios';

const MentorCard = ({ mentor, onConnect, onRequestLearning, connectionStatus }) => {
  const { toast } = useToast();

  const getLevelColor = (level) => {
    switch (level) {
      case 'Medium': return 'from-yellow-400 to-amber-500';
      case 'Hard': return 'from-orange-500 to-red-600';
      case 'Pro': return 'from-red-600 to-rose-700';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const handleRequestLearning = () => {
    if (onRequestLearning) {
      onRequestLearning(mentor);
    } else {
      toast({
        title: '🚀 Learning Request Sent!',
        description: `Your request to learn from ${mentor.name} has been sent.`,
      });
    }
  };

  const ConnectButton = () => {
    switch (connectionStatus) {
      case 'pending':
        return (
          <Button disabled className="w-full bg-gray-500/80 cursor-not-allowed">
            <Clock className="w-4 h-4 mr-2" />
            Request Sent
          </Button>
        );
      case 'accepted':
      case 'connected':
        return (
          <Button 
            onClick={handleRequestLearning} 
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            <BrainCircuit className="w-4 h-4 mr-2" />
            Request Learning
          </Button>
        );
      default:
        return (
          <Button 
            onClick={() => onConnect(mentor._id || mentor.id)} 
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Connect
          </Button>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-effect rounded-2xl p-6 flex flex-col text-center"
    >
      <div className={`relative w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br ${getLevelColor(mentor.level)} flex items-center justify-center text-4xl font-bold text-white`}>
        {mentor.name.charAt(0)}
        {connectionStatus === 'connected' && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center border-2 border-gray-800"
          >
            <Check className="w-5 h-5 text-white" />
          </motion.div>
        )}
      </div>
      <h3 className="text-xl font-bold text-white">{mentor.name}</h3>
      <p className={`font-semibold mb-4 bg-clip-text text-transparent bg-gradient-to-r ${getLevelColor(mentor.level)}`}>
        {mentor.level} Level
      </p>
      <p className="text-gray-300 text-sm mb-4 flex-grow">{mentor.bio}</p>
      
      <div className="flex items-center justify-center gap-2 mb-6 text-green-400">
        <DollarSign className="w-5 h-5" />
        <span className="font-bold text-lg">{mentor.reward}/hr</span>
      </div>

      <ConnectButton />
    </motion.div>
  );
};

const Mentors = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { socket, isConnected, notifications, markAsRead } = useWebSocket();
  const [mentors, setMentors] = useState([]);
  const [filter, setFilter] = useState('All');
  const [connections, setConnections] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [showLearningRequestModal, setShowLearningRequestModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [learningRequest, setLearningRequest] = useState({
    topic: '',
    message: '',
    preferredTime: ''
  });
  const [connectionStatus, setConnectionStatus] = useState({
    isConnected: false,
    lastEvent: null
  });
  
  // Handle WebSocket connection status
  useEffect(() => {
    if (!socket) return;

    const onConnect = () => {
      setConnectionStatus(prev => ({
        ...prev,
        isConnected: true,
        lastEvent: 'connected'
      }));
    };
    
    const onDisconnect = () => {
      setConnectionStatus(prev => ({
        ...prev,
        isConnected: false,
        lastEvent: 'disconnected'
      }));
    };
    
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  // Handle connection responses
  useEffect(() => {
    if (!socket) return;
    
    const handleConnectionResponse = (data) => {
      const { mentorId, status, mentorName } = data;
      
      // Update connections state
      setConnections(prev => ({
        ...prev,
        [mentorId]: status
      }));
      
      // Update mentor's connection status in the list
      setMentors(prevMentors => 
        prevMentors.map(mentor => 
          mentor._id === mentorId ? { ...mentor, connectionStatus: status } : mentor
        )
      );

      // Show toast notification
      toast({
        title: `Connection ${status}`,
        description: `Your connection request to ${mentorName || 'the mentor'} has been ${status}`,
        variant: status === 'accepted' ? 'default' : 'destructive',
        action: status === 'accepted' && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => window.location.href = '/messages'}
          >
            Send Message
          </Button>
        )
      });
      
      // Mark notification as read if applicable
      const notification = notifications.find(n => 
        n.type === 'connection:response' && 
        n.data.mentorId === mentorId
      );
      
      if (notification) markAsRead(notification.id);
    };

    socket.on('connection:response', handleConnectionResponse);
    return () => socket.off('connection:response', handleConnectionResponse);
  }, [socket, toast, notifications, markAsRead]);

  // Handle learning session responses
  useEffect(() => {
    if (!socket) return;
    
    const handleLearningResponse = (data) => {
      const { requestId, status, mentorName, scheduledTime, message } = data;
      
      // Update UI based on learning request response
      const scheduledTimeStr = scheduledTime 
        ? new Date(scheduledTime).toLocaleString() 
        : 'a later time';
      
      const description = status === 'accepted'
        ? `Your learning session with ${mentorName} has been scheduled for ${scheduledTimeStr}`
        : `Your learning session request has been ${status}${message ? `: ${message}` : ''}`;

      toast({
        title: `Learning Request ${status}`,
        description,
        variant: status === 'accepted' ? 'default' : 'destructive',
        action: status === 'accepted' ? (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              // Add to calendar functionality
              const calendarEvent = {
                title: `Learning Session with ${mentorName}`,
                start: scheduledTime,
                end: new Date(new Date(scheduledTime).getTime() + 60 * 60 * 1000), // 1 hour duration
                description: message || 'Learning session',
                location: 'Online'
              };
              const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&dates=${new Date(calendarEvent.start).toISOString().replace(/[-:]/g, '')}Z/${new Date(calendarEvent.end).toISOString().replace(/[-:]/g, '')}Z&details=${encodeURIComponent(calendarEvent.description)}&location=${encodeURIComponent(calendarEvent.location)}&text=${encodeURIComponent(calendarEvent.title)}`;
              window.open(calendarUrl, '_blank');
            }}
          >
            Add to Calendar
          </Button>
        ) : null
      });
      
      // Mark notification as read
      const notification = notifications.find(n => 
        n.type === 'learning:response' && 
        n.data.requestId === requestId
      );
      
      if (notification) markAsRead(notification.id);
    };
    
    socket.on('learning:response', handleLearningResponse);
    return () => socket.off('learning:response', handleLearningResponse);
  }, [socket, notifications, markAsRead, toast]);

  // Connection status indicator component
  const ConnectionStatusIndicator = () => (
    <div className="flex items-center gap-2 text-sm mb-4">
      <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
      <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
        {isConnected ? 'Connected' : 'Connecting...'}
      </span>
      {!isConnected && (
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-xs h-6 px-2"
          onClick={() => socket?.connect()}
        >
          Reconnect
        </Button>
      )}
    </div>
  );

  const mentorLevels = ['All', 'Medium', 'Hard', 'Pro'];

  useEffect(() => {
    const fetchMentors = async () => {
      try {
        setIsLoading(true);
        const [mentorsRes, connectionsRes] = await Promise.all([
          axios.get('/api/mentors'),
          axios.get('/api/connections')
        ]);
        
        setMentors(mentorsRes.data);
        
        // Convert connections array to a map for easy lookup
        const connectionsMap = {};
        connectionsRes.data.forEach(conn => {
          connectionsMap[conn.mentor] = conn.status;
        });
        setConnections(connectionsMap);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load mentors',
          variant: 'destructive'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchMentors();
  }, [toast]);

  const handleConnect = async (mentorId) => {
    try {
      await axios.post(`/api/mentors/${mentorId}/connect`);
      
      // Update local state optimistically
      setConnections(prev => ({
        ...prev,
        [mentorId]: 'pending'
      }));
      
      toast({
        title: 'Connection Request Sent',
        description: 'Your connection request has been sent to the mentor.',
      });
    } catch (error) {
      console.error('Error sending connection request:', error);
      toast({
        title: 'Error',
        description: 'Failed to send connection request',
        variant: 'destructive'
      });
    }
  };

  const handleLearningRequest = (mentor) => {
    setSelectedMentor(mentor);
    setLearningRequest({
      topic: '',
      message: '',
      preferredTime: ''
    });
    setShowLearningRequestModal(true);
  };

  const submitLearningRequest = async () => {
    if (!learningRequest.topic || !learningRequest.message || !learningRequest.preferredTime) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive'
      });
      return;
    }

    try {
      await axios.post(`/api/mentors/${selectedMentor.id}/request-learning`, {
        topic: learningRequest.topic,
        message: learningRequest.message,
        preferredTime: learningRequest.preferredTime
      });

      setShowLearningRequestModal(false);
      toast({
        title: 'Learning Request Sent',
        description: 'Your learning request has been sent to the mentor.',
      });
    } catch (error) {
      console.error('Error sending learning request:', error);
      toast({
        title: 'Error',
        description: 'Failed to send learning request',
        variant: 'destructive'
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="h-12 w-12 rounded-full bg-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading mentors...</p>
        </div>
      </div>
    );
  }

  const filteredMentors = mentors.filter(mentor => 
    filter === 'All' || mentor.level === filter
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6">
      <Helmet>
        <title>Mentors | Math Olympiad Trainer</title>
        <meta name="description" content="Connect with experienced math mentors to improve your skills" />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500"
          >
            Find Your Math Mentor
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-gray-300 max-w-2xl mx-auto"
          >
            Connect with experienced mentors to guide you through your Math Olympiad journey.
            Learn advanced concepts, problem-solving techniques, and competition strategies.
          </motion.p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search mentors by name, topic, or specialization..."
              className="w-full bg-gray-800/50 backdrop-blur-md border border-gray-700 rounded-xl py-3 px-4 pr-12 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <svg
              className="absolute right-4 top-3.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2 bg-gray-800/50 backdrop-blur-md rounded-xl p-1 border border-gray-700">
            {mentorLevels.map((level) => (
              <button
                key={level}
                onClick={() => setFilter(level)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === level
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700/50'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMentors.map((mentor) => (
            <MentorCard
              key={mentor._id || mentor.id}
              mentor={mentor}
              onConnect={handleConnect}
              onRequestLearning={() => handleLearningRequest(mentor)}
              connectionStatus={connections[mentor._id || mentor.id]}
            />
          ))}
        </div>

        {/* Learning Request Modal */}
        {showLearningRequestModal && selectedMentor && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md">
              <h3 className="text-xl font-bold mb-4">Request Learning Session</h3>
              <p className="text-gray-300 mb-4">
                Request a learning session with {selectedMentor.name}
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Topic
                  </label>
                  <input
                    type="text"
                    value={learningRequest.topic}
                    onChange={(e) => setLearningRequest({...learningRequest, topic: e.target.value})}
                    placeholder="What would you like to learn?"
                    className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Preferred Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={learningRequest.preferredTime}
                    onChange={(e) => setLearningRequest({...learningRequest, preferredTime: e.target.value})}
                    className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Message (optional)
                  </label>
                  <textarea
                    value={learningRequest.message}
                    onChange={(e) => setLearningRequest({...learningRequest, message: e.target.value})}
                    placeholder="Any specific topics or questions you'd like to cover?"
                    rows="3"
                    className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setShowLearningRequestModal(false)}
                    className="px-4 py-2 text-gray-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitLearningRequest}
                    className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
                  >
                    Send Request
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Mentors;