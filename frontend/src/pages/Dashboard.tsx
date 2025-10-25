import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, BookOpen, LogOut, Settings, TrendingUp, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FloatingHeader from "@/components/FloatingHeader";
import { motion } from "framer-motion";

interface Session {
  id: string;
  title: string;
  overall_score: number | null;
  created_at: string;
  status: string;
  class_id: string | null;
}

interface Class {
  id: string;
  name: string;
  subject: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [selectedClassId, setSelectedClassId] = useState<string>("all");

  useEffect(() => {
    checkAuth();
    fetchData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", session.user.id)
      .single();

    if (profile) {
      setUserName(profile.full_name);
    }
  };

  const fetchData = async () => {
    try {
      const [sessionsResult, classesResult] = await Promise.all([
        supabase
          .from("sessions")
          .select("id, title, overall_score, created_at, status, class_id")
          .order("created_at", { ascending: false }),
        supabase
          .from("classes")
          .select("id, name, subject")
          .order("created_at", { ascending: false }),
      ]);

      if (sessionsResult.error) throw sessionsResult.error;
      if (classesResult.error) throw classesResult.error;

      setSessions(sessionsResult.data || []);
      setClasses(classesResult.data || []);
    } catch (error: any) {
      toast.error("Failed to load data");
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

  const filteredSessions = selectedClassId === "all"
    ? sessions
    : sessions.filter(s => s.class_id === selectedClassId);

  const unclassifiedSessions = sessions.filter(s => !s.class_id);

  const getClassStats = (classId: string | null) => {
    const classSessions = classId === null 
      ? unclassifiedSessions 
      : sessions.filter(s => s.class_id === classId);
    
    const completed = classSessions.filter(s => s.status === "completed");
    const avgScore = completed.length > 0
      ? Math.round(
          completed
            .filter(s => s.overall_score !== null)
            .reduce((acc, s) => acc + (s.overall_score || 0), 0) / completed.length
        )
      : 0;
    
    return { total: classSessions.length, completed: completed.length, avgScore };
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <FloatingHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <GraduationCap className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                Guru AI
              </h1>
              <p className="text-xs text-muted-foreground font-medium">Welcome, {userName || "Teacher"}!</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/classes")}
              className="rounded-full"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Classes
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/profile")}
              className="rounded-full"
            >
              <Settings className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="rounded-full"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </FloatingHeader>

      <main className="container mx-auto px-6 py-8 mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Quick Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="shadow-card hover:shadow-soft transition-all bg-gradient-card">
                <CardHeader className="pb-3">
              <CardDescription>Total Sessions</CardDescription>
                  <CardTitle className="text-5xl font-display font-bold">{sessions.length}</CardTitle>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="shadow-card hover:shadow-soft transition-all bg-gradient-card">
                <CardHeader className="pb-3">
              <CardDescription>Completed</CardDescription>
                  <CardTitle className="text-5xl font-display font-bold">
                    {sessions.filter(s => s.status === "completed").length}
                  </CardTitle>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
              <Card className="shadow-card hover:shadow-soft transition-all bg-gradient-card">
                <CardHeader className="pb-3">
              <CardDescription>Average Score</CardDescription>
                  <CardTitle className="text-5xl font-display font-bold flex items-center gap-2">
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
            </motion.div>
          </div>

          {/* Sessions by Class */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-4xl font-display font-bold mb-2">Practice Sessions</h2>
                <p className="text-muted-foreground font-medium">Filter by class or view all sessions</p>
              </div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  size="lg"
                  onClick={() => navigate("/session/new")}
                  className="shadow-medium hover:shadow-soft transition-all rounded-full font-semibold"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  New Session
                </Button>
              </motion.div>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading sessions...</div>
            ) : (
              <Tabs value={selectedClassId} onValueChange={setSelectedClassId} className="w-full">
                <TabsList className="w-full justify-start mb-6 bg-muted/50 p-1 rounded-full">
                  <TabsTrigger value="all" className="rounded-full">
                    All Sessions ({sessions.length})
                  </TabsTrigger>
                  {classes.map((classItem) => {
                    const stats = getClassStats(classItem.id);
                    return (
                      <TabsTrigger key={classItem.id} value={classItem.id} className="rounded-full">
                        {classItem.name} ({stats.total})
                      </TabsTrigger>
                    );
                  })}
                  {unclassifiedSessions.length > 0 && (
                    <TabsTrigger value="unclassified" className="rounded-full">
                      Unclassified ({unclassifiedSessions.length})
                    </TabsTrigger>
                  )}
                </TabsList>

                <TabsContent value="all">
                  {sessions.length === 0 ? (
                    <Card className="p-12 text-center shadow-card">
                    <div className="max-w-md mx-auto">
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-2xl font-display font-bold mb-2">No sessions yet</h3>
                      <p className="text-muted-foreground mb-6 font-medium">
                        Start your first practice session to get AI-powered feedback
                      </p>
                      <Button onClick={() => navigate("/session/new")} className="font-semibold">
                          <Plus className="w-4 h-4 mr-2" />
                          Create Your First Session
                        </Button>
                      </div>
                    </Card>
                  ) : (
                    <SessionsList sessions={sessions} getStatusColor={getStatusColor} navigate={navigate} />
                  )}
                </TabsContent>

                {classes.map((classItem) => (
                  <TabsContent key={classItem.id} value={classItem.id}>
                    <div className="mb-6">
                      <Card className="bg-gradient-primary text-white shadow-medium">
                        <CardHeader>
                          <CardTitle className="text-3xl font-display font-bold">{classItem.name}</CardTitle>
                          <CardDescription className="text-white/80 font-medium">
                            {classItem.subject}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-3 gap-4">
                            {(() => {
                              const stats = getClassStats(classItem.id);
                              return (
                                <>
                                  <div>
                                    <p className="text-sm text-white/70 font-medium">Total Sessions</p>
                                    <p className="text-3xl font-display font-bold">{stats.total}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-white/70 font-medium">Completed</p>
                                    <p className="text-3xl font-display font-bold">{stats.completed}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-white/70 font-medium">Avg Score</p>
                                    <p className="text-3xl font-display font-bold">{stats.avgScore}</p>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                    <SessionsList 
                      sessions={sessions.filter(s => s.class_id === classItem.id)} 
                      getStatusColor={getStatusColor} 
                      navigate={navigate}
                    />
                  </TabsContent>
                ))}

                {unclassifiedSessions.length > 0 && (
                  <TabsContent value="unclassified">
                    <SessionsList 
                      sessions={unclassifiedSessions} 
                      getStatusColor={getStatusColor} 
                      navigate={navigate}
                    />
                  </TabsContent>
                )}
              </Tabs>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

interface SessionsListProps {
  sessions: Session[];
  getStatusColor: (status: string) => string;
  navigate: (path: string) => void;
}

const SessionsList = ({ sessions, getStatusColor, navigate }: SessionsListProps) => {
  if (sessions.length === 0) {
    return (
      <Card className="p-12 text-center shadow-card">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-display font-bold mb-2">No sessions in this category</h3>
          <p className="text-muted-foreground mb-6 font-medium">
            Create a new session to get started
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-4">
      {sessions.map((session, index) => (
        <motion.div
          key={session.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <Card
            className="hover:shadow-soft transition-all cursor-pointer shadow-card group"
            onClick={() => navigate(`/results/${session.id}`)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <CardTitle className="text-xl font-display font-bold group-hover:text-primary transition-colors">
                      {session.title}
                    </CardTitle>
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
                  <motion.div 
                    className="text-right"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-4xl font-display font-bold text-primary">
                      {session.overall_score}
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">Overall Score</div>
                  </motion.div>
                )}
              </div>
            </CardHeader>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

export default Dashboard;
