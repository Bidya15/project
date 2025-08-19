
import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Star, CheckCircle, XCircle, AlertCircle, Timer, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';

const QuestionCard = ({ question, onClick, onReview }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'difficulty-easy';
      case 'medium': return 'difficulty-medium';
      case 'hard': return 'difficulty-hard';
      case 'pro': return 'difficulty-pro';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = () => {
    if (!question.attempted) {
      return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
    return question.solved ? 
      <CheckCircle className="w-5 h-5 text-green-400" /> : 
      <XCircle className="w-5 h-5 text-red-400" />;
  };

  const getStatusText = () => {
    if (!question.attempted) return "Not Attempted";
    return question.solved ? "Solved" : "Attempted";
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="glass-effect rounded-xl p-6 hover:bg-white/10 transition-all duration-300 cursor-pointer border border-white/10 hover:border-white/20"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-2 text-white">{question.title}</h3>
          <p className="text-sm text-blue-400 mb-2">{question.topic}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getDifficultyColor(question.difficulty)}`}>
          {question.difficulty}
        </div>
      </div>

      <p className="text-gray-300 text-sm mb-4 line-clamp-2">{question.description}</p>

      <div className="flex items-center gap-4 mt-4">
        <div className="flex items-center gap-2 text-sm">
          <Timer className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300">{question.timeLimit}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Award className="w-4 h-4 text-yellow-400" />
          <span className="text-yellow-400">{question.points} pts</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-gray-300">{question.stats.averageTime}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Star className="w-4 h-4 text-yellow-400" />
          <span className="text-yellow-400">{question.stats.successRate}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 text-green-400" />
          <span className="text-gray-300">{question.stats.attempts} attempts</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className={`text-sm ${
            !question.attempted ? 'text-gray-400' :
            question.solved ? 'text-green-400' : 'text-red-400'
          }`}>
            {getStatusText()}
          </span>
        </div>
        
        {question.attempted ? (
          <Button 
            variant="outline" 
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (onReview) onReview(question);
            }}
            className="text-xs h-8"
          >
            Review Solution
          </Button>
        ) : (
          <Button 
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (onClick) onClick(question);
            }}
            className="text-xs h-8 bg-blue-600 hover:bg-blue-700"
          >
            Start Problem
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {question.tags.map((tag, index) => (
          <span
            key={index}
            className="px-2 py-1 bg-white/10 rounded-full text-xs text-gray-300"
          >
            #{tag}
          </span>
        ))}
      </div>

      <Button 
        className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        onClick={(e) => {
          e.stopPropagation();
          onClick(question);
        }}
      >
        {question.attempted ? 'Review Solution' : 'Start Problem'}
      </Button>
    </motion.div>
  );
};

export default QuestionCard;
