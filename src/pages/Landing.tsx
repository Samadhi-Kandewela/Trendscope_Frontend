import { Button } from "@/components/ui/button";
import trendscopeLogo from "@/img/trendscope-logo.png";
import { ArrowRight, BarChart3, Search, Sparkles, Target, TrendingUp, Zap } from "lucide-react";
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
      {/* Top-right auth buttons (Sign In / Sign Up) */}
      <header className="absolute top-6 left-0 right-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-end items-center gap-3">
            <Link to="/signin">
              <Button size="sm" variant="outline" className="h-10 px-4 text-sm">
                Sign In
              </Button>
            </Link>

            <Link to="/signup">
              <Button size="sm" className="h-10 px-5 text-sm rounded-full bg-gradient-primary text-white shadow-glow">
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </header>
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-24 pb-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-8 animate-fade-in">
            {/* Hero badge removed per request */}
            
            <div className="mx-auto">
              <img
                src={trendscopeLogo}
                alt="TrendScope"
                className="mx-auto h-36 md:h-48 object-contain"
              />
            </div>
            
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

          {/* Stats section removed per request */}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 pb-24">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Everything You Need to Win</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Comprehensive tools designed for modern content creators who want to stay ahead
            </p>
          </div> */}

          {/* <div className="grid md:grid-cols-3 gap-6">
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
          </div> */}

          {/* CTA Section */}
          {/* <div className="glass rounded-2xl p-12 border border-border/40 text-center mt-16 shadow-card">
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
          </div> */}
        </div>
      </section>
    </div>
  );
};

export default Landing;
