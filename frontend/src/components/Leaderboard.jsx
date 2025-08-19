
import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Award } from 'lucide-react';

const Leaderboard = () => {
  const topUsers = [
    { rank: 1, name: "Alex Chen", score: 2450, avatar: "AC" },
    { rank: 2, name: "Sarah Rodriguez", score: 2380, avatar: "SR" },
    { rank: 3, name: "Michael Kim", score: 2320, avatar: "MK" },
    { rank: 4, name: "Emma Watson", score: 2280, avatar: "EW" },
    { rank: 5, name: "David Park", score: 2240, avatar: "DP" }
  ];

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Trophy className="w-5 h-5 text-yellow-400" />;
      case 2: return <Medal className="w-5 h-5 text-gray-400" />;
      case 3: return <Award className="w-5 h-5 text-orange-400" />;
      default: return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-400">#{rank}</span>;
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 1: return "from-yellow-400 to-orange-500";
      case 2: return "from-gray-300 to-gray-500";
      case 3: return "from-orange-400 to-red-500";
      default: return "from-blue-400 to-purple-500";
    }
  };

  return (
    <div className="space-y-3">
      {topUsers.map((user, index) => (
        <motion.div
          key={user.rank}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center justify-center w-8 h-8">
            {getRankIcon(user.rank)}
          </div>
          
          <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${getRankColor(user.rank)} flex items-center justify-center text-white font-bold text-sm`}>
            {user.avatar}
          </div>
          
          <div className="flex-1">
            <p className="font-semibold text-white">{user.name}</p>
            <p className="text-xs text-gray-400">{user.score} points</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default Leaderboard;
