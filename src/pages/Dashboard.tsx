import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, BookOpen, LogOut, Settings, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Session {
  id: string;
  title: string;
  overall_score: number | null;
  created_at: string;
  status: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    checkAuth();
    fetchSessions();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    // Fetch user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", session.user.id)
      .single();

    if (profile) {
      setUserName(profile.full_name);
    }
  };

  const fetchSessions = async () => {
    try {
      const { data, error } = await supabase
        .from("sessions")
        .select("id, title, overall_score, created_at, status")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSessions(data || []);
    } catch (error: any) {
      toast.error("Failed to load sessions");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-primary/10 text-primary";
      case "recording":
        return "bg-secondary/10 text-secondary-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Guru AI
              </h1>
              <p className="text-sm text-muted-foreground">Welcome back, {userName || "Teacher"}!</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/classes")}
              >
                <BookOpen className="w-4 h-4 mr-2" />
                My Classes
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/profile")}
              >
                <Settings className="w-4 h-4 mr-2" />
                Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="shadow-card hover:shadow-soft transition-all">
            <CardHeader className="pb-3">
              <CardDescription>Total Sessions</CardDescription>
              <CardTitle className="text-4xl">{sessions.length}</CardTitle>
            </CardHeader>
          </Card>

          <Card className="shadow-card hover:shadow-soft transition-all">
            <CardHeader className="pb-3">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-4xl">
                {sessions.filter(s => s.status === "completed").length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card className="shadow-card hover:shadow-soft transition-all">
            <CardHeader className="pb-3">
              <CardDescription>Average Score</CardDescription>
              <CardTitle className="text-4xl flex items-center gap-2">
                {sessions.length > 0
                  ? Math.round(
                      sessions
                        .filter(s => s.overall_score !== null)
                        .reduce((acc, s) => acc + (s.overall_score || 0), 0) /
                        sessions.filter(s => s.overall_score !== null).length || 0
                    )
                  : 0}
                <TrendingUp className="w-6 h-6 text-primary" />
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Sessions List */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Practice Sessions</h2>
              <p className="text-muted-foreground">Review your past sessions or start a new one</p>
            </div>
            <Button
              size="lg"
              onClick={() => navigate("/session/new")}
              className="shadow-medium hover:shadow-soft transition-all"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Session
            </Button>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground">Loading sessions...</div>
          ) : sessions.length === 0 ? (
            <Card className="p-12 text-center shadow-card">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No sessions yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start your first practice session to get AI-powered feedback on your teaching
                </p>
                <Button onClick={() => navigate("/session/new")}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Session
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4">
              {sessions.map((session) => (
                <Card
                  key={session.id}
                  className="hover:shadow-soft transition-all cursor-pointer shadow-card"
                  onClick={() => navigate(`/results/${session.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-xl">{session.title}</CardTitle>
                          <Badge className={getStatusColor(session.status)}>
                            {session.status}
                          </Badge>
                        </div>
                        <CardDescription>
                          {new Date(session.created_at).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </CardDescription>
                      </div>
                      {session.overall_score !== null && (
                        <div className="text-right">
                          <div className="text-3xl font-bold text-primary">
                            {session.overall_score}
                          </div>
                          <div className="text-sm text-muted-foreground">Overall Score</div>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
