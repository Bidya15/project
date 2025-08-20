import React, { useState, useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Clock, Award, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';

const ProblemViewer = ({ problem, onClose, onComplete, reviewMode = false }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(problem?.timeLimit || 30 * 60); // 30 minutes default
  const { token } = useAuth();
  const { toast } = useToast();

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Timer effect - only run in problem-solving mode
  useEffect(() => {
    if (reviewMode) return;
    
    if (timeLeft <= 0) {
      // Time's up! Auto-submit or handle timeout
      if (onComplete) onComplete(false);
      return;
    }
    
    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [timeLeft, reviewMode, onComplete]);

  const handleSubmit = async () => {
    if (selectedOption === null) {
      // Show error or alert to select an option
      toast({
        title: 'Please select an answer',
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Submit the answer to the backend
      const response = await axios.post(
        '/api/practice/submit',
        {
          questionId: problem._id,
          selectedOption: selectedOption
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        const isCorrect = response.data.isCorrect;
        
        setResult({
          isCorrect,
          correctAnswer: problem.options.find(opt => opt.isCorrect)?._id || null
        });
        
        // Call the onComplete callback with the result
        if (onComplete) {
          onComplete(isCorrect);
        }
        
        // Show success message
        toast({
          title: isCorrect ? 'Correct! 🎉' : 'Incorrect',
          description: isCorrect 
            ? 'Great job! You got it right.' 
            : 'Check the solution to understand where you went wrong.',
          variant: isCorrect ? 'default' : 'destructive'
        });
      } else {
        throw new Error(response.data.message || 'Failed to submit answer');
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to submit answer. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!problem) return null;

  // If in review mode and solution exists, show solution
  if (reviewMode && problem.solution) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-900 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Solution: {problem.title}</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="p-4 bg-gray-800 rounded-lg">
              <h3 className="text-lg font-semibold text-white mb-3">Problem</h3>
              <p className="text-gray-300 mb-4">{problem.description}</p>
              
              <div className="space-y-3 mb-6">
                <h4 className="text-md font-medium text-white">Options:</h4>
                {problem.options?.map((option) => (
                  <div 
                    key={option._id}
                    className={`p-3 rounded-lg border-2 ${
                      option.isCorrect 
                        ? 'border-green-500 bg-green-500/10' 
                        : problem.solution.userAnswer === option._id 
                          ? 'border-red-500 bg-red-500/10'
                          : 'border-gray-700'
                    }`}
                  >
                    <p className="text-gray-200">
                      {option.text} 
                      {option.isCorrect && ' ✓'}
                    </p>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 p-4 bg-gray-700/50 rounded-lg">
                <h4 className="text-md font-semibold text-white mb-2">Solution Explanation</h4>
                <p className="text-gray-200 mb-4">{problem.solution.explanation}</p>
                
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-gray-300">Steps to solve:</h5>
                  <ol className="list-decimal list-inside space-y-1 text-gray-300">
                    {problem.solution.steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <Button onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Problem solving mode
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">{problem.title}</h2>
            <p className="text-sm text-gray-400">{problem.topic}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-yellow-400">
              <Award className="w-5 h-5" />
              <span className="font-medium">{problem.points} pts</span>
            </div>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="mb-6 p-4 bg-gray-800 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-gray-400">{problem.topic}</span>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-300">
                Time left: {formatTime(timeLeft)}
              </span>
            </div>
          </div>
          
          <p className="text-gray-300 mb-6">{problem.description}</p>
          
          {problem.imageUrl && (
            <div className="mb-6">
              <img 
                src={problem.imageUrl} 
                alt="Problem diagram" 
                className="max-w-full h-auto rounded"
              />
            </div>
          )}

          <div className="space-y-3 mb-6">
            <h3 className="text-lg font-medium text-white mb-2">Options:</h3>
            {problem.options?.map((option) => (
              <div 
                key={option._id}
                onClick={() => !result && setSelectedOption(option._id)}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                  selectedOption === option._id 
                    ? 'border-blue-500 bg-blue-500/10' 
                    : 'border-gray-700 hover:border-gray-600'
                } ${
                  result && (option.isCorrect 
                    ? 'border-green-500 bg-green-500/10' 
                    : result.correctAnswer === option._id 
                      ? 'border-green-500 bg-green-500/10' 
                      : selectedOption === option._id 
                        ? 'border-red-500 bg-red-500/10' 
                        : 'border-gray-700')
                }`}
              >
                <p className="text-gray-200">{option.text}</p>
              </div>
            ))}
          </div>

          {result && (
            <div className={`p-4 rounded-lg mb-6 ${
              result.isCorrect ? 'bg-green-500/10 border border-green-500' : 'bg-red-500/10 border border-red-500'
            }`}>
              <div className="flex items-center gap-2">
                {result.isCorrect ? (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-400" />
                )}
                <p className={result.isCorrect ? 'text-green-400' : 'text-red-400'}>
                  {result.message}
                </p>
              </div>
              {!result.isCorrect && result.correctAnswer && (
                <p className="mt-2 text-gray-300">
                  The correct answer is: {
                    problem.options.find(opt => opt._id === result.correctAnswer)?.text
                  }
                </p>
              )}
            </div>
          )}

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-400" />
              <span className="text-yellow-400 font-medium">{problem.points} points</span>
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={onClose}
                disabled={isSubmitting}
              >
                {result ? 'Close' : 'Cancel'}
              </Button>
              
              {!result && (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || selectedOption === null}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : 'Submit Answer'}
                </Button>
              )}
              
              {result && (
                <Button onClick={onClose}>
                  Continue
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemViewer;
