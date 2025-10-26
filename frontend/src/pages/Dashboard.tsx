import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PlayCircle, BookOpen, LogOut, Settings, TrendingUp, GraduationCap, Clock, Award, Search, Filter, Calendar, Star, ArrowUpDown } from "lucide-react";
import FloatingHeader from "@/components/FloatingHeader";
import { motion } from "framer-motion";
import { SessionCard } from "@/components/SessionCard";
import { PerformanceChart } from "@/components/PerformanceChart";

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
  
  // Filtering and search state
  const [searchQuery, setSearchQuery] = useState("");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("date-desc");
  const [showAllSessions, setShowAllSessions] = useState(true);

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

  // Filtering and sorting logic
  const getFilteredAndSortedSessions = () => {
    let filtered = [...sessions];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(session =>
        session.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Score filter
    if (scoreFilter !== "all") {
      filtered = filtered.filter(session => {
        if (!session.overall_score) return false;
        switch (scoreFilter) {
          case "high": return session.overall_score >= 80;
          case "medium": return session.overall_score >= 60 && session.overall_score < 80;
          case "low": return session.overall_score < 60;
          default: return true;
        }
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(session => session.status === statusFilter);
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case "today":
          filterDate.setHours(0, 0, 0, 0);
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case "year":
          filterDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      
      filtered = filtered.filter(session => 
        new Date(session.created_at) >= filterDate
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "date-asc":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "score-desc":
          return (b.overall_score || 0) - (a.overall_score || 0);
        case "score-asc":
          return (a.overall_score || 0) - (b.overall_score || 0);
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredSessions = getFilteredAndSortedSessions();
  const displayedSessions = showAllSessions ? filteredSessions : filteredSessions.slice(0, 3);

  return (
    <div className="min-h-screen bg-background pb-12">
      <FloatingHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate("/")}>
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
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground font-medium">
                Welcome back! Track your progress and start a new practice session.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="lg" onClick={() => navigate("/classes")} className="rounded-full">
                <BookOpen className="mr-2 h-5 w-5" />
                Add New Class
              </Button>
              <Button size="lg" onClick={() => navigate("/session/new")} className="rounded-full">
                <PlayCircle className="mr-2 h-5 w-5" />
                Start New Session
              </Button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-display font-semibold">Total Sessions</CardTitle>
                <History className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">{sessions.length}</div>
                <p className="text-xs text-muted-foreground font-medium">
                  Practice sessions completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-display font-semibold">Average Score</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {sessions.filter(s => s.overall_score !== null).length > 0
                    ? Math.round(
                        sessions
                          .filter(s => s.overall_score !== null)
                          .reduce((acc, s) => acc + (s.overall_score || 0), 0) /
                          sessions.filter(s => s.overall_score !== null).length
                      )
                    : 0}%
                </div>
                <p className="text-xs text-muted-foreground font-medium">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  Across all sessions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-display font-semibold">Completed Sessions</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-display font-bold">
                  {sessions.filter(s => s.status === "completed").length}
                </div>
                <p className="text-xs text-muted-foreground font-medium">
                  Successfully finished
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Chart */}
          {!isLoading && <PerformanceChart />}

          {/* All Sessions */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-display font-bold">Practice Sessions</h2>
                <p className="text-sm text-muted-foreground font-medium">
                  {showAllSessions ? `All sessions (${filteredSessions.length})` : `Recent sessions (${filteredSessions.length} total)`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowAllSessions(!showAllSessions)} 
                  className="rounded-full"
                >
                  {showAllSessions ? "Show Recent" : "View All"}
                </Button>
                <Button variant="outline" onClick={() => navigate("/classes")} className="rounded-full">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Classes
                </Button>
              </div>
            </div>

            {/* Filters */}
            {showAllSessions && (
              <Card className="mb-6 p-4 shadow-card">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search sessions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 rounded-full"
                    />
                  </div>

                  {/* Score Filter */}
                  <Select value={scoreFilter} onValueChange={setScoreFilter}>
                    <SelectTrigger className="rounded-full">
                      <SelectValue placeholder="Filter by score" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Scores</SelectItem>
                      <SelectItem value="high">High (80%+)</SelectItem>
                      <SelectItem value="medium">Medium (60-79%)</SelectItem>
                      <SelectItem value="low">Low (&lt;60%)</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Status Filter */}
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="rounded-full">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="recording">Recording</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Date Filter */}
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="rounded-full">
                      <SelectValue placeholder="Filter by date" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Sort */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="rounded-full">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date-desc">Newest First</SelectItem>
                      <SelectItem value="date-asc">Oldest First</SelectItem>
                      <SelectItem value="score-desc">Highest Score</SelectItem>
                      <SelectItem value="score-asc">Lowest Score</SelectItem>
                      <SelectItem value="title-asc">Title A-Z</SelectItem>
                      <SelectItem value="title-desc">Title Z-A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Active Filters */}
                {(searchQuery || scoreFilter !== "all" || statusFilter !== "all" || dateFilter !== "all") && (
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t">
                    <span className="text-sm text-muted-foreground font-medium">Active filters:</span>
                    {searchQuery && (
                      <Badge variant="secondary" className="rounded-full">
                        Search: "{searchQuery}"
                      </Badge>
                    )}
                    {scoreFilter !== "all" && (
                      <Badge variant="secondary" className="rounded-full">
                        Score: {scoreFilter}
                      </Badge>
                    )}
                    {statusFilter !== "all" && (
                      <Badge variant="secondary" className="rounded-full">
                        Status: {statusFilter}
                      </Badge>
                    )}
                    {dateFilter !== "all" && (
                      <Badge variant="secondary" className="rounded-full">
                        Date: {dateFilter}
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("");
                        setScoreFilter("all");
                        setStatusFilter("all");
                        setDateFilter("all");
                      }}
                      className="text-xs rounded-full"
                    >
                      Clear all
                    </Button>
                  </div>
                )}
              </Card>
            )}

            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground font-medium">Loading sessions...</div>
            ) : filteredSessions.length === 0 ? (
              <Card className="p-12 text-center shadow-card">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-2">
                    {searchQuery || scoreFilter !== "all" || statusFilter !== "all" || dateFilter !== "all" 
                      ? "No sessions match your filters" 
                      : "No sessions yet"}
                  </h3>
                  <p className="text-muted-foreground mb-6 font-medium">
                    {searchQuery || scoreFilter !== "all" || statusFilter !== "all" || dateFilter !== "all"
                      ? "Try adjusting your filters to see more sessions"
                      : "Start your first practice session to get AI-powered feedback"}
                  </p>
                  <Button onClick={() => navigate("/session/new")} className="rounded-full">
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Create Your First Session
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {displayedSessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    onClick={() => navigate(`/results/${session.id}`)}
                  />
                ))}
              </div>
            )}

            {/* Show More/Less Button */}
            {filteredSessions.length > 3 && (
              <div className="text-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowAllSessions(!showAllSessions)}
                  className="rounded-full"
                >
                  {showAllSessions 
                    ? `Show Less (${filteredSessions.length - 3} hidden)` 
                    : `Show All Sessions (${filteredSessions.length - 3} more)`
                  }
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

function History(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

export default Dashboard;
