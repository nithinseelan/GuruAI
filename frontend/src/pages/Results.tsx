import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Award, TrendingUp, Clock, Target, Download, Share2, PlayCircle, MessageSquare } from "lucide-react";
import FloatingHeader from "@/components/FloatingHeader";
import { ScoreCard } from "@/components/ScoreCard";
import { QuestionCard } from "@/components/QuestionCard";

interface SessionData {
  id: string;
  title: string;
  overall_score: number;
  clarity_score: number;
  engagement_score: number;
  pacing_score: number;
  structure_score: number;
  responses_score: number | null;
  feedback_positive: string[];
  feedback_improve: string[];
  student_questions: any;
  practice_questions: any; // AI-generated questions for Q&A practice
  transcript?: string; // Transcript of what was said in the lecture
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
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">Session Results</h1>
              <p className="text-muted-foreground">{session.title}</p>
              <div className="flex items-center gap-3 mt-2">
                <Badge>Completed</Badge>
                <span className="text-sm text-muted-foreground">
                  {new Date(session.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Overall Score */}
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-6 h-6 text-primary" />
                Overall Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-8">
                <div>
                  <div className="text-6xl font-bold text-primary">{session.overall_score}%</div>
                  <p className="text-sm text-muted-foreground mt-2">Overall Score</p>
                </div>
                <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div>
                    <div className="text-2xl font-bold">{session.clarity_score}%</div>
                    <p className="text-xs text-muted-foreground">Clarity</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{session.engagement_score}%</div>
                    <p className="text-xs text-muted-foreground">Engagement</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{session.pacing_score}%</div>
                    <p className="text-xs text-muted-foreground">Pacing</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{session.structure_score}%</div>
                    <p className="text-xs text-muted-foreground">Structure</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{session.responses_score || 'N/A'}%</div>
                    <p className="text-xs text-muted-foreground">Responses</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Score Breakdown */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Detailed Scores</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <ScoreCard
                title="Clarity"
                score={session.clarity_score}
                icon={Target}
                description="How clearly you explained concepts"
              />
              <ScoreCard
                title="Engagement"
                score={session.engagement_score}
                icon={TrendingUp}
                description="Student attention and interaction"
              />
              <ScoreCard
                title="Pacing"
                score={session.pacing_score}
                icon={Clock}
                description="Speed and rhythm of delivery"
              />
              <ScoreCard
                title="Structure"
                score={session.structure_score}
                icon={Award}
                description="Organization of content"
              />
              <ScoreCard
                title="Responses"
                score={session.responses_score}
                icon={MessageSquare}
                description="Quality of Q&A responses"
              />
            </div>
          </div>

          {/* Feedback Tabs */}
          <Tabs defaultValue="strengths" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="strengths">Strengths</TabsTrigger>
              <TabsTrigger value="improvements">Improvements</TabsTrigger>
              <TabsTrigger value="transcript">Transcript</TabsTrigger>
              <TabsTrigger value="questions">Practice Questions</TabsTrigger>
            </TabsList>

            <TabsContent value="strengths" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>What You Did Well</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {session.feedback_positive.map((strength, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-green-700 dark:text-green-300 text-sm">✓</span>
                        </div>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="improvements" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Areas for Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {session.feedback_improve.map((improvement, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                          <span className="text-amber-700 dark:text-amber-300 text-sm">!</span>
                        </div>
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="transcript" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Lecture Transcript</CardTitle>
                  <CardDescription>
                    What you said during your lecture session
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {session.transcript ? (
                    <div className="bg-muted/50 rounded-lg p-4">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {session.transcript}
                      </p>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-muted-foreground">
                      <p>No transcript available for this session.</p>
                      <p className="text-xs mt-2">
                        Transcripts are generated automatically when you record a lecture.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="questions" className="space-y-4">
              {session.practice_questions && session.practice_questions.length > 0 ? (
                <div className="grid gap-4">
                  {session.practice_questions.map((qa: any, index: number) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                        <CardDescription className="text-base">{qa.question}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Badge variant="outline" className="mb-2">
                            {qa.type || 'Question'}
                          </Badge>
                          <Badge variant="secondary" className="ml-2">
                            {qa.difficulty || 'intermediate'}
                          </Badge>
                        </div>
                        
                        {qa.user_answer ? (
                          <div className="bg-muted/50 rounded-lg p-4 border-l-4 border-primary">
                            <p className="text-sm font-medium mb-2 text-primary">Your Answer:</p>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                              {qa.user_answer}
                            </p>
                          </div>
                        ) : (
                          <div className="bg-muted/30 rounded-lg p-4 border-l-4 border-muted">
                            <p className="text-sm text-muted-foreground italic">
                              This question was skipped during the Q&A session.
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No practice questions were generated for this session.</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Practice questions are generated automatically when you complete a recording.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-center pt-4">
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
            <Button onClick={() => navigate("/session/new")}>
              <PlayCircle className="w-4 h-4 mr-2" />
              Start New Session
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Results;
