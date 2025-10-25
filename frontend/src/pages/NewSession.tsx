import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Play } from "lucide-react";
import FloatingHeader from "@/components/FloatingHeader";
import { motion } from "framer-motion";

interface Class {
  id: string;
  name: string;
  subject: string;
}

const NewSession = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    class_id: "",
  });

  useEffect(() => {
    checkAuth();
    fetchClasses();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const fetchClasses = async () => {
    try {
      const { data, error } = await supabase
        .from("classes")
        .select("id, name, subject")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setClasses(data || []);
    } catch (error: any) {
      toast.error("Failed to load classes");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Create a mock completed session with AI feedback
      const mockFeedback = {
        overall_score: Math.floor(Math.random() * 30) + 70, // 70-100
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

      const { data, error } = await supabase
        .from("sessions")
        .insert([
          {
            user_id: session.user.id,
            title: formData.title,
            class_id: formData.class_id || null,
            status: "completed",
            ...mockFeedback,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast.success("Practice session created!");
      navigate(`/results/${data.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to create session");
    } finally {
      setIsLoading(false);
    }
  };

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
              New Practice Session
            </h1>
            <p className="text-xs text-muted-foreground font-medium">Set up your lecture practice</p>
          </div>
        </div>
      </FloatingHeader>

      <main className="container mx-auto px-6 py-8 mt-8">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="text-2xl font-display font-bold">Session Details</CardTitle>
                <CardDescription className="font-medium">
                  Configure your practice session. Once started, you'll be able to present your
                  material and receive AI feedback.
                </CardDescription>
              </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Session Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Introduction to Photosynthesis"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Give your practice session a descriptive name
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="class">Select Class (Optional)</Label>
                  <Select
                    value={formData.class_id}
                    onValueChange={(value) => setFormData({ ...formData, class_id: value === "none" ? "" : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No class</SelectItem>
                      {classes.map((classItem) => (
                        <SelectItem key={classItem.id} value={classItem.id}>
                          {classItem.name} - {classItem.subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {classes.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      You haven't created any classes yet.{" "}
                      <button
                        type="button"
                        onClick={() => navigate("/classes")}
                        className="text-primary hover:underline"
                      >
                        Add a class
                      </button>
                    </p>
                  )}
                </div>

                <div className="bg-muted/50 rounded-lg p-6 space-y-3">
                  <h3 className="font-display font-bold text-lg">What happens next?</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground font-medium">
                    <li className="flex items-start gap-2">
                      <span className="text-primary font-bold">1.</span>
                      <span>Present your lecture material (slides, notes, or verbal explanation)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary font-bold">2.</span>
                      <span>AI analyzes your delivery, pacing, and clarity</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary font-bold">3.</span>
                      <span>Answer student questions generated by AI</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary font-bold">4.</span>
                      <span>Receive comprehensive feedback and scores</span>
                    </li>
                  </ul>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate("/dashboard")}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1 font-semibold" disabled={isLoading}>
                    {isLoading ? (
                      "Creating..."
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Start Session
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card className="mt-6 bg-gradient-secondary shadow-card">
              <CardContent className="p-6">
                <p className="text-sm text-foreground/80 font-medium">
                  <strong>Note:</strong> This is an MVP simulation. In the full version, you'll be
                  able to record video, upload slides, and interact with the AI in real-time during
                  your presentation.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default NewSession;
