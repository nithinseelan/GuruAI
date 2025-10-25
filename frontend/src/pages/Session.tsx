import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  Info, 
  Presentation, 
  Sparkles, 
  MessageSquare,
  CheckCircle2,
  Loader2
} from "lucide-react";
import FloatingHeader from "@/components/FloatingHeader";
import LocalMediaEmbedded from "@/components/LocalMediaEmbedded";
import { motion } from "framer-motion";

interface SessionData {
  id: string;
  title: string;
  status: string;
  class_id: string | null;
  created_at: string;
}

const Session = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [presentationStarted, setPresentationStarted] = useState(false);
  const [processingResults, setProcessingResults] = useState(false);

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

  const handlePresentationStart = async () => {
    if (!id) return;
    
    try {
      // Update session status to recording
      const { error } = await supabase
        .from("sessions")
        .update({ status: "recording" })
        .eq("id", id);

      if (error) throw error;
      
      setPresentationStarted(true);
      toast.success("Presentation started!", {
        description: "AI is now analyzing your delivery in real-time",
      });
    } catch (error: any) {
      console.error("Failed to update session status:", error);
      toast.error("Failed to start recording");
    }
  };

  const handlePresentationEnd = async () => {
    if (!id) return;
    
    setProcessingResults(true);
    
    try {
      // Update session status to completed and add mock AI feedback
      const mockFeedback = {
        overall_score: Math.floor(Math.random() * 30) + 70,
        clarity_score: Math.floor(Math.random() * 30) + 70,
        engagement_score: Math.floor(Math.random() * 30) + 70,
        pacing_score: Math.floor(Math.random() * 30) + 70,
        structure_score: Math.floor(Math.random() * 30) + 70,
        feedback_positive: [
          "Clear explanation of key concepts",
          "Good use of examples to illustrate points",
          "Maintained steady pacing throughout",
          "Effective use of vocal variety",
        ],
        feedback_improve: [
          "Could incorporate more student engagement questions",
          "Consider adding visual aids for complex topics",
          "Try to make more eye contact with the camera",
        ],
        student_questions: [
          {
            question: "Can you explain the concept again in simpler terms?",
            teacher_answer: "Let me break that down step by step...",
            ai_review: "Good clarification, provided concrete examples",
          },
          {
            question: "How does this relate to real-world applications?",
            teacher_answer: "Great question! In real life, you might see this when...",
            ai_review: "Excellent connection to practical use cases",
          },
          {
            question: "What should I focus on for the test?",
            teacher_answer: "The main concepts to remember are...",
            ai_review: "Clear guidance, helped prioritize study topics",
          },
        ],
      };

      const { error } = await supabase
        .from("sessions")
        .update({
          status: "completed",
          ...mockFeedback,
        })
        .eq("id", id);

      if (error) throw error;

      toast.success("Session completed!", {
        description: "Processing your results...",
      });

      // Navigate to results page
      setTimeout(() => {
        navigate(`/results/${id}`);
      }, 1500);
    } catch (error: any) {
      console.error("Failed to complete session:", error);
      toast.error("Failed to complete session");
      setProcessingResults(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground font-medium">Loading session...</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

  if (processingResults) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6 max-w-md"
        >
          <div className="relative">
            <div className="w-20 h-20 mx-auto bg-gradient-primary rounded-full flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-white animate-pulse" />
            </div>
            <div className="absolute inset-0 w-20 h-20 mx-auto bg-gradient-primary rounded-full animate-ping opacity-20" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-bold">Processing Your Session</h2>
            <p className="text-muted-foreground">
              Our AI is analyzing your presentation and generating personalized feedback...
            </p>
          </div>
          <div className="flex justify-center gap-1">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1, delay: 0 }}
              className="w-2 h-2 rounded-full bg-primary"
            />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
              className="w-2 h-2 rounded-full bg-primary"
            />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
              className="w-2 h-2 rounded-full bg-primary"
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <FloatingHeader>
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate("/dashboard")} 
              className="rounded-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            <div>
              <h1 className="text-xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                {session.title}
              </h1>
              <p className="text-xs text-muted-foreground font-medium">
                Live Practice Session
              </p>
            </div>
          </div>
          <Badge variant={presentationStarted ? "default" : "secondary"} className="rounded-full text-xs px-3 py-1">
            {presentationStarted ? (
              <>
                <span className="w-1.5 h-1.5 bg-white rounded-full mr-1.5 animate-pulse" />
                Recording
              </>
            ) : (
              "Ready"
            )}
          </Badge>
        </div>
      </FloatingHeader>

      <main className="container mx-auto px-6 py-8 mt-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Main Content Grid */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left: Video Interface (9 columns) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-9 space-y-6"
            >
              <div>
                <h2 className="text-3xl font-display font-bold mb-2">Practice Room</h2>
                <p className="text-muted-foreground font-medium">
                  Present your lecture just like you would in a real classroom
                </p>
              </div>
              
              <LocalMediaEmbedded
                sessionId={id!}
                onPresentationStart={handlePresentationStart}
                onPresentationEnd={handlePresentationEnd}
              />
            </motion.div>

            {/* Right: Instructions & Info (3 columns) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-3 space-y-4"
            >
              {/* Instructions Card */}
              <Card className="shadow-medium border-0 bg-gradient-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Info className="w-5 h-5 text-primary" />
                    How It Works
                  </CardTitle>
                  <CardDescription className="text-xs font-medium">
                    Follow these steps for a great practice session
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 bg-gradient-primary rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                      1
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-semibold text-xs flex items-center gap-1.5">
                        <Presentation className="w-3.5 h-3.5" />
                        Set Up Your Materials
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Upload your slides (PDF) or present without them
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 bg-gradient-primary rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                      2
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-semibold text-xs flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Start Presenting
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Click "Start Presenting" and teach as you normally would
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 bg-gradient-primary rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                      3
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-semibold text-xs flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        Answer Questions
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        After your lecture, AI will generate student questions
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 bg-gradient-primary rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                      4
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-semibold text-xs flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Get Feedback
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Review AI analysis and scores to improve
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tips Card */}
              <Card className="shadow-medium border-0 bg-gradient-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">💡 Pro Tips</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-primary text-base shrink-0">→</span>
                    <p className="text-xs text-muted-foreground">
                      Speak clearly and at a natural pace
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary text-base shrink-0">→</span>
                    <p className="text-xs text-muted-foreground">
                      Make eye contact with the camera
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary text-base shrink-0">→</span>
                    <p className="text-xs text-muted-foreground">
                      Use the arrow keys to navigate slides
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-primary text-base shrink-0">→</span>
                    <p className="text-xs text-muted-foreground">
                      Treat this like a real classroom
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Session Info */}
              <Card className="shadow-medium border-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Session Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Session ID</span>
                    <span className="font-mono text-xs">{session.id.slice(0, 8)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant="outline" className="text-xs">
                      {presentationStarted ? "In Progress" : "Ready"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span className="text-xs">
                      {new Date(session.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Session;
