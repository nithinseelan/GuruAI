import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

interface ChartData {
  date: string;
  score: number;
}

export const PerformanceChart = () => {
  const [data, setData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    try {
      const { data: sessions, error } = await supabase
        .from("sessions")
        .select("overall_score, created_at")
        .eq("status", "completed")
        .not("overall_score", "is", null)
        .order("created_at", { ascending: true });

      if (error) throw error;

      const chartData = sessions?.map((session) => ({
        date: new Date(session.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        score: session.overall_score || 0,
      })) || [];

      setData(chartData);
    } catch (error) {
      console.error("Error fetching chart data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
        <CardTitle className="font-display font-bold">Performance Over Time</CardTitle>
        <CardDescription className="font-medium">Loading chart data...</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <p className="text-muted-foreground font-medium">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
        <CardTitle className="font-display font-bold">Performance Over Time</CardTitle>
        <CardDescription className="font-medium">Track your progress across sessions</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <p className="text-muted-foreground font-medium">
            Complete more sessions to see your performance trends
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display font-bold">Performance Over Time</CardTitle>
        <CardDescription className="font-medium">Your score progression across completed sessions</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="date"
              className="text-xs font-display font-medium"
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis
              domain={[0, 100]}
              className="text-xs font-display font-medium"
              stroke="hsl(var(--muted-foreground))"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                fontFamily: "Space Grotesk, system-ui, sans-serif",
                fontWeight: "500",
                fontSize: "14px",
                boxShadow: "0 8px 32px -8px hsl(145 35% 45% / 0.18)",
              }}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{ fill: "hsl(var(--primary))", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

