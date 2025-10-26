import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Eye } from "lucide-react";

interface SessionCardProps {
  session: {
    id: string;
    title: string;
    overall_score: number | null;
    created_at: string;
    status: string;
  };
  onClick: () => void;
}

export const SessionCard = ({ session, onClick }: SessionCardProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "recording":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "draft":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) {
      return "text-green-600 dark:text-green-400";
    } else if (score >= 60) {
      return "text-yellow-600 dark:text-yellow-400";
    } else {
      return "text-red-600 dark:text-red-400";
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="cursor-pointer hover:shadow-medium transition-all"
        onClick={onClick}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg font-display font-bold">{session.title}</CardTitle>
            <Badge className={getStatusColor(session.status)}>
              {session.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {new Date(session.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            {session.overall_score !== null && (
              <div className={`text-2xl font-display font-bold ${getScoreColor(session.overall_score)}`}>
                {session.overall_score}%
              </div>
            )}
          </div>
          
          {/* Review Button */}
          <div className="mt-4 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              className="rounded-full text-xs"
            >
              <Eye className="w-3 h-3 mr-1" />
              Review
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

