import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, X, HelpCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const ProblemUploadForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'medium',
    topics: [],
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ],
    solution: {
      explanation: '',
      steps: ['']
    },
    hints: [''],
    tags: []
  });
  
  const [currentTopic, setCurrentTopic] = useState('');
  const [currentTag, setCurrentTag] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSolutionChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      solution: {
        ...prev.solution,
        [field]: value
      }
    }));
  };

  const handleOptionChange = (index, field, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = {
      ...newOptions[index],
      [field]: field === 'isCorrect' ? value === 'true' : value
    };
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, { text: '', isCorrect: false }]
      }));
    }
  };

  const removeOption = (index) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData(prev => ({
        ...prev,
        options: newOptions
      }));
    }
  };

  const addTopic = () => {
    if (currentTopic.trim() && formData.topics.length < 5) {
      setFormData(prev => ({
        ...prev,
        topics: [...prev.topics, currentTopic.trim()]
      }));
      setCurrentTopic('');
    }
  };

  const removeTopic = (index) => {
    const newTopics = formData.topics.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      topics: newTopics
    }));
  };

  const addHint = () => {
    setFormData(prev => ({
      ...prev,
      hints: [...prev.hints, '']
    }));
  };

  const updateHint = (index, value) => {
    const newHints = [...formData.hints];
    newHints[index] = value;
    setFormData(prev => ({
      ...prev,
      hints: newHints
    }));
  };

  const removeHint = (index) => {
    const newHints = formData.hints.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      hints: newHints
    }));
  };

  const addTag = () => {
    if (currentTag.trim() && formData.tags.length < 10) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim().toLowerCase()]
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (index) => {
    const newTags = formData.tags.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      tags: newTags
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.title.trim() || !formData.description.trim()) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    if (formData.options.filter(opt => opt.text.trim()).length < 2) {
      toast({
        title: 'Error',
        description: 'Please provide at least 2 options',
        variant: 'destructive'
      });
      return;
    }

    if (!formData.options.some(opt => opt.isCorrect)) {
      toast({
        title: 'Error',
        description: 'Please mark at least one option as correct',
        variant: 'destructive'
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Prepare the data for submission
      const submissionData = {
        ...formData,
        options: formData.options.filter(opt => opt.text.trim()),
        hints: formData.hints.filter(hint => hint.trim()),
        solution: {
          ...formData.solution,
          steps: formData.solution.steps.filter(step => step.trim())
        }
      };

      const response = await fetch('/api/practice/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(submissionData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit question');
      }

      toast({
        title: 'Success!',
        description: 'Your question has been submitted for review.',
        variant: 'default'
      });

      if (onSuccess) {
        onSuccess(data.question);
      } else {
        navigate('/practice');
      }
    } catch (error) {
      console.error('Error submitting question:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit question',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Submit a New Problem</CardTitle>
        <CardDescription>
          Share your math problem with the community. All submissions will be reviewed before being published.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Problem Title */}
          <div>
            <Label htmlFor="title">
              Problem Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter a clear and concise title"
              required
            />
            <p className="text-sm text-muted-foreground mt-1">
              Example: "Pythagorean Theorem Application"
            </p>
          </div>

          {/* Problem Description */}
          <div>
            <Label htmlFor="description">
              Problem Statement <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the problem in detail. You can use LaTeX for mathematical notation."
              rows={5}
              required
            />
          </div>

          {/* Difficulty Level */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="difficulty">Difficulty Level</Label>
              <Select
                value={formData.difficulty}
                onValueChange={(value) => 
                  setFormData(prev => ({ ...prev, difficulty: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Topics */}
            <div>
              <div className="flex items-center justify-between">
                <Label>Topics</Label>
                <span className="text-sm text-muted-foreground">
                  {formData.topics.length}/5
                </span>
              </div>
              <div className="flex gap-2">
                <Input
                  value={currentTopic}
                  onChange={(e) => setCurrentTopic(e.target.value)}
                  placeholder="e.g., Algebra, Geometry"
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic())}
                  disabled={formData.topics.length >= 5}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addTopic}
                  disabled={!currentTopic.trim() || formData.topics.length >= 5}
                >
                  Add
                </Button>
              </div>
              {formData.topics.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.topics.map((topic, index) => (
                    <div
                      key={index}
                      className="flex items-center bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm"
                    >
                      {topic}
                      <button
                        type="button"
                        onClick={() => removeTopic(index)}
                        className="ml-1 text-muted-foreground hover:text-foreground"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Options */}
          <div>
            <div className="flex items-center justify-between">
              <Label>Answer Options</Label>
              <span className="text-sm text-muted-foreground">
                {formData.options.length}/6
              </span>
            </div>
            <div className="space-y-3 mt-2">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Input
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1"
                  />
                  <Select
                    value={option.isCorrect.toString()}
                    onValueChange={(value) => handleOptionChange(index, 'isCorrect', value === 'true')}
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Correct</SelectItem>
                      <SelectItem value="false">Incorrect</SelectItem>
                    </SelectContent>
                  </Select>
                  {formData.options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(index)}
                      className="text-destructive"
                    >
                      <X size={16} />
                    </Button>
                  )}
                </div>
              ))}
              {formData.options.length < 6 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                  className="mt-2"
                >
                  <Plus size={16} className="mr-2" /> Add Option
                </Button>
              )}
            </div>
          </div>

          {/* Solution */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Label>Solution</Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Provide a detailed explanation of how to solve this problem</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Textarea
              value={formData.solution.explanation}
              onChange={(e) => handleSolutionChange('explanation', e.target.value)}
              placeholder="Explain the solution in detail. You can use LaTeX for mathematical notation."
              rows={5}
              required
            />
            
            <div className="mt-4">
              <Label>Solution Steps</Label>
              {formData.solution.steps.map((step, index) => (
                <div key={index} className="flex gap-2 mt-2">
                  <span className="text-sm text-muted-foreground mt-2">{index + 1}.</span>
                  <Textarea
                    value={step}
                    onChange={(e) => {
                      const newSteps = [...formData.solution.steps];
                      newSteps[index] = e.target.value;
                      handleSolutionChange('steps', newSteps);
                    }}
                    placeholder={`Step ${index + 1}`}
                    className="flex-1"
                  />
                  {formData.solution.steps.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const newSteps = formData.solution.steps.filter((_, i) => i !== index);
                        handleSolutionChange('steps', newSteps);
                      }}
                      className="text-destructive self-start mt-2"
                    >
                      <X size={16} />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleSolutionChange('steps', [...formData.solution.steps, ''])}
                className="mt-2"
              >
                <Plus size={16} className="mr-2" /> Add Step
              </Button>
            </div>
          </div>

          {/* Hints */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Hints (Optional)</Label>
              <span className="text-sm text-muted-foreground">
                {formData.hints.length}/5
              </span>
            </div>
            <div className="space-y-2">
              {formData.hints.map((hint, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={hint}
                    onChange={(e) => updateHint(index, e.target.value)}
                    placeholder={`Hint ${index + 1}`}
                  />
                  {formData.hints.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeHint(index)}
                      className="text-destructive"
                    >
                      <X size={16} />
                    </Button>
                  )}
                </div>
              ))}
              {formData.hints.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addHint}
                  className="mt-2"
                >
                  <Plus size={16} className="mr-2" /> Add Hint
                </Button>
              )}
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Tags (Optional)</Label>
              <span className="text-sm text-muted-foreground">
                {formData.tags.length}/10
              </span>
            </div>
            <div className="flex gap-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                placeholder="e.g., algebra, geometry"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                disabled={formData.tags.length >= 10}
              />
              <Button
                type="button"
                variant="outline"
                onClick={addTag}
                disabled={!currentTag.trim() || formData.tags.length >= 10}
              >
                Add
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, index) => (
                  <div
                    key={index}
                    className="flex items-center bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(index)}
                      className="ml-1 text-muted-foreground hover:text-foreground"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/practice')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Problem'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ProblemUploadForm;
