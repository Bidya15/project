
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Users, Upload, Filter, FileText, Image, ThumbsUp, MessageSquare, HeartHandshake as Handshake, Eye, X, User } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button.jsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Label } from '@/components/ui/label.jsx';
import { Textarea } from '@/components/ui/textarea.jsx';
import { useToast } from '@/components/ui/use-toast';
import { Link, useNavigate } from 'react-router-dom';
import UploadResourceDialog from '@/components/UploadResourceDialog';
import { useAuth } from '@/contexts/AuthContext';
import * as communityService from '@/services/communityService';

// Format date to a readable string
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const Community = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState('All');
  const [selectedResource, setSelectedResource] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [error, setError] = useState(null);
  const [currentCommentingPost, setCurrentCommentingPost] = useState(null);

  const difficultyLevels = ['All', 'Easy', 'Medium', 'Hard', 'Pro'];

  // Fetch posts when component mounts or filter changes
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        const posts = await communityService.getPosts(filter === 'All' ? '' : filter);
        setResources(posts);
      } catch (error) {
        console.error('Error fetching posts:', error);
        toast({
          title: 'Error',
          description: 'Failed to load community posts',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [filter, toast]);

  // Fetch comments when a resource is selected
  useEffect(() => {
    if (selectedResource?.id) {
      const fetchComments = async () => {
        try {
          setIsLoading(true);
          const response = await communityService.getComments(selectedResource.id);
          
          if (response && response.success && Array.isArray(response.data)) {
            setComments(response.data);
          } else {
            throw new Error('Invalid response format');
          }
        } catch (error) {
          console.error('Error fetching comments:', error);
          toast({
            title: 'Error',
            description: error.response?.data?.message || 'Failed to load comments',
            variant: 'destructive',
          });
          setComments([]);
        } finally {
          setIsLoading(false);
        }
      };

      fetchComments();
    } else {
      // Clear comments if no resource is selected
      setComments([]);
    }
  }, [selectedResource, toast]);

  const handleViewSolution = async (resource) => {
    try {
      setSelectedResource(resource);
      setIsViewerOpen(true);
    } catch (error) {
      console.error('Error preparing solution view:', error);
      toast({
        title: 'Error',
        description: 'Failed to load solution',
        variant: 'destructive',
      });
    }
  };



  const handleComment = async (postId) => {
    if (!newComment.trim() || !postId) {
      toast({
        title: 'Error',
        description: 'Comment text is required',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsSubmittingComment(true);
      
      // Generate a temporary ID for optimistic update
      const tempCommentId = `temp-${Date.now()}`;
      const currentUser = user; // Store user in a local constant
      
      // Optimistic update
      const newCommentObj = {
        _id: tempCommentId,
        content: newComment,
        user: {
          id: currentUser.id,
          username: currentUser.username,
          ...(currentUser.profile && { profile: currentUser.profile })
        },
        createdAt: new Date().toISOString(),
        isOptimistic: true
      };
      
      setComments(prev => [...prev, newCommentObj]);
      setNewComment('');
      
      // Optimistically update the comment count in the resources list
      setResources(prevResources => 
        prevResources.map(resource => 
          resource.id === postId 
            ? { 
                ...resource, 
                comments: (resource.comments || 0) + 1,
                commentsList: [...(resource.commentsList || []), newCommentObj]
              }
            : resource
        )
      );
      
      // API call
      const response = await communityService.addComment(postId, newComment);
      
      if (response && response.success && response.data) {
        // Update with real comment from server
        setComments(prev => 
          prev.map(c => c._id === tempCommentId ? response.data : c)
        );
        
        // Update resources with real comment
        setResources(prevResources => 
          prevResources.map(resource => 
            resource.id === postId 
              ? { 
                  ...resource, 
                  commentsList: [
                    ...(resource.commentsList || []).filter(c => c._id !== tempCommentId),
                    response.data
                  ]
                }
              : resource
          )
        );
        
        toast({
          title: 'Success',
          description: 'Your comment has been added!',
        });
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      
      // Revert optimistic updates on error
      setComments(prev => prev.filter(c => c._id !== tempCommentId));
      setResources(prevResources => 
        prevResources.map(resource => 
          resource.id === postId 
            ? { 
                ...resource, 
                comments: Math.max(0, (resource.comments || 0) - 1),
                commentsList: (resource.commentsList || []).filter(c => c._id !== tempCommentId)
              }
            : resource
        )
      );
      
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to add comment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmittingComment(false);
      setIsCommenting(false);
    }
  };

  // Initialize resources from API with proper error handling and loading states
  const fetchResources = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const posts = await communityService.getPosts();
      if (!Array.isArray(posts)) {
        throw new Error('Invalid response format from server');
      }
      setResources(posts);
    } catch (err) {
      console.error('Error fetching resources:', err);
      setError('Failed to load resources. Please try again later.');
      toast({
        title: 'Error',
        description: 'Failed to load community resources',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const viewResource = (resource) => {
    setSelectedResource(resource);
    setIsViewerOpen(true);
  };

  const handleUploadSuccess = async (postData) => {
    try {
      // Create the post using the community service
      const response = await communityService.createPost(postData);
      
      // Transform the response to match the frontend's expected format
      const newPost = {
        ...response.data,
        id: response.data._id,
        author: user?.username || 'Anonymous',
        authorLevel: 'Medium', // This would come from user profile
        type: 'PDF', // Default type, adjust based on actual content
        likes: 0,
        isLiked: false,
        comments: 0,
        description: postData.content,
        tags: postData.tags || [],
        createdAt: new Date().toISOString()
      };
      
      // Update the resources list with the new post
      setResources(prev => [newPost, ...prev]);
      
      return response.data; // Return the created post data
    } catch (error) {
      console.error('Error creating post:', error);
      throw error; // Re-throw to be handled by the calling component
    }
  };

  const handleLike = async (postId) => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to like posts',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Find the current post to get the current like status
      const currentPost = resources.find(r => r.id === postId);
      if (!currentPost) return;

      // Optimistic update
      setResources(prevResources =>
        prevResources.map(resource =>
          resource.id === postId
            ? {
                ...resource,
                likes: resource.isLiked ? resource.likes - 1 : resource.likes + 1,
                isLiked: !resource.isLiked,
              }
            : resource
        )
      );

      // API call
      const response = await communityService.toggleLike(postId);
      
      if (!response.success) {
        throw new Error(response.message || 'Failed to toggle like');
      }

      // Update with server response
      setResources(prevResources =>
        prevResources.map(resource =>
          resource.id === postId
            ? {
                ...resource,
                likes: response.data.likes,
                isLiked: response.data.isLiked,
              }
            : resource
        )
      );
    } catch (error) {
      console.error('Error toggling like:', error);
      
      // Revert optimistic update on error
      setResources(prevResources =>
        prevResources.map(resource =>
          resource.id === postId
            ? {
                ...resource,
                likes: resource.isLiked ? resource.likes + 1 : resource.likes - 1,
                isLiked: !resource.isLiked,
              }
            : resource
        )
      );
      
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to toggle like. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const closeView = () => {
    setSelectedResource(null);
  };

  const filteredResources = resources.filter(
    (resource) => filter === 'All' || resource.tags.includes(filter.toLowerCase()) || (resource.authorLevel === filter)
  );

  const getLevelColor = (level) => {
    switch (level) {
      case 'Easy': return 'text-green-400 border-green-400/50';
      case 'Medium': return 'text-yellow-400 border-yellow-400/50';
      case 'Hard': return 'text-orange-400 border-orange-400/50';
      case 'Pro': return 'text-red-400 border-red-400/50';
      default: return 'text-gray-400 border-gray-400/50';
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Helmet>
        <title>Community | Mathlymp</title>
        <meta name="description" content="Connect with other math enthusiasts, share solutions, and collaborate on problems." />
      </Helmet>

      {/* Solution Viewer Modal */}
      <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {selectedResource?.title}
            </DialogTitle>
            <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
              <span>Posted by {selectedResource?.author}</span>
              <span>•</span>
              <span>{selectedResource && formatDate(selectedResource.createdAt || new Date())}</span>
            </div>
          </DialogHeader>
          
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-2">Solution</h3>
            <div className="prose prose-invert max-w-none">
              {selectedResource?.content || selectedResource?.description}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Comments ({comments.length})</h3>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => document.getElementById('comment-input')?.focus()}
              >
                Add Comment
              </Button>
            </div>

            <div className="space-y-4 mb-6">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment._id} className="flex gap-3 p-3 bg-gray-800 rounded-lg">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                        <User className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{comment.user?.name || 'Anonymous'}</span>
                        <span className="text-xs text-gray-400">
                          {formatDate(comment.createdAt || new Date())}
                        </span>
                      </div>
                      <p className="text-gray-300 mt-1">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-4">No comments yet. Be the first to comment!</p>
              )}
            </div>

            <div className="mt-6">
              <div className="flex gap-2">
                <Textarea
                  id="comment-input"
                  placeholder="Write a comment..."
                  className="flex-1 bg-gray-800 border-gray-700"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleComment(selectedResource?.id))}
                  disabled={isSubmittingComment}
                />
                <Button 
                  onClick={() => handleComment(selectedResource?.id)}
                  disabled={!newComment.trim() || isSubmittingComment}
                >
                  {isSubmittingComment ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-4">Community Hub</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Share knowledge, upload solutions, and collaborate with peers.
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <div className="glass-effect rounded-2xl p-8 text-center">
            <Handshake className="w-12 h-12 mx-auto mb-4 text-purple-400"/>
            <h2 className="text-2xl font-bold mb-4">Find a Mentor</h2>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Connect with higher-level students for one-on-one help. Get personalized guidance and accelerate your learning.
            </p>
            <Link to="/mentors">
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                Browse Mentors
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4"
        >
          <h2 className="text-3xl font-bold">Shared Solutions</h2>
          <UploadResourceDialog onUploadSuccess={handleUploadSuccess} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-2 p-1 rounded-lg bg-black/20 mb-8 self-start"
        >
          {difficultyLevels.map((level) => (
            <Button
              key={level}
              variant={filter === level ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setFilter(level)}
              className={`transition-all ${filter === level ? 'bg-blue-500' : ''}`}
            >
              {level}
            </Button>
          ))}
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredResources.map((resource, index) => (
            <motion.div
              key={resource.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.4 }}
              className="glass-effect rounded-2xl p-6 flex flex-col"
            >
              <div className="flex-grow">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-white">{resource.title}</h3>
                  {resource.type === 'PDF' ? (
                    <FileText className="w-6 h-6 text-red-400" />
                  ) : (
                    <Image className="w-6 h-6 text-green-400" />
                  )}
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-gray-400">by {resource.author}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 border rounded-full ${getLevelColor(resource.authorLevel)}`}>
                    {resource.authorLevel}
                  </span>
                </div>
                <p className="text-gray-300 text-sm mb-4">{resource.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {resource.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-white/10 rounded-full text-xs text-gray-300">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-auto pt-4 border-t border-white/10 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button onClick={() => handleLike(resource.id)} className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors">
                    <ThumbsUp className="w-4 h-4" />
                    <span className="text-sm">{resource.likes}</span>
                  </button>
                  <button onClick={() => setIsCommenting(true)} className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-sm">{resource.comments}</span>
                  </button>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/20 hover:bg-white/10"
                  onClick={() => viewResource(resource)}
                >
                  View
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
        {filteredResources.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 glass-effect rounded-2xl mt-8"
          >
            <h3 className="text-2xl font-bold">No resources found!</h3>
            <p className="text-gray-400 mt-2">
              Be the first to upload a solution for the {filter} level!
            </p>
          </motion.div>
        )}
      </div>

      {/* Comments Dialog */}
      {isCommenting && (
        <Dialog open={isCommenting} onOpenChange={setIsCommenting}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Comment</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="comment">Your Comment</Label>
                <Input
                  id="comment"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write your comment here..."
                />
              </div>
              <Button onClick={() => handleComment(selectedResource?.id)}>
                Post Comment
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* View Resource Dialog */}
      {selectedResource && (
        <Dialog open={!!selectedResource} onOpenChange={closeView}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{selectedResource.title}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-gray-400">by {selectedResource.author}</span>
                <span className={`text-xs font-medium px-2 py-0.5 border rounded-full ${getLevelColor(selectedResource.authorLevel)}`}>
                  {selectedResource.authorLevel}
                </span>
              </div>
              <p className="text-gray-300 text-sm mb-4">{selectedResource.description}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedResource.tags.map((tag) => (
                  <span key={tag} className="px-2 py-1 bg-white/10 rounded-full text-xs text-gray-300">
                    #{tag}
                  </span>
                ))}
              </div>
              
              {/* Resource Content */}
              {selectedResource.type === 'PDF' ? (
                <div className="bg-white/10 p-4 rounded-lg">
                  <p className="text-gray-300">PDF content will be displayed here</p>
                </div>
              ) : (
                <div className="bg-white/10 p-4 rounded-lg">
                  <p className="text-gray-300">Image content will be displayed here</p>
                </div>
              )}

              {/* Comments Section */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4">Comments</h3>
                <ScrollArea className="h-[400px]">
                  {(comments[selectedResource.id] || []).map((comment) => (
                    <div key={comment.id} className="p-3 border-b border-white/10">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{comment.author}</span>
                            <span className="text-sm text-gray-400">{comment.timestamp}</span>
                          </div>
                          <p className="mt-2 text-gray-300">{comment.text}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
};

export default Community;
