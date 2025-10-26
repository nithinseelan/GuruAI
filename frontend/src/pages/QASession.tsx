import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { QASession as QASessionComponent } from '@/components/QASession';
import { toast } from 'sonner';

interface SessionData {
  id: string;
  title: string;
  status: string;
  user_id: string;
  class_id: string | null;
  created_at: string;
}

const QASession = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchSession();
  }, [id]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const fetchSession = async () => {
    if (!id) return;

    try {
      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setSession(data);
    } catch (error: any) {
      toast.error("Failed to load session");
      navigate("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQASessionComplete = async () => {
    if (!id) return;
    
    try {
      // Don't overwrite the real AI feedback!
      // The session was already processed with real scores during recording
      // Just update the status to completed
      
      const { error } = await supabase
        .from("sessions")
        .update({
          status: "completed"
        })
        .eq("id", id);

      if (error) throw error;

      toast.success("Session completed!", {
        description: "Great job! Viewing your results...",
      });

      // Navigate to results page
      setTimeout(() => {
        navigate(`/results/${id}`);
      }, 1500);
    } catch (error: any) {
      console.error("Failed to complete session:", error);
      toast.error("Failed to complete session");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground font-medium">Loading Q&A session...</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <QASessionComponent
      sessionId={id!}
      onComplete={handleQASessionComplete}
    />
  );
};

export default QASession;
