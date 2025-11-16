import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, BarChart3, Search, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Landing = () => {
  const features = [
    {
      icon: TrendingUp,
      title: "Dashboard",
      description: "Forecast your next viral hit with AI-powered predictions",
    },
    {
      icon: BarChart3,
      title: "Analytics",
      description: "Analyze trends and dominant genres across regions",
    },
    {
      icon: Search,
      title: "Explorer",
      description: "Discover high-volume keywords and competitive insights",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-20 pb-16 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            TrendScope
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            AI-Powered Content Strategy Platform for Creators
          </p>
          <p className="text-lg text-muted-foreground/80 max-w-xl mx-auto">
            Predict trends, discover keywords, and create content that resonates with your audience
          </p>
          <Link to="/dashboard">
            <Button size="lg" className="gap-2 mt-4">
              Get Started
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {features.map((feature) => (
            <Card key={feature.title} className="glass border-border/40 hover:border-primary/50 transition-all duration-300">
              <CardContent className="pt-6">
                <feature.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Landing;
