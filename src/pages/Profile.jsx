import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { 
  Award, BookOpen, CheckCircle, Trophy, BarChart,
  Calendar, Settings, Edit, Zap, Star, Target, User, X, Save, Loader2
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import axios from '@/lib/axios';

// Mock data for the profile
const mockUserData = {
  name: 'John Doe',
  email: 'john.doe@example.com',
  bio: 'Passionate about mathematics and problem solving. Currently preparing for math olympiads and enjoying the journey!',
  joinDate: '2023-03-15',
  level: 5,
  xp: 1250,
  nextLevelXp: 2000,
  problemsSolved: 42,
  accuracy: 78,
  streak: 7,
  points: 1250,
  rank: 42,
  totalUsers: 1000,
  achievements: [
    { id: 1, name: 'First Steps', description: 'Complete your first problem', icon: '🎯', unlocked: true, date: '2023-03-16' },
    { id: 2, name: 'Quick Learner', description: 'Solve 10 problems', icon: '⚡', unlocked: true, date: '2023-03-20' },
    { id: 3, name: 'Streak Starter', description: 'Maintain a 7-day streak', icon: '🔥', unlocked: true, date: '2023-03-25' },
    { id: 4, name: 'Math Whiz', description: 'Reach level 10', icon: '🏆', unlocked: false },
    { id: 5, name: 'Perfectionist', description: 'Solve 100 problems with 100% accuracy', icon: '💯', unlocked: false },
  ],
  recentActivity: [
    { id: 1, type: 'problem_solved', title: 'Quadratic Equations', difficulty: 'Medium', date: '2023-04-15T14:30:00Z', xp: 10 },
    { id: 2, type: 'level_up', level: 5, date: '2023-04-14T09:15:00Z' },
    { id: 3, type: 'achievement', name: 'Streak Starter', icon: '🔥', date: '2023-04-13T18:45:00Z' },
    { id: 4, type: 'problem_solved', title: 'Number Theory Basics', difficulty: 'Easy', date: '2023-04-13T16:20:00Z', xp: 5 },
    { id: 5, type: 'problem_solved', title: 'Advanced Trigonometry', difficulty: 'Hard', date: '2023-04-12T11:05:00Z', xp: 15 },
  ],
  preferences: {
    theme: 'system',
    emailNotifications: true,
    weeklyDigest: true,
    difficultyLevel: 'medium',
  },
};

const Profile = () => {
  const { user, token, updateUser } = useAuth();
  const { toast } = useToast();
  
  // State management
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    preferences: {
      theme: 'system',
      emailNotifications: true,
      weeklyDigest: true,
      difficultyLevel: 'medium',
    },
  });
  const [stats, setStats] = useState({
    problemsSolved: 0,
    accuracy: 0,
    currentStreak: 0,
    level: 1,
    rank: 'N/A',
    completionRate: 0,
    difficultyStats: {
      easy: { accuracy: 0 },
      medium: { accuracy: 0 },
      hard: { accuracy: 0 },
      pro: { accuracy: 0 }
    }
  });
  const [recentActivity, setRecentActivity] = useState([]);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        
        // Using mock data for now
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API delay
        
        // Set user data from mock
        setUserData({
          ...mockUserData,
          name: user?.name || mockUserData.name,
          email: user?.email || mockUserData.email,
          avatar: user?.avatar
        });
        
        // Set form data
        setFormData({
          name: user?.name || mockUserData.name,
          bio: mockUserData.bio,
          preferences: { ...mockUserData.preferences }
        });
        
        // Set stats
        setStats({
          problemsSolved: 42,
          accuracy: 78,
          currentStreak: 7,
          level: 5,
          rank: '1,234',
          completionRate: 65,
          difficultyStats: {
            easy: { accuracy: 85 },
            medium: { accuracy: 75 },
            hard: { accuracy: 60 },
            pro: { accuracy: 30 }
          }
        });
        
        // Set recent activity
        setRecentActivity([
          {
            id: 1,
            type: 'problem_solved',
            problemTitle: 'Prime Number Properties',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            pointsEarned: 10
          },
          {
            id: 2,
            type: 'problem_solved',
            problemTitle: 'Triangle Inequality',
            timestamp: new Date(Date.now() - 86400000).toISOString(),
            pointsEarned: 15
          }
        ]);
        
      } catch (error) {
        console.error('Error fetching user data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load profile data. Please try again later.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user, token, toast]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle preference changes
  const handlePreferenceChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [name]: value
      }
    }));
  };

  // Save profile changes
  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      // In a real app, you would send this to your API
      // await axios.put('/api/profile', formData, {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update local state
      setUserData(prev => ({
        ...prev,
        name: formData.name,
        bio: formData.bio,
        preferences: { ...formData.preferences }
      }));
      
      // Update auth context if name changed
      if (formData.name !== user.name) {
        updateUser({ name: formData.name });
      }
      
      toast({
        title: 'Success',
        description: 'Your profile has been updated successfully!',
      });
      
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update profile. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Format date helper function
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format date time
  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate level progress
  const calculateLevelProgress = () => {
    if (!userData) return 0;
    return Math.round((userData.xp / userData.nextLevelXp) * 100);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Helmet>
        <title>Profile | Math Olympiad Trainer</title>
      </Helmet>

      {/* Profile Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 transform -skew-y-3 -translate-y-12"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="flex flex-col md:flex-row items-center md:items-end justify-between">
            <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-8">
              <motion.div 
                whileHover={{ scale: 1.03 }}
                className="relative group"
              >
                <div className="h-40 w-40 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-6xl font-bold shadow-xl border-4 border-white dark:border-gray-800">
                  {userData?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full flex items-center">
                  <Star className="w-3 h-3 mr-1" />
                  Level 5
                </div>
              </motion.div>
              
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start space-x-3">
                  <h1 className="text-4xl font-bold text-white drop-shadow-lg">{userData?.name}</h1>
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium text-white">
                    #1,234
                  </span>
                </div>
                <p className="text-blue-100 mt-2 text-lg">{userData?.title}</p>
                <p className="text-blue-100/80 text-sm mt-1 flex items-center justify-center md:justify-start">
                  <Calendar className="w-4 h-4 mr-1" />
                  Member since {formatDate(userData?.joinDate)}
                </p>
                
                <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white flex items-center">
                    <Zap className="w-4 h-4 mr-1 text-yellow-400" />
                    7 day streak
                  </span>
                  <span className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1 text-green-400" />
                    78% accuracy
                  </span>
                </div>
              </div>
            </div>
            
            <motion.div 
              whileHover={{ scale: 1.03 }}
              className="mt-6 md:mt-0"
            >
              <Button
                variant="outline"
                className="bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit className="w-4 h-4 mr-2" />
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-16">
        <div className="space-y-8">
          <Tabs defaultValue="overview" className="space-y-8">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-white dark:bg-gray-800 shadow-sm rounded-xl p-1 border border-gray-200 dark:border-gray-700">
              <TabsTrigger 
                value="overview" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg"
              >
                <BarChart className="w-4 h-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger 
                value="activity"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Activity
              </TabsTrigger>
              <TabsTrigger 
                value="achievements"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Achievements
              </TabsTrigger>
              <TabsTrigger 
                value="settings"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg"
              >
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Problems Solved"
                  value={42}
                  description="65% completion rate"
                  progress={65}
                  icon={<BookOpen className="h-5 w-5 text-blue-500" />}
                  color="from-blue-500 to-blue-600"
                />
                <StatCard 
                  title="Accuracy"
                  value="78%"
                  description="Overall problem-solving accuracy"
                  icon={<CheckCircle className="h-5 w-5 text-green-500" />}
                  color="from-green-500 to-emerald-600"
                />
                <StatCard 
                  title="Current Streak"
                  value="7 days"
                  description="Daily problem-solving streak"
                  icon={<Zap className="h-5 w-5 text-yellow-500" />}
                  color="from-yellow-500 to-amber-600"
                />
                <StatCard 
                  title="Points"
                  value={1250}
                  description="Total points earned"
                  icon={<Star className="h-5 w-5 text-purple-500" />}
                  color="from-purple-500 to-pink-600"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* User Bio */}
                <div className="lg:col-span-2">
                  <Card className="h-full bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">About Me</h3>
                        <Button variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <p className="text-gray-700 dark:text-gray-300">
                        {userData?.bio || 'No bio provided.'}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200">
                          <Zap className="w-3 h-3 mr-1 text-yellow-500" />
                          Active Member
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200">
                          <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                          Verified
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Progress */}
                <div className="space-y-6">
                  <Card className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
                    <CardHeader>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Level Progress</h3>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Level 5</span>
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">1,250/2,000 XP</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-2.5 rounded-full" style={{ width: '62.5%' }}></div>
                      </div>
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Level up in 750 XP</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
                    <CardHeader>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Achievements</h3>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <div className="space-y-4">
                        {[1, 2, 3].map((item) => (
                          <div key={item} className="flex items-center space-x-3">
                            <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                              <Trophy className="h-5 w-5 text-yellow-500" />
                            </div>
                            <div>
                              <h4 className="text-sm font-medium text-gray-900 dark:text-white">Achievement {item}</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Earned for completing {item * 5} problems</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity">
              <Card className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
                <CardHeader>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {[1, 2, 3, 4, 5].map((item) => (
                      <div key={item} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                            <CheckCircle className="h-5 w-5 text-blue-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-sm font-medium text-gray-900 dark:text-white">Problem Solved</h4>
                              <span className="text-xs text-gray-500 dark:text-gray-400">{item}h ago</span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                              You solved "Quadratic Equations #{item}" in 5:32
                            </p>
                            <div className="mt-2 flex items-center space-x-2">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200">
                                +10 XP
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200">
                                Correct
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Achievements Tab */}
            <TabsContent value="achievements">
              <Card className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Achievements</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Earn badges by completing challenges</p>
                    </div>
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        <span className="text-blue-600 dark:text-blue-400">5</span> / 25
                      </span>
                      <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">Unlocked</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                      <div key={item} className={`p-4 rounded-xl border ${item <= 3 ? 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10 dark:border-yellow-900/30' : 'border-gray-200 bg-gray-50 dark:bg-gray-700/30 dark:border-gray-600/30'}`}>
                        <div className="flex items-start space-x-4">
                          <div className={`p-3 rounded-lg ${item <= 3 ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-600/30 dark:text-gray-500'}`}>
                            {item <= 3 ? (
                              <Trophy className="h-6 w-6" />
                            ) : (
                              <Trophy className="h-6 w-6 opacity-40" />
                            )}
                          </div>
                          <div>
                            <h4 className={`text-sm font-medium ${item <= 3 ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                              {item <= 3 ? `Achievement ${item}` : 'Locked Achievement'}
                            </h4>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {item <= 3 
                                ? `Earned for completing ${item * 5} problems` 
                                : 'Keep going to unlock this achievement'}
                            </p>
                            {item <= 3 && (
                              <div className="mt-2">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200">
                                  Unlocked {item} day{item > 1 ? 's' : ''} ago
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <Card className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden">
                <CardHeader>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Account Settings</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Update your account information and preferences</p>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
                      <h4 className="text-base font-medium text-gray-900 dark:text-white mb-4">Profile Information</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Full Name
                          </label>
                          <input
                            type="text"
                            id="name"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            value={userData?.name || ''}
                            readOnly={!isEditing}
                          />
                        </div>
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Email Address
                          </label>
                          <input
                            type="email"
                            id="email"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-gray-100 dark:bg-gray-600 dark:text-gray-300 cursor-not-allowed"
                            value={userData?.email || ''}
                            disabled
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Bio
                        </label>
                        <textarea
                          id="bio"
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                          value={userData?.bio || ''}
                          readOnly={!isEditing}
                        />
                      </div>
                      <div className="mt-6 flex justify-end">
                        <Button
                          type="button"
                          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                          onClick={() => setIsEditing(!isEditing)}
                        >
                          {isEditing ? 'Save Changes' : 'Edit Profile'}
                        </Button>
                      </div>
                    </div>

                    <div className="pt-6">
                      <h4 className="text-base font-medium text-gray-900 dark:text-white mb-4">Preferences</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 dark:text-white">Dark Mode</h5>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark theme</p>
                          </div>
                          <button 
                            type="button"
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                              formData.preferences.theme === 'dark' ? 'bg-blue-600' : 'bg-gray-200'
                            }`}
                            onClick={() => handlePreferenceChange('theme', formData.preferences.theme === 'dark' ? 'light' : 'dark')}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                formData.preferences.theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                        <div className="flex items-center justify-between pt-4">
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 dark:text-white">Email Notifications</h5>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Receive email updates and notifications</p>
                          </div>
                          <button 
                            type="button"
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                              formData.preferences.emailNotifications ? 'bg-blue-600' : 'bg-gray-200'
                            }`}
                            onClick={() => handlePreferenceChange('emailNotifications', !formData.preferences.emailNotifications)}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                formData.preferences.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                      <h4 className="text-base font-medium text-red-600 dark:text-red-400 mb-4">Danger Zone</h4>
                      <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="text-sm font-medium text-red-800 dark:text-red-200">Delete Account</h5>
                            <p className="text-sm text-red-600 dark:text-red-400">Once you delete your account, there is no going back.</p>
                          </div>
                          <Button variant="destructive">
                            Delete Account
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, description, progress, icon, color = 'from-blue-500 to-blue-600' }) => (
  <motion.div 
    whileHover={{ y: -5, transition: { duration: 0.2 } }}
    className="h-full"
  >
    <Card className="h-full bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      <div className={`h-2 bg-gradient-to-r ${color}`}></div>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </CardTitle>
          <div className="text-gray-400">
            {icon}
          </div>
        </div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </div>
      </CardHeader>
      {progress !== undefined && (
        <CardContent>
          <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            {description}
          </p>
        </CardContent>
      )}
    </Card>
  </motion.div>
);

export default Profile;
