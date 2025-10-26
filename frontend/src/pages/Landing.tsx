import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { GraduationCap, Brain, Target, TrendingUp, Video, MessageSquare, BarChart3, Sparkles, ArrowRight, CheckCircle2, Award, Zap, Star, Upload, Play, LineChart, Trophy } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";
import flowStep1 from "@/assets/flow-step-1.jpg";
import flowStep2 from "@/assets/flow-step-2.jpg";
import flowStep3 from "@/assets/flow-step-3.jpg";
import flowStep4 from "@/assets/flow-step-4.jpg";
import { motion, useScroll, useTransform } from "framer-motion";
import FloatingHeader from "@/components/FloatingHeader";
import { useRef } from "react";

const Landing = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);

  const features = [
    {
      icon: Brain,
      title: "AI Analysis",
      description: "Advanced AI evaluates your delivery, tone, and content structure in real-time",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Video,
      title: "Safe Practice",
      description: "Practice freely without judgment in a supportive environment designed for growth",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: MessageSquare,
      title: "Student Q&A",
      description: "Simulate real classroom interactions with AI-generated student questions",
      gradient: "from-green-500 to-emerald-500"
    },
    {
      icon: BarChart3,
      title: "Track Growth",
      description: "Detailed analytics show your improvement across multiple teaching dimensions",
      gradient: "from-orange-500 to-red-500"
    }
  ];


  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Floating Navigation */}
      <FloatingHeader>
        <div className="flex items-center justify-between">
          <motion.div 
            className="flex items-center gap-3"
            whileHover={{ scale: 1.02 }}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg bg-gradient-primary bg-clip-text text-transparent">
              Guru AI
            </span>
          </motion.div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/auth")}
              className="rounded-full font-medium"
            >
              Sign In
            </Button>
            <Button
              size="sm"
              onClick={() => navigate("/auth")}
              className="rounded-full font-semibold"
            >
              Get Started
            </Button>
          </div>
        </div>
      </FloatingHeader>

      {/* Hero Section */}
      <motion.section 
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative pt-32 pb-24 overflow-hidden"
      >
        {/* Background with parallax */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        
        {/* Animated gradient orbs */}
        <motion.div
          className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/30 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-gradient-to-l from-secondary/30 to-primary/30 rounded-full blur-3xl"
          animate={{
            x: [0, -80, 0],
            y: [0, 80, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        <div className="relative container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="text-center"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 mb-8 backdrop-blur-sm"
              >
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-primary">Powered by AwesomeDragons</span>
              </motion.div>
              
              {/* Headline */}
              <h1 className="text-6xl md:text-7xl lg:text-[110px] font-display font-bold mb-8 leading-[0.9] tracking-tight">
                <motion.span 
                  className="inline-block bg-gradient-to-br from-primary via-primary to-accent bg-clip-text text-transparent"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                >
                  Elevate
                </motion.span>
                <br />
                <motion.span 
                  className="inline-block text-foreground"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                >
                  Your Teaching
                </motion.span>
              </h1>
              
              <motion.p 
                className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed font-medium"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
              >
                AI-powered feedback from a student's perspective.
                <br />
                <span className="text-foreground font-display font-semibold">
                  Practice, improve, inspire.
                </span>
              </motion.p>

              {/* CTA Buttons */}
              <motion.div 
                className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.6 }}
              >
                <motion.div 
                  whileHover={{ scale: 1.05, y: -2 }} 
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    size="lg"
                    className="text-base font-semibold px-8 py-7 shadow-lg hover:shadow-xl transition-all rounded-full group"
                    onClick={() => navigate("/auth")}
                  >
                    Start Practicing Free
                    <motion.div
                      className="inline-block ml-2"
                      initial={{ x: 0 }}
                      whileHover={{ x: 5 }}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </motion.div>
                  </Button>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05, y: -2 }} 
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-base font-semibold px-8 py-7 border-2 rounded-full backdrop-blur-sm"
                    onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    See How It Works
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section id="features" className="py-32 relative">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="text-center mb-20"
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 mb-6 backdrop-blur-sm"
              whileHover={{ scale: 1.05 }}
            >
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Core Features</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 tracking-tight">
              Built for{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Excellence
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
              Everything you need to become an exceptional educator
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Card className="p-8 bg-gradient-card border-border/50 shadow-lg hover:shadow-2xl transition-all h-full group relative overflow-hidden">
                    {/* Gradient overlay on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                    
                    <div className="relative">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg`}>
                        <feature.icon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-2xl font-display font-bold mb-3 group-hover:text-primary transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-lg font-medium">
                        {feature.description}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section - Vertical Flow */}
      <section className="py-32 relative bg-gradient-subtle overflow-hidden">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="text-center mb-24"
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 mb-6 backdrop-blur-sm"
              whileHover={{ scale: 1.05 }}
            >
              <Target className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Simple Process</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 tracking-tight">
              How It{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Works
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
              From upload to mastery in four simple steps
            </p>
          </motion.div>

          {/* Vertical Flow Steps */}
          <div className="max-w-6xl mx-auto space-y-32">
            {[
              {
                step: "01",
                icon: Upload,
                title: "Upload Content",
                description: "Share your lesson plan, slides, or teaching material with our platform. Our AI instantly processes your content to understand your teaching objectives.",
                gradient: "from-blue-500 to-cyan-500",
                image: flowStep1,
                align: "left"
              },
              {
                step: "02",
                icon: Play,
                title: "Practice Teaching",
                description: "Deliver your lesson to our AI-powered virtual student. Get real-time responses and questions just like a real classroom experience.",
                gradient: "from-purple-500 to-pink-500",
                image: flowStep2,
                align: "right"
              },
              {
                step: "03",
                icon: LineChart,
                title: "Get Feedback",
                description: "Receive comprehensive AI analysis of your delivery, pacing, clarity, and engagement. See exactly where you excel and where to improve.",
                gradient: "from-green-500 to-emerald-500",
                image: flowStep3,
                align: "left"
              },
              {
                step: "04",
                icon: Trophy,
                title: "Improve & Grow",
                description: "Track your progress over time with detailed analytics. Watch your teaching skills improve session after session with measurable results.",
                gradient: "from-orange-500 to-red-500",
                image: flowStep4,
                align: "right"
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 100 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className={`flex flex-col ${item.align === 'right' ? 'md:flex-row-reverse' : 'md:flex-row'} gap-12 items-center relative`}
              >

                {/* Content */}
                <motion.div 
                  className="flex-1"
                  whileHover={{ x: item.align === 'left' ? 10 : -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mb-6 shadow-lg md:hidden`}>
                    <item.icon className="w-8 h-8 text-white" />
                  </div>
                  
                  <div className={`hidden md:flex w-20 h-20 rounded-3xl bg-gradient-to-br ${item.gradient} items-center justify-center mb-8 shadow-elegant`}>
                    <item.icon className="w-10 h-10 text-white" />
                  </div>

                  <h3 className="text-4xl md:text-5xl font-display font-bold mb-4 tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl font-medium">
                    {item.description}
                  </p>
                </motion.div>

                {/* Image */}
                <motion.div 
                  className="flex-1"
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.05, rotate: item.align === 'left' ? 2 : -2 }}
                    transition={{ duration: 0.3 }}
                    className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50"
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-20`} />
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-auto relative z-10"
                    />
                  </motion.div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Connecting Line */}
        <div className="absolute left-1/2 top-1/4 bottom-0 w-[2px] bg-gradient-to-b from-primary/20 via-accent/20 to-primary/20 hidden lg:block" />
      </section>

      {/* Dashboard Preview Section */}
      <section className="py-32 relative overflow-hidden">
        <motion.div
          className="absolute inset-0 opacity-5"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          style={{
            backgroundImage: "radial-gradient(circle, hsl(var(--primary)) 1px, transparent 1px)",
            backgroundSize: "50px 50px"
          }}
        />

        <div className="container mx-auto px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-20"
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 mb-6 backdrop-blur-sm"
              whileHover={{ scale: 1.05 }}
            >
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Powerful Dashboard</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-display font-bold mb-6 tracking-tight">
              Your Teaching{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Command Center
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
              Everything you need to track, analyze, and improve your teaching in one beautiful interface
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-7xl mx-auto"
          >
            <Card className="p-8 md:p-12 bg-gradient-card border-border/50 shadow-2xl relative overflow-hidden">
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
              
              <div className="relative z-10">
                <div className="grid md:grid-cols-3 gap-8 mb-12">
                  {[
                    {
                      icon: Video,
                      title: "Practice Sessions",
                      description: "Record and review all your practice sessions"
                    },
                    {
                      icon: Brain,
                      title: "AI Insights",
                      description: "Get personalized recommendations to improve"
                    },
                    {
                      icon: TrendingUp,
                      title: "Progress Tracking",
                      description: "See your growth with detailed analytics"
                    }
                  ].map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="text-center"
                    >
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-primary mb-4 shadow-lg">
                        <feature.icon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-xl font-display font-bold mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground">
                        {feature.description}
                      </p>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl overflow-hidden shadow-elegant border border-border/50"
                >
                  <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                    <div className="text-center p-8">
                    <div className="inline-block mb-6">
                      <GraduationCap className="w-24 h-24 text-primary/40" />
                    </div>
                      <h3 className="text-3xl font-display font-bold mb-4">
                        Experience the Dashboard
                      </h3>
                      <p className="text-lg text-muted-foreground mb-6 max-w-md mx-auto">
                        Sign up to access your personalized teaching dashboard and start your journey to excellence
                      </p>
                      <Button
                        size="lg"
                        onClick={() => navigate("/auth")}
                        className="font-semibold rounded-full"
                      >
                        Get Started Free
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <Card className="max-w-5xl mx-auto p-16 md:p-20 text-center bg-gradient-to-br from-primary via-primary to-accent shadow-2xl relative overflow-hidden">
              {/* Animated background elements */}
              <motion.div
                className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"
                animate={{
                  scale: [1, 1.3, 1],
                  x: [0, 50, 0],
                  y: [0, -50, 0],
                }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <motion.div
                className="absolute bottom-0 left-0 w-80 h-80 bg-white/10 rounded-full blur-3xl"
                animate={{
                  scale: [1, 1.2, 1],
                  x: [0, -30, 0],
                  y: [0, 30, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              <div className="relative z-10">
                <GraduationCap className="w-20 h-20 text-white mx-auto mb-8" />
                
                <h2 className="text-5xl md:text-6xl font-display font-bold mb-8 text-white tracking-tight">
                  Ready to Level Up?
                </h2>
                <p className="text-xl md:text-2xl text-white/90 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
                  Join thousands of educators transforming their teaching.
                  Start your journey today - completely free.
                </p>
                <motion.div 
                  whileHover={{ scale: 1.05, y: -2 }} 
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    size="lg"
                    variant="secondary"
                    className="text-lg font-bold px-10 py-8 rounded-full shadow-xl hover:shadow-2xl"
                    onClick={() => navigate("/auth")}
                  >
                    Start Your First Session
                    <ArrowRight className="ml-2 w-6 h-6" />
                  </Button>
                </motion.div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg bg-gradient-primary bg-clip-text text-transparent">
                Guru AI
              </span>
            </div>
            <p className="text-muted-foreground text-center font-medium">
              © 2025 Guru AI. Empowering teachers worldwide.
            </p>
            <div className="flex gap-8 text-sm font-medium">
              <button className="text-muted-foreground hover:text-primary transition-colors">
                Privacy
              </button>
              <button className="text-muted-foreground hover:text-primary transition-colors">
                Terms
              </button>
              <button className="text-muted-foreground hover:text-primary transition-colors">
                Contact
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
