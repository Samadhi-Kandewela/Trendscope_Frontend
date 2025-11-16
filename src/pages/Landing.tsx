import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, BarChart3, Search, ArrowRight, Sparkles, Target, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const Landing = () => {
  const features = [
    {
      icon: TrendingUp,
      title: "Forecast Your Next Hit",
      description: "AI-powered predictions to help you create viral content before trends peak",
    },
    {
      icon: BarChart3,
      title: "Deep Trend Analytics",
      description: "Analyze genre dominance and regional patterns with real-time data insights",
    },
    {
      icon: Search,
      title: "Keyword Intelligence",
      description: "Discover high-volume keywords and competitive gaps in your niche",
    },
  ];

  const stats = [
    { icon: Target, value: "92%", label: "Accuracy Rate" },
    { icon: Zap, value: "50K+", label: "Creators Trust Us" },
    { icon: Sparkles, value: "100M+", label: "Views Generated" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-24 pb-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-border/40 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">AI-Powered Content Strategy</span>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold leading-tight">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                TrendScope
              </span>
            </h1>
            
            <p className="text-2xl md:text-3xl text-foreground/90 font-medium max-w-3xl mx-auto">
              Predict Trends. Create Smarter. Grow Faster.
            </p>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Stop guessing what content will perform. Use data-driven insights to forecast viral trends, 
              discover winning keywords, and dominate your niche.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Link to="/dashboard">
                <Button size="lg" className="gap-2 px-8 h-12 text-base shadow-glow">
                  Start Forecasting
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/analytics">
                <Button size="lg" variant="outline" className="gap-2 px-8 h-12 text-base border-border/40 hover:border-primary/50">
                  View Analytics Demo
                  <BarChart3 className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="glass rounded-2xl p-6 border border-border/40 text-center hover:border-primary/50 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 pb-24">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Everything You Need to Win</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Comprehensive tools designed for modern content creators who want to stay ahead
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="glass rounded-2xl p-8 border border-border/40 hover:border-primary/50 transition-all duration-300 hover-scale animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="glass rounded-2xl p-12 border border-border/40 text-center mt-16 shadow-card">
            <div className="max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to Dominate Your Niche?</h2>
              <p className="text-muted-foreground text-lg">
                Join thousands of creators who are already using data to create viral content
              </p>
              <Link to="/dashboard">
                <Button size="lg" className="gap-2 px-10 h-14 text-lg shadow-glow mt-4">
                  Get Started Now
                  <ArrowRight className="h-6 w-6" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
