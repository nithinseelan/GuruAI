import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuestionCardProps {
  question: {
    id: string;
    question: string;
    teacher_answer: string;
    ai_review: string;
    rating?: string;
  };
}

export const QuestionCard = ({ question }: QuestionCardProps) => {
  const getRatingColor = (rating?: string) => {
    switch (rating) {
      case "excellent":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "good":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "needs improvement":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-base font-semibold">Question</CardTitle>
          {question.rating && (
            <Badge className={getRatingColor(question.rating)}>
              {question.rating}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Student Asked:</p>
          <p className="text-sm">{question.question}</p>
        </div>
        
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Your Answer:</p>
          <p className="text-sm">{question.teacher_answer}</p>
        </div>
        
        <div className="space-y-2 bg-accent/10 rounded-md p-3">
          <p className="text-sm font-semibold text-accent">AI Review:</p>
          <p className="text-sm">{question.ai_review}</p>
        </div>
      </CardContent>
    </Card>
  );
};

