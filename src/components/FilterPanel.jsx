
import React from 'react';
import { motion } from 'framer-motion';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FilterPanel = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const topics = [
    'Number Theory', 'Algebra', 'Geometry', 'Combinatorics', 
    'Probability', 'Graph Theory', 'Calculus', 'Linear Algebra'
  ];

  const difficulties = ['Easy', 'Medium', 'Hard', 'Pro'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 20 }}
        className="absolute right-0 top-0 h-full w-80 bg-gray-900 border-l border-white/10 p-6 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Filters
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Topics */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Topics</h3>
            <div className="space-y-2">
              {topics.map((topic) => (
                <label key={topic} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-white/20" />
                  <span className="text-sm">{topic}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Difficulty</h3>
            <div className="space-y-2">
              {difficulties.map((difficulty) => (
                <label key={difficulty} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-white/20" />
                  <span className="text-sm">{difficulty}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Status</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" className="rounded border-white/20" />
                <span className="text-sm">Solved</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" className="rounded border-white/20" />
                <span className="text-sm">Attempted</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="checkbox" className="rounded border-white/20" />
                <span className="text-sm">Not Attempted</span>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600">
            Apply Filters
          </Button>
          <Button variant="outline" className="w-full border-white/20">
            Clear All
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default FilterPanel;
