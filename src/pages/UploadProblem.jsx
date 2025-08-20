import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import ProblemUploadForm from '@/components/ProblemUploadForm';

const UploadProblem = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
    }
  }, [isAuthenticated]);

  const handleSuccess = (question) => {
    // Navigate to the practice page or show a success message
    navigate('/practice', { 
      state: { 
        message: 'Your problem has been submitted for review!',
        type: 'success'
      }
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="container max-w-4xl py-12">
        <Card>
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              You need to be signed in to submit a new problem.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive" className={!showLoginPrompt ? 'hidden' : ''}>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Required</AlertTitle>
              <AlertDescription>
                Please sign in or create an account to submit a new problem.
              </AlertDescription>
            </Alert>
            <div className="flex gap-4">
              <Button onClick={() => navigate('/login', { state: { from: '/upload' } })}>
                Sign In
              </Button>
              <Button variant="outline" onClick={() => navigate('/register')}>
                Create Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8">
      <ProblemUploadForm onSuccess={handleSuccess} />
    </div>
  );
};

export default UploadProblem;
