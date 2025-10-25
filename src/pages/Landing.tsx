import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Brain, Target, TrendingUp } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Feedback",
      description: "Get intelligent insights on your teaching delivery from a student's perspective"
    },
    {
      icon: Target,
      title: "Practice Sessions",
      description: "Record and review your lectures in a safe, supportive environment"
    },
    {
      icon: GraduationCap,
      title: "Student Simulation",
      description: "Answer AI-generated student questions to refine your explanations"
    },
    {
      icon: TrendingUp,
      title: "Track Progress",
      description: "Monitor improvement across clarity, engagement, pacing, and more"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        <div className="absolute inset-0 bg-gradient-hero opacity-60" />
        
        <div className="relative container mx-auto px-6 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
              Guru AI
            </h1>
            <p className="text-xl md:text-2xl text-foreground/80 mb-8">
              Your AI Lecture Coach for Confident Teaching
            </p>
            <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
              Practice your lectures, get instant feedback, and refine your teaching skills 
              with AI-powered insights from a student's perspective.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="text-lg px-8 py-6 shadow-medium hover:shadow-soft transition-all"
                onClick={() => navigate("/auth")}
              >
                Get Started Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 border-2"
                onClick={() => navigate("/auth")}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 animate-slide-up">
            <h2 className="text-4xl font-bold mb-4">Perfect Your Teaching Practice</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Build confidence and improve your delivery with comprehensive AI feedback
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="p-6 bg-gradient-card border-border/50 shadow-card hover:shadow-soft transition-all duration-300 hover:-translate-y-1 animate-scale-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <Card className="max-w-4xl mx-auto p-12 text-center bg-gradient-primary shadow-medium">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              Ready to Transform Your Teaching?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join educators who are building confidence and mastering their craft
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="text-lg px-8 py-6"
              onClick={() => navigate("/auth")}
            >
              Start Your First Practice Session
            </Button>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© 2025 Guru AI. Empowering teachers, one practice session at a time.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
