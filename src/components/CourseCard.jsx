
import React from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Users, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const CourseCard = ({ title, instructor, duration, rating, students, image }) => {
  const { toast } = useToast();

  const handleCourseClick = () => {
    toast({
      title: "🚧 Course Access Coming Soon!",
      description: "Video course functionality isn't implemented yet—but don't worry! You can request it in your next prompt! 🚀",
    });
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
      className="glass-effect rounded-2xl overflow-hidden hover:shadow-2xl transition-shadow duration-300"
    >
      <div className="relative aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
        <img  className="w-full h-full object-cover" alt={title} src="https://images.unsplash.com/photo-1595872018818-97555653a011" />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
          <Button
            size="lg"
            className="bg-white/20 backdrop-blur-sm hover:bg-white/30"
            onClick={handleCourseClick}
          >
            <Play className="w-6 h-6 mr-2" />
            Preview
          </Button>
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2 text-white">{title}</h3>
        <p className="text-gray-400 mb-4">by {instructor}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-sm text-gray-300">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              <span>{duration}</span>
            </div>
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              <span>{students}</span>
            </div>
          </div>
          
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-400 mr-1" />
            <span className="text-sm font-medium">{rating}</span>
          </div>
        </div>
        
        <Button 
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          onClick={handleCourseClick}
        >
          Enroll Now
        </Button>
      </div>
    </motion.div>
  );
};

export default CourseCard;
