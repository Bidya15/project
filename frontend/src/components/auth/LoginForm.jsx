import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '../ui/use-toast';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FaGoogle, FaGithub } from 'react-icons/fa';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState(null);
  const [isAccountLocked, setIsAccountLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState(0);
  const { signIn, loginWithGoogle, loginWithGithub } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    let timer;
    if (isAccountLocked && lockoutTime > 0) {
      timer = setInterval(() => {
        setLockoutTime((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsAccountLocked(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isAccountLocked, lockoutTime]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await signIn(formData.email, formData.password);
      toast({
        title: "Login successful",
        description: "You have been logged in successfully.",
      });
      navigate(from, { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response) {
        const { status, data } = error.response;
        
        if (status === 401) {
          setRemainingAttempts(data.remainingAttempts);
          setError(data.message || 'Invalid email or password');
          
          if (data.isLocked) {
            setIsAccountLocked(true);
            setLockoutTime(Math.ceil(data.lockoutTime / 1000)); // Convert to seconds
          }
        } else if (status === 400) {
          setError(data.message || 'Validation error. Please check your input.');
        } else if (status === 429) {
          setIsAccountLocked(true);
          setLockoutTime(Math.ceil(data.lockoutTime / 1000));
          setError('Too many failed login attempts. Account temporarily locked.');
        } else {
          setError('An unexpected error occurred. Please try again later.');
        }
      } else {
        setError('Network error. Please check your connection and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Format time in MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-center">
            Sign in to continue to MathOlymp
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
                {error}
                {remainingAttempts !== null && remainingAttempts > 0 && (
                  <div className="mt-1 text-red-600">
                    {remainingAttempts} attempt{remainingAttempts !== 1 ? 's' : ''} remaining.
                  </div>
                )}
                {isAccountLocked && lockoutTime > 0 && (
                  <div className="mt-1 font-medium">
                    Time remaining: {formatTime(lockoutTime)}
                  </div>
                )}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading || isAccountLocked}
                className={error && !formData.email ? 'border-red-500' : ''}
                required
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link 
                  to="/forgot-password" 
                  className="text-sm font-medium text-primary hover:underline"
                  tabIndex={isLoading ? -1 : 0}
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading || isAccountLocked}
                className={error && !formData.password ? 'border-red-500' : ''}
                required
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                disabled={isLoading || isAccountLocked}
              />
              <label 
                htmlFor="remember-me" 
                className="text-sm font-medium text-gray-700"
              >
                Remember me
              </label>
            </div>
          </CardContent>
          
          <CardFooter className="flex flex-col space-y-4">
            <Button 
              type="submit" 
              className="w-full"
              disabled={isLoading || isAccountLocked}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : 'Sign In'}
            </Button>
            
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 w-full">
              <Button 
                variant="outline" 
                type="button"
                onClick={loginWithGoogle}
                disabled={isLoading || isAccountLocked}
                className="flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
              >
                <FaGoogle className="h-4 w-4 text-red-500" />
                Google
              </Button>
              <Button 
                variant="outline" 
                type="button"
                onClick={loginWithGithub}
                disabled={isLoading || isAccountLocked}
                className="flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
              >
                <FaGithub className="h-4 w-4" />
                GitHub
              </Button>
            </div>
            
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link 
                to="/register" 
                className="font-medium text-primary hover:underline"
                tabIndex={isLoading || isAccountLocked ? -1 : 0}
              >
                Sign up
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default LoginForm;