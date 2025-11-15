import { useLocation, useNavigate } from "react-router-dom";
import { BarChart3, TrendingUp, Calendar as CalendarIcon, Search, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const globalGenreData = [
  { name: "Tech", value: 35, color: "hsl(var(--primary))" },
  { name: "Gaming", value: 25, color: "hsl(var(--chart-2))" },
  { name: "Lifestyle", value: 20, color: "hsl(var(--chart-3))" },
  { name: "Education", value: 12, color: "hsl(var(--chart-4))" },
  { name: "Music", value: 8, color: "hsl(var(--chart-5))" },
];

const sentimentData = [
  { name: "Positive", value: 92, color: "hsl(var(--primary))" },
  { name: "Neutral", value: 6, color: "hsl(var(--muted))" },
  { name: "Negative", value: 2, color: "hsl(var(--destructive))" },
];

const suggestedVideos = [
  {
    title: "Next.js 15 Performance Comparison: Material UI vs Chakra UI",
    thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=450&fit=crop",
    channel: "React Pro",
    url: "https://youtube.com",
  },
  {
    title: "Dark Mode Design: Modern Component Libraries in 2025",
    thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=450&fit=crop",
    channel: "Frontend Masters",
    url: "https://youtube.com",
  },
  {
    title: "React Hooks Performance Deep Dive",
    thumbnail: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop",
    channel: "Code Academy",
    url: "https://youtube.com",
  },
];

const marketingKeywords = [
  "React Hooks Performance",
  "Next.js State Management",
  "MUI vs Chakra UI",
  "Dark Mode Components",
  "Frontend React Frameworks",
];

export default function Analytics() {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDate, endDate, region } = location.state || {};
  const hasFilters = startDate && endDate && region;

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

      {/* Trend Prediction Section - Shows at top when filters are applied */}
      {hasFilters && (
        <Card className="glass p-8 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                Trend Strategy for {region}
              </h2>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarIcon className="w-4 h-4" />
                <span>
                  Forecast Period: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="glass border-border"
            >
              <Search className="w-4 h-4 mr-2" />
              Change Filters
            </Button>
          </div>

          {/* Predicted Core Trend */}
          <div className="pt-4">
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">Predicted Core Trend</h3>
            <p className="text-4xl font-bold text-primary">Technology & Future Gadgets</p>
          </div>

          {/* Detailed Strategy */}
          <div>
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">Detailed Strategy</h3>
            <p className="text-foreground leading-relaxed">
              Focus on Frontend React Frameworks using the Next.js platform. Specifically, videos comparing 
              component library performance (e.g., Material UI vs. Chakra UI) in a dark-mode theme are predicted 
              to see peak engagement. Content should emphasize practical comparisons, performance metrics, and 
              real-world implementation examples to maximize viewer retention and engagement.
            </p>
          </div>

          {/* Predicted Audience Sentiment */}
          <div>
            <h3 className="text-lg font-semibold text-muted-foreground mb-4">Predicted Audience Sentiment</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Suggested YouTube Videos */}
          <div>
            <h3 className="text-lg font-semibold text-muted-foreground mb-4">Suggested Existing YouTube Videos</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suggestedVideos.map((video, index) => (
                <a
                  key={index}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass rounded-lg overflow-hidden hover:shadow-glow transition-smooth group"
                >
                  <div className="aspect-video relative overflow-hidden">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
                    />
                    <div className="absolute inset-0 bg-background/0 group-hover:bg-background/10 transition-smooth flex items-center justify-center">
                      <ExternalLink className="w-6 h-6 text-primary-foreground opacity-0 group-hover:opacity-100 transition-smooth" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-foreground mb-1 line-clamp-2">{video.title}</h4>
                    <p className="text-sm text-muted-foreground">{video.channel}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Marketing Insights */}
          <div>
            <h3 className="text-lg font-semibold text-muted-foreground mb-4">Marketing Insights</h3>
            <div className="flex flex-wrap gap-2">
              {marketingKeywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-4 py-2 glass rounded-full text-sm font-medium text-foreground border border-border"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Default Global Genre Trends Section */}
      <Card className="glass p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Near Term Global Genre Trends</h2>
          <p className="text-muted-foreground">Next 30 Days</p>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={globalGenreData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {globalGenreData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-foreground leading-relaxed">
            Based on global historical data, the most dominant content genres for the next 30 days are predicted 
            to be <span className="font-semibold text-primary">Tech</span> and <span className="font-semibold text-primary">Gaming</span>. 
            Use the filters on the Dashboard to dive into specific regions and timeframes for more detailed insights.
          </p>
        </div>
      </Card>
    </div>
  );
}
