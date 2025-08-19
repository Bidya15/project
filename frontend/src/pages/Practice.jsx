import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { BookOpen, Filter, Users, Clock, CheckCircle, XCircle, Star, BrainCircuit, Search, Heart, MessageCircle, Plus } from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { useToast } from '@/components/ui/use-toast';
import QuestionCard from '@/components/QuestionCard';
import FilterPanel from '@/components/FilterPanel';
import ProblemViewer from '@/components/ProblemViewer';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const Practice = () => {
  // Add top padding to account for fixed navbar (h-16 = 4rem = 64px)
  const pageStyle = {
    paddingTop: '5rem', // 5rem = 80px (navbar height + some extra space)
    minHeight: 'calc(100vh - 5rem)' // Adjust min-height to account for padding
  };
  const [activeLevel, setActiveLevel] = useState('easy');
  const [activeFilter, setActiveFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [communityPosts, setCommunityPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [currentProblem, setCurrentProblem] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user, token } = useAuth();
  const { toast } = useToast();

  // Data arrays
  const levels = [
    { 
      id: 'easy', 
      name: 'Easy', 
      color: 'difficulty-easy', 
      count: 150, 
      icon: Clock,
      description: 'Warm up with fundamental concepts',
      stats: {
        total: 150,
        solved: 75,
        accuracy: '75%'
      }
    },
    { 
      id: 'medium', 
      name: 'Medium', 
      color: 'difficulty-medium', 
      count: 120, 
      icon: Star,
      description: 'Challenge yourself with intermediate problems',
      stats: {
        total: 120,
        solved: 50,
        accuracy: '65%'
      }
    },
    { 
      id: 'hard', 
      name: 'Hard', 
      color: 'difficulty-hard', 
      count: 80, 
      icon: BrainCircuit,
      description: 'Master complex mathematical concepts',
      stats: {
        total: 80,
        solved: 20,
        accuracy: '50%'
      }
    },
    { 
      id: 'pro', 
      name: 'Pro', 
      color: 'difficulty-pro', 
      count: 45, 
      icon: Users,
      description: 'Compete with the best',
      stats: {
        total: 45,
        solved: 5,
        accuracy: '30%'
      }
    }
  ];

  const filters = [
    { id: 'all', name: 'All Questions', icon: BookOpen },
    { id: 'topics', name: 'By Topics', icon: Filter },
    { id: 'attempted', name: 'Attempted', icon: CheckCircle },
    { id: 'not-attempted', name: 'Not Attempted', icon: XCircle },
  ];

  // Sample questions data
  const sampleQuestions = [
    {
      id: 1,
      title: "Prime Number Properties",
      difficulty: "easy",
      topic: "Number Theory",
      timeLimit: "30 min",
      points: 10,
      attempted: false,
      description: "Find all prime numbers p such that p + 2 and p + 4 are also prime numbers.",
      tags: ["primes", "basic"],
      stats: {
        attempts: 150,
        successRate: "85%",
        averageTime: "15 min"
      }
    },
    {
      id: 2,
      title: "Triangle Inequality",
      difficulty: "easy",
      topic: "Geometry",
      timeLimit: "45 min",
      points: 15,
      attempted: true,
      solved: true,
      description: "Prove that in any triangle ABC, the sum of any two sides is greater than the third side.",
      tags: ["triangles", "proof"],
      stats: {
        attempts: 120,
        successRate: "70%",
        averageTime: "20 min"
      }
    },
    {
      id: 3,
      title: "Combinatorial Counting",
      difficulty: "medium",
      topic: "Combinatorics",
      timeLimit: "60 min",
      points: 25,
      attempted: true,
      solved: false,
      description: "In how many ways can 8 people be arranged in a circle such that two specific people are not adjacent?",
      tags: ["permutations", "circular"],
      stats: {
        attempts: 80,
        successRate: "50%",
        averageTime: "30 min"
      }
    },
    {
      id: 4,
      title: "Functional Equations",
      difficulty: "hard",
      topic: "Algebra",
      timeLimit: "90 min",
      points: 35,
      attempted: false,
      description: "Find all functions f: R → R such that f(x + y) = f(x) + f(y) for all x, y in R.",
      tags: ["functional", "algebra"],
      stats: {
        attempts: 40,
        successRate: "30%",
        averageTime: "45 min"
      }
    },
    {
      id: 5,
      title: "Number Theory Challenge",
      difficulty: "pro",
      topic: "Number Theory",
      timeLimit: "120 min",
      points: 50,
      attempted: false,
      description: "Prove that there are infinitely many primes of the form 4k + 3.",
      tags: ["primes", "advanced"],
      stats: {
        attempts: 20,
        successRate: "20%",
        averageTime: "60 min"
      }
    }
  ];

  // Filter questions based on difficulty and search
  const filteredQuestions = sampleQuestions
    .filter(question => question.difficulty === activeLevel)
    .filter((question) => {
      const query = searchQuery.toLowerCase();
      const questionText = [
        question.title,
        question.topic,
        ...question.tags
      ].join(' ').toLowerCase();

      return questionText.includes(query);
    });

  const loadProblemDetails = async (question) => {
    try {
      // First try to fetch from the backend
      const response = await axios.get(`/api/practice/questions/${question.id}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      if (response.data.success) {
        const { userAttempt, ...questionData } = response.data.question;
        
        return {
          ...questionData,
          // If user has attempted before, mark as attempted
          attempted: !!userAttempt,
          // If user got it right before, mark as solved
          solved: userAttempt?.isCorrect || false,
          // Add solution data if not present
          solution: questionData.solution || {
            explanation: 'The solution explanation is not available.',
            steps: [],
            userAnswer: userAttempt?.selectedOption || null,
            isCorrect: userAttempt?.isCorrect || false
          }
        };
      }
      
      // Fallback to mock data if API call fails
      console.warn('Using mock data as fallback');
      return {
        ...question,
        _id: question.id, // Mocking MongoDB _id
        options: question.options || [
          { _id: '1', text: 'Option 1', isCorrect: false },
          { _id: '2', text: 'Option 2', isCorrect: true },
          { _id: '3', text: 'Option 3', isCorrect: false },
          { _id: '4', text: 'Option 4', isCorrect: false },
        ],
        solution: question.solution || {
          explanation: 'The correct answer is determined by...',
          steps: [
            'Step 1: Understand the problem statement',
            'Step 2: Analyze the given information',
            'Step 3: Apply the relevant mathematical concepts',
            'Step 4: Verify the solution'
          ],
          userAnswer: question.attempted ? '1' : null,
          isCorrect: question.solved || false
        }
      };
    } catch (error) {
      console.error('Error loading problem details:', error);
      throw error; // Re-throw to be handled by the calling function
    }
  };

  const handleQuestionClick = async (question) => {
    try {
      setIsLoading(true);
      const problemDetails = await loadProblemDetails(question);
      setCurrentProblem(problemDetails);
    } catch (error) {
      console.error('Error loading problem:', error);
      toast({
        title: 'Error',
        description: 'Failed to load problem. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSolution = async (question) => {
    try {
      setIsLoading(true);
      const problemDetails = await loadProblemDetails(question);
      // Set review mode to true to show solution directly
      setCurrentProblem({
        ...problemDetails,
        reviewMode: true
      });
    } catch (error) {
      console.error('Error loading solution:', error);
      toast({
        title: 'Error',
        description: 'Failed to load solution. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleProblemComplete = (isCorrect) => {
    // Update the question status in the UI
    const updatedQuestions = sampleQuestions.map(q => {
      if (q.id === currentProblem.id) {
        return { ...q, attempted: true, solved: isCorrect };
      }
      return q;
    });
    
    // In a real app, you would update the state with the new questions
    // setSampleQuestions(updatedQuestions);
    
    toast({
      title: isCorrect ? 'Correct! 🎉' : 'Incorrect',
      description: isCorrect 
        ? 'Great job! You got it right!' 
        : 'Keep practicing! You\'ll get it next time!',
      variant: isCorrect ? 'default' : 'destructive'
    });
  };

  const closeProblemViewer = () => {
    setCurrentProblem(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div style={pageStyle} className="w-full">
        <Helmet>
          <title>Practice | Math Olympiad Trainer</title>
          <meta name="description" content="Practice and master mathematical Olympiad problems" />
        </Helmet>

      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex justify-between items-center mb-8"
        >
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="Search problems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-800 border-gray-700 text-white w-64"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="bg-gray-800 border-gray-700 hover:bg-gray-700"
            >
              <Filter className="w-4 h-4 mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </div>
          
          <Link to="/upload-problem">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Submit Problem
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold mb-4">Practice Arena</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Master mathematical Olympiads with our structured practice system. Choose your difficulty level and start solving!
          </p>
        </motion.div>

        {/* Level Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Tabs value={activeLevel} onValueChange={setActiveLevel} className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 bg-black/20 p-1 rounded-xl">
              {levels.map((level) => (
                <TabsTrigger
                  key={level.id}
                  value={level.id}
                  className={`relative overflow-hidden rounded-lg py-3 px-4 text-white font-medium transition-all duration-300 ${
                    activeLevel === level.id ? level.color : 'hover:bg-white/10'
                  }`}
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <level.icon className="w-5 h-5 mr-2" />
                        <span>{level.name}</span>
                      </div>
                      <span className="text-sm text-gray-400">{level.count}</span>
                    </div>
                  </div>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Filter Bar */}
            <div className="mt-6 flex flex-wrap gap-2 justify-center md:justify-start">
              {filters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <Button
                    key={filter.id}
                    variant={activeFilter === filter.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveFilter(filter.id)}
                    className={`flex items-center space-x-2 ${
                      activeFilter === filter.id
                        ? 'bg-blue-500 hover:bg-blue-600'
                        : 'border-white/20 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{filter.name}</span>
                  </Button>
                );
              })}
            </div>

            {/* Stats for selected level */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 mb-8"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: BookOpen, value: levels.find(l => l.id === activeLevel)?.count || 0, label: 'Total Questions', color: 'text-blue-400' },
                  { icon: CheckCircle, value: '45', label: 'Solved', color: 'text-green-400' },
                  { icon: Clock, value: '12h', label: 'Time Spent', color: 'text-yellow-400' },
                  { icon: Star, value: '85%', label: 'Accuracy', color: 'text-purple-400' }
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="glass-effect rounded-xl p-5"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <stat.icon className={`w-8 h-8 mb-2 ${stat.color}`} />
                      <div className="text-2xl font-bold mb-1">{stat.value}</div>
                      <div className="text-sm text-gray-400">{stat.label}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Questions Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredQuestions
                  .filter(q => activeFilter === 'all' || 
                    (activeFilter === 'attempted' && q.attempted) ||
                    (activeFilter === 'not-attempted' && !q.attempted))
                  .map((question) => (
                    <motion.div
                      key={question.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + question.id * 0.05 }}
                      className="glass-effect rounded-xl overflow-hidden"
                    >
                      <QuestionCard
                        key={question.id}
                        question={question}
                        onClick={handleQuestionClick}
                        onReview={handleReviewSolution}
                      />
                    </motion.div>
                  ))}
                
              </div>
            </motion.div>

            {/* Peer Learning Panel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8 glass-effect rounded-2xl p-6"
            >
              <h3 className="text-2xl font-bold mb-4 flex items-center">
                <BrainCircuit className="w-6 h-6 mr-2 text-purple-400" />
                Peer Learning Hub
              </h3>
              <p className="text-gray-300 mb-6">
                Stuck on a problem? Learn from solutions shared by students from our community.
              </p>
              <Link to="/community">
                <Button 
                  variant="outline" 
                  className="w-full border-purple-400/50 text-purple-300 hover:bg-purple-400/20 hover:text-purple-200"
                >
                  <Users className="w-5 h-5 mr-2" />
                  Browse Community Solutions
                </Button>
              </Link>
              </motion.div>
            </Tabs>
          </motion.div>
        </div>

        {/* Problem Viewer Modal */}
        {currentProblem && (
          <ProblemViewer
            problem={currentProblem}
            onClose={closeProblemViewer}
            onComplete={handleProblemComplete}
          />
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
            <div className="flex items-center justify-center">
              <div className="text-white text-lg">Loading...</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Practice;