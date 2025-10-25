import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, TrendingUp, CheckCircle2, AlertCircle, MessageSquare } from "lucide-react";
import FloatingHeader from "@/components/FloatingHeader";
import { motion } from "framer-motion";

interface SessionData {
  id: string;
  title: string;
  overall_score: number;
  clarity_score: number;
  engagement_score: number;
  pacing_score: number;
  structure_score: number;
  feedback_positive: string[];
  feedback_improve: string[];
  student_questions: any;
  created_at: string;
}

const Results = () => {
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (!session) return null;

  const scores = [
    { label: "Clarity", value: session.clarity_score },
    { label: "Engagement", value: session.engagement_score },
    { label: "Pacing", value: session.pacing_score },
    { label: "Structure", value: session.structure_score },
  ];

  return (
    <div className="min-h-screen bg-background pb-12">
      <FloatingHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="rounded-full">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
              Session Results
            </h1>
            <p className="text-xs text-muted-foreground font-medium">
              {new Date(session.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </FloatingHeader>

      <main className="container mx-auto px-6 py-8 mt-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Session Title */}
            <Card className="shadow-medium bg-gradient-card">
              <CardHeader>
                <CardTitle className="text-4xl font-display font-bold">{session.title}</CardTitle>
                <CardDescription className="text-base font-medium">AI Analysis Complete</CardDescription>
              </CardHeader>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {/* Overall Score */}
            <Card className="shadow-medium">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-32 h-32 rounded-full bg-gradient-primary flex items-center justify-center shadow-soft">
                    <div className="text-6xl font-display font-bold text-white">{session.overall_score}</div>
                  </div>
                </div>
                <CardTitle className="text-3xl font-display font-bold">Overall Performance Score</CardTitle>
                <CardDescription className="font-medium">
                  Great work! Here's your comprehensive feedback
                </CardDescription>
              </CardHeader>
          </Card>
          </motion.div>

          {/* All remaining cards with stagger animation */}
          {[
            { key: "scores", content: (
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl font-display font-bold">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Detailed Scores
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {scores.map((score) => (
                    <div key={score.label} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{score.label}</span>
                        <Badge variant="secondary" className="font-bold">{score.value}/100</Badge>
                      </div>
                      <Progress value={score.value} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            )},
            { key: "positive", content: (
              <Card className="shadow-card border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary text-xl font-display font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    Things You Did Well
                  </CardTitle>
                </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {session.feedback_positive.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
                </CardContent>
              </Card>
            )},
            { key: "improve", content: (
              <Card className="shadow-card border-secondary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-secondary-foreground text-xl font-display font-bold">
                    <AlertCircle className="w-5 h-5 text-secondary" />
                    Areas for Improvement
                  </CardTitle>
                </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {session.feedback_improve.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
                </CardContent>
              </Card>
            )},
          ].map((item, index) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
            >
              {item.content}
            </motion.div>
          ))}

          {/* Student Q&A */}
          {session.student_questions && session.student_questions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
            >
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl font-display font-bold">
                    <MessageSquare className="w-5 h-5 text-accent" />
                    Student Questions & Your Responses
                  </CardTitle>
                  <CardDescription className="font-medium">
                    Review how you addressed student questions
                  </CardDescription>
                </CardHeader>
              <CardContent className="space-y-6">
                {session.student_questions.map((qa, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3 bg-muted/30">
                    <div>
                      <p className="font-semibold text-sm text-muted-foreground mb-1">
                        Student Question {index + 1}:
                      </p>
                      <p className="text-foreground">{qa.question}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-muted-foreground mb-1">
                        Your Answer:
                      </p>
                      <p className="text-foreground">{qa.teacher_answer}</p>
                    </div>
                    <div className="bg-accent/10 rounded-md p-3">
                      <p className="font-semibold text-sm text-accent mb-1">AI Review:</p>
                      <p className="text-sm">{qa.ai_review}</p>
                    </div>
                  </div>
                ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.8 }}
          >
            {/* Action Buttons */}
            <div className="flex gap-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => navigate("/session/new")}
            >
              Practice Again
            </Button>
            <Button
              className="flex-1"
              onClick={() => navigate("/dashboard")}
              >
                Back to Dashboard
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Results;
