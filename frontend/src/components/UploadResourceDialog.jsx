
import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Upload, DollarSign, BrainCircuit, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const UploadResourceDialog = ({ onUploadSuccess }) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [numQuestions, setNumQuestions] = useState([5]);
  const { toast } = useToast();

  const difficultyMultipliers = {
    Easy: 1,
    Medium: 1.5,
    Hard: 2.5,
    Pro: 4,
  };

  const reward = useMemo(() => {
    const baseReward = 2; // points per question
    const multiplier = difficultyMultipliers[difficulty] || 1;
    return Math.ceil(numQuestions[0] * baseReward * multiplier);
  }, [numQuestions, difficulty]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !file) {
      toast({
        title: 'Validation Error',
        description: 'Please provide a title and select a file to upload.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Prepare the post data according to backend requirements
      const postData = {
        title: title.trim(),
        content: (description || title).trim(),
        category: 'discussion',
        tags: [difficulty.toLowerCase(), `${numQuestions[0]}-questions`],
        // The backend will add the author ID from the auth token
      };

      console.log('Creating post with data:', postData);
      
      // Call the onUploadSuccess callback with the post data
      const result = await onUploadSuccess(postData);
      console.log('Post creation result:', result);

      toast({
        title: '🎉 Post Created!',
        description: 'Your post has been shared with the community!',
      });
      
      // Reset form and close dialog
      setOpen(false);
      setTitle('');
      setDescription('');
      setFile(null);
      setDifficulty('Medium');
      setNumQuestions([5]);
    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: 'Error',
        description: 'Failed to create post. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Upload className="w-5 h-5 mr-2" />
          Upload Your Solution
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] glass-effect border-white/10">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BrainCircuit className="text-purple-400" />
            Share Your Knowledge
          </DialogTitle>
          <DialogDescription>
            Upload your solution or resource to help the community and earn rewards.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Advanced Geometry Proofs" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short summary of your resource" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="file">File (PDF or Image)</Label>
            <Input id="file" type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files[0])} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="difficulty">Difficulty Level</Label>
            <Select onValueChange={setDifficulty} defaultValue={difficulty}>
              <SelectTrigger>
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Easy">Easy</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Hard">Hard</SelectItem>
                <SelectItem value="Pro">Pro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Number of Questions ({numQuestions[0]})</Label>
            <Slider
              value={numQuestions}
              onValueChange={setNumQuestions}
              max={20}
              min={1}
              step={1}
            />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-4 p-4 rounded-lg bg-green-500/20 text-center"
          >
            <p className="text-sm font-medium text-green-300">Potential Reward</p>
            <div className="flex items-center justify-center gap-2 text-2xl font-bold text-green-400">
              <DollarSign className="w-6 h-6" />
              <span>{reward} Points</span>
            </div>
          </motion.div>
        </form>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit} className="w-full">
            <Upload className="mr-2 h-4 w-4" />
            Upload & Claim Reward
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadResourceDialog;
