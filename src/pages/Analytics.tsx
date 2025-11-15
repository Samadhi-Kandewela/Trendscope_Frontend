import { useLocation } from "react-router-dom";
import { BarChart3, TrendingUp, Users, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function Analytics() {
  const location = useLocation();
  const { startDate, endDate, region } = location.state || {};

  return (
    <div className="min-h-screen p-8 space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
          <BarChart3 className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Track your content performance</p>
        </div>
      </div>

      {startDate && endDate && region && (
        <Card className="glass p-6">
          <h3 className="text-lg font-semibold text-foreground mb-2">Forecast Parameters</h3>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <div>
              <span className="font-medium">Start:</span> {new Date(startDate).toLocaleDateString()}
            </div>
            <div>
              <span className="font-medium">End:</span> {new Date(endDate).toLocaleDateString()}
            </div>
            <div>
              <span className="font-medium">Region:</span> {region}
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Eye, label: "Total Views", value: "12.5M", change: "+15%" },
          { icon: Users, label: "Subscribers", value: "45.2K", change: "+8%" },
          { icon: TrendingUp, label: "Engagement Rate", value: "8.7%", change: "+2.3%" },
          { icon: BarChart3, label: "Avg. Watch Time", value: "12m 34s", change: "+5%" },
        ].map((stat, index) => (
          <Card key={index} className="glass p-6">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium text-green-400">{stat.change}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
          </Card>
        ))}
      </div>

      <Card className="glass p-8">
        <h3 className="text-xl font-semibold text-foreground mb-4">Performance Overview</h3>
        <div className="h-64 flex items-center justify-center text-muted-foreground">
          Chart visualization coming soon
        </div>
      </Card>
    </div>
  );
}
