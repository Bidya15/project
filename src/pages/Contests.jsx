
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Trophy, Calendar, Clock, Users, Star, Award, Timer } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const Contests = () => {
  const [activeTab, setActiveTab] = useState('active');
  const { toast } = useToast();

  const handleContestAction = (action) => {
    toast({
      title: "🚧 Contest Features Coming Soon!",
      description: `${action} functionality isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀`,
    });
  };

  const activeContests = [
    {
      id: 1,
      title: "Weekly Number Theory Challenge",
      description: "Test your skills with advanced number theory problems",
      participants: 1250,
      timeLeft: "2d 14h 30m",
      difficulty: "Medium",
      prize: "$500",
      status: "active"
    },
    {
      id: 2,
      title: "Geometry Masters Cup",
      description: "Complex geometry problems for advanced students",
      participants: 890,
      timeLeft: "5d 8h 15m",
      difficulty: "Hard",
      prize: "$1000",
      status: "active"
    }
  ];

  const upcomingContests = [
    {
      id: 3,
      title: "International Math Olympiad Prep",
      description: "Comprehensive test covering all Olympiad topics",
      startDate: "March 15, 2024",
      duration: "4 hours",
      difficulty: "Pro",
      prize: "$2000",
      status: "upcoming"
    },
    {
      id: 4,
      title: "Combinatorics Championship",
      description: "Advanced combinatorics and probability problems",
      startDate: "March 22, 2024",
      duration: "3 hours",
      difficulty: "Hard",
      prize: "$750",
      status: "upcoming"
    },
    {
      id: 5,
      title: "Beginner's Math Contest",
      description: "Perfect for students new to competitive mathematics",
      startDate: "March 28, 2024",
      duration: "2 hours",
      difficulty: "Easy",
      prize: "$250",
      status: "upcoming"
    }
  ];

  const pastContests = [
    {
      id: 6,
      title: "February Algebra Challenge",
      description: "Advanced algebraic equations and inequalities",
      winner: "Alex Chen",
      participants: 2100,
      difficulty: "Hard",
      prize: "$800",
      status: "completed"
    },
    {
      id: 7,
      title: "Prime Numbers Sprint",
      description: "Quick-fire prime number problems",
      winner: "Sarah Rodriguez",
      participants: 1800,
      difficulty: "Medium",
      prize: "$400",
      status: "completed"
    }
  ];

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'text-green-400 bg-green-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'hard': return 'text-orange-400 bg-orange-400/20';
      case 'pro': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const ContestCard = ({ contest, type }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-effect rounded-2xl p-6 hover:scale-105 transition-transform duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold mb-2">{contest.title}</h3>
          <p className="text-gray-300 text-sm mb-3">{contest.description}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(contest.difficulty)}`}>
          {contest.difficulty}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {type === 'active' && (
          <>
            <div className="flex items-center text-sm">
              <Timer className="w-4 h-4 mr-2 text-red-400" />
              <span>{contest.timeLeft}</span>
            </div>
            <div className="flex items-center text-sm">
              <Users className="w-4 h-4 mr-2 text-blue-400" />
              <span>{contest.participants} participants</span>
            </div>
          </>
        )}
        
        {type === 'upcoming' && (
          <>
            <div className="flex items-center text-sm">
              <Calendar className="w-4 h-4 mr-2 text-blue-400" />
              <span>{contest.startDate}</span>
            </div>
            <div className="flex items-center text-sm">
              <Clock className="w-4 h-4 mr-2 text-green-400" />
              <span>{contest.duration}</span>
            </div>
          </>
        )}
        
        {type === 'past' && (
          <>
            <div className="flex items-center text-sm">
              <Award className="w-4 h-4 mr-2 text-yellow-400" />
              <span>Winner: {contest.winner}</span>
            </div>
            <div className="flex items-center text-sm">
              <Users className="w-4 h-4 mr-2 text-blue-400" />
              <span>{contest.participants} participants</span>
            </div>
          </>
        )}
        
        <div className="flex items-center text-sm">
          <Trophy className="w-4 h-4 mr-2 text-yellow-400" />
          <span>Prize: {contest.prize}</span>
        </div>
      </div>

      <div className="flex gap-3">
        {type === 'active' && (
          <>
            <Button 
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              onClick={() => handleContestAction('Join Contest')}
            >
              Join Contest
            </Button>
            <Button 
              variant="outline" 
              className="border-white/20 hover:bg-white/10"
              onClick={() => handleContestAction('View Leaderboard')}
            >
              Leaderboard
            </Button>
          </>
        )}
        
        {type === 'upcoming' && (
          <>
            <Button 
              className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
              onClick={() => handleContestAction('Register')}
            >
              Register
            </Button>
            <Button 
              variant="outline" 
              className="border-white/20 hover:bg-white/10"
              onClick={() => handleContestAction('Set Reminder')}
            >
              Remind Me
            </Button>
          </>
        )}
        
        {type === 'past' && (
          <>
            <Button 
              variant="outline" 
              className="flex-1 border-white/20 hover:bg-white/10"
              onClick={() => handleContestAction('View Results')}
            >
              View Results
            </Button>
            <Button 
              variant="outline" 
              className="border-white/20 hover:bg-white/10"
              onClick={() => handleContestAction('View Solutions')}
            >
              Solutions
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="pt-16 min-h-screen">
      <Helmet>
        <title>Contests - MathOlymp</title>
        <meta name="description" content="Participate in mathematical Olympiad contests and competitions. Join active contests, register for upcoming events, and view past contest results." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold mb-4">Mathematical Contests</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Challenge yourself in competitive mathematics. Join contests, compete with peers, and win exciting prizes!
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12"
        >
          <div className="glass-effect rounded-xl p-6 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
            <div className="text-2xl font-bold">150+</div>
            <div className="text-sm text-gray-400">Contests Hosted</div>
          </div>
          <div className="glass-effect rounded-xl p-6 text-center">
            <Users className="w-8 h-8 mx-auto mb-2 text-blue-400" />
            <div className="text-2xl font-bold">25K+</div>
            <div className="text-sm text-gray-400">Participants</div>
          </div>
          <div className="glass-effect rounded-xl p-6 text-center">
            <Award className="w-8 h-8 mx-auto mb-2 text-purple-400" />
            <div className="text-2xl font-bold">$50K+</div>
            <div className="text-sm text-gray-400">Prizes Awarded</div>
          </div>
          <div className="glass-effect rounded-xl p-6 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-green-400" />
            <div className="text-2xl font-bold">4.9</div>
            <div className="text-sm text-gray-400">Average Rating</div>
          </div>
        </motion.div>

        {/* Contest Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-black/20 p-1 rounded-xl mb-8">
              <TabsTrigger
                value="active"
                className="rounded-lg py-3 px-4 text-white font-medium transition-all duration-300 data-[state=active]:bg-red-500"
              >
                Active Contests
              </TabsTrigger>
              <TabsTrigger
                value="upcoming"
                className="rounded-lg py-3 px-4 text-white font-medium transition-all duration-300 data-[state=active]:bg-blue-500"
              >
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value="past"
                className="rounded-lg py-3 px-4 text-white font-medium transition-all duration-300 data-[state=active]:bg-gray-500"
              >
                Past Contests
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              <div className="grid md:grid-cols-2 gap-8">
                {activeContests.map((contest) => (
                  <ContestCard key={contest.id} contest={contest} type="active" />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="upcoming">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {upcomingContests.map((contest) => (
                  <ContestCard key={contest.id} contest={contest} type="upcoming" />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="past">
              <div className="grid md:grid-cols-2 gap-8">
                {pastContests.map((contest) => (
                  <ContestCard key={contest.id} contest={contest} type="past" />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Mock Assessments */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16 glass-effect rounded-2xl p-8"
        >
          <h2 className="text-3xl font-bold mb-6 text-center">Mock Assessments</h2>
          <p className="text-gray-300 text-center mb-8 max-w-3xl mx-auto">
            Practice with exam-like conditions. Our mock assessments simulate real Olympiad environments to help you prepare effectively.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 rounded-xl bg-white/5">
              <Clock className="w-12 h-12 mx-auto mb-4 text-blue-400" />
              <h3 className="text-lg font-semibold mb-2">Timed Practice</h3>
              <p className="text-gray-300 text-sm mb-4">Practice under real exam time constraints</p>
              <Button 
                variant="outline" 
                className="border-white/20 hover:bg-white/10"
                onClick={() => handleContestAction('Start Timed Practice')}
              >
                Start Practice
              </Button>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-white/5">
              <Award className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <h3 className="text-lg font-semibold mb-2">Full Mock Exam</h3>
              <p className="text-gray-300 text-sm mb-4">Complete 4-hour Olympiad simulation</p>
              <Button 
                variant="outline" 
                className="border-white/20 hover:bg-white/10"
                onClick={() => handleContestAction('Start Mock Exam')}
              >
                Take Exam
              </Button>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-white/5">
              <Star className="w-12 h-12 mx-auto mb-4 text-purple-400" />
              <h3 className="text-lg font-semibold mb-2">Performance Analysis</h3>
              <p className="text-gray-300 text-sm mb-4">Detailed breakdown of your performance</p>
              <Button 
                variant="outline" 
                className="border-white/20 hover:bg-white/10"
                onClick={() => handleContestAction('View Analysis')}
              >
                View Reports
              </Button>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Contests;
