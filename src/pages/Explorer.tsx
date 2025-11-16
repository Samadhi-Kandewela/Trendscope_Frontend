import { useState } from "react";
import { Search, Copy, ArrowUpDown, ExternalLink, Flame } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

// Mock data
const keywordsData = [
  { keyword: "best AI tools for creators", volume: "45K", competition: "Low", velocity: "High" },
  { keyword: "free video editing AI", volume: "38K", competition: "Medium", velocity: "High" },
  { keyword: "midjourney vs dall-e 2026", volume: "29K", competition: "Low", velocity: "Very High" },
  { keyword: "AI scriptwriting tools", volume: "22K", competition: "Low", velocity: "Medium" },
  { keyword: "youtube automation with AI", volume: "18K", competition: "Medium", velocity: "High" },
];

const trendingTags = [
  "ai tools 2026",
  "youtube seo",
  "content creation",
  "viral videos",
  "ai productivity",
  "creator economy",
  "video marketing",
  "social media trends",
];

const relatedQuestions = [
  "How will AI change video editing in 2026?",
  "What is the best free AI tool for scriptwriting?",
  "Is Midjourney still worth it in 2026?",
  "Top 5 new AI tools released this quarter",
  "How to use AI for YouTube SEO?",
];

const topVideos = [
  {
    thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=300&h=200&fit=crop",
    title: "I Tested 10 New AI Tools & Found 3 Must-Haves",
    views: "5.1M Views",
    summary: "Review of free & paid tools focusing on workflow integration and time-saving features.",
    tags: ["ai tools", "productivity apps", "must have 2026", "🔥 viral"],
    insight: "Published 5 days ago. High Velocity — ideal for 'early adopter' audience.",
  },
  {
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=300&h=200&fit=crop",
    title: "The End of Copywriting? Using GPT-5 for Scripts",
    views: "890K Views",
    summary: "Breakdown of how LLMs replace junior copywriters for scriptwriting.",
    tags: ["copywriting", "ai", "gpt-5", "script writing", "llm"],
    insight: "Published 3 weeks ago. Strong long-tail performance with stable engagement.",
  },
  {
    thumbnail: "https://images.unsplash.com/photo-1675271591814-ad8e6b0c7b6e?w=300&h=200&fit=crop",
    title: "AI Content Creation: Complete Beginner's Guide 2026",
    views: "1.2M Views",
    summary: "Step-by-step tutorial covering ChatGPT, Midjourney, and Descript for full video production.",
    tags: ["ai tutorial", "beginner friendly", "content creation", "workflow"],
    insight: "Published 2 weeks ago. Evergreen content with consistent daily views.",
  },
];

export default function Explorer() {
  const [searchQuery, setSearchQuery] = useState("AI tools 2026");
  const [region, setRegion] = useState("USA");
  const [sortBy, setSortBy] = useState<"volume" | "velocity">("velocity");

  const handleCopyAllTags = () => {
    const tagsText = trendingTags.join(", ");
    navigator.clipboard.writeText(tagsText);
    toast.success("All tags copied to clipboard!");
  };

  const handleUseAsTitle = (question: string) => {
    navigator.clipboard.writeText(question);
    toast.success("Question copied as title!");
  };

  const sortedKeywords = [...keywordsData].sort((a, b) => {
    if (sortBy === "volume") {
      return parseInt(b.volume) - parseInt(a.volume);
    }
    const velocityOrder = { "Very High": 4, "High": 3, "Medium": 2, "Low": 1 };
    return velocityOrder[b.velocity as keyof typeof velocityOrder] - velocityOrder[a.velocity as keyof typeof velocityOrder];
  });

  return (
    <div className="flex min-h-screen">
      {/* Fixed Left Panel - Search & Filters */}
      <aside className="w-80 border-r border-border glass p-6 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Explore New Keywords</h2>
            <p className="text-sm text-muted-foreground">Discover trending topics and insights</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="AI tools 2026"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 glass border border-border/40"
              />
            </div>

            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" size="lg">
              <Search className="w-4 h-4 mr-2" />
              Generate Insights
            </Button>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Region</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="glass border border-border/40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-dropdown">
                  <SelectItem value="USA">USA</SelectItem>
                  <SelectItem value="UK">UK</SelectItem>
                  <SelectItem value="India">India</SelectItem>
                  <SelectItem value="Global">Global</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area - Scrollable */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-4xl space-y-8">
          {/* High-Volume Keywords Section */}
          <Card className="glass p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-foreground">
                High-Volume & Low-Competition Keywords
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSortBy(sortBy === "volume" ? "velocity" : "volume")}
              >
                <ArrowUpDown className="w-4 h-4 mr-2" />
                Sort by {sortBy === "volume" ? "Velocity" : "Volume"}
              </Button>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Keyword</TableHead>
                    <TableHead>Volume</TableHead>
                    <TableHead>Competition</TableHead>
                    <TableHead>Trend Velocity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedKeywords.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.keyword}</TableCell>
                      <TableCell>{item.volume}</TableCell>
                      <TableCell>
                        <Badge variant={item.competition === "Low" ? "default" : "secondary"}>
                          {item.competition}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={item.velocity === "Very High" || item.velocity === "High" ? "border-primary text-primary" : ""}
                        >
                          {item.velocity}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Trending Tags Section */}
          <Card className="glass p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-foreground">
                Trending Tags & Phrases
              </h3>
              <Button variant="outline" size="sm" onClick={handleCopyAllTags}>
                <Copy className="w-4 h-4 mr-2" />
                Copy All Tags
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {trendingTags.map((tag, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="px-4 py-2 text-sm cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => {
                    navigator.clipboard.writeText(tag);
                    toast.success(`Copied: ${tag}`);
                  }}
                >
                  #{tag}
                </Badge>
              ))}
            </div>
          </Card>

          {/* Related Questions Section */}
          <Card className="glass p-6">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              Audience Questions (Great for Video Titles)
            </h3>

            <div className="space-y-3">
              {relatedQuestions.map((question, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between p-3 rounded-lg hover:bg-accent/50 transition-colors group"
                >
                  <p className="text-foreground flex-1">{question}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleUseAsTitle(question)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Use as Title
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>

      {/* Fixed Right Panel - Competitive Analysis */}
      <aside className="w-96 border-l border-border glass p-6 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-foreground">
            Top 3 Currently Ranking Videos
          </h3>

          <div className="space-y-4">
            {topVideos.map((video, index) => (
              <Card key={index} className="glass p-4 hover:shadow-glow transition-shadow">
                <div className="space-y-3">
                  <div className="relative rounded-lg overflow-hidden aspect-video">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Flame className="w-5 h-5 text-primary" />
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-1 line-clamp-2">
                      {video.title}
                    </h4>
                    <p className="text-xs text-primary font-medium mb-2">{video.views}</p>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {video.summary}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {video.tags.map((tag, tagIndex) => (
                      <Badge
                        key={tagIndex}
                        variant="outline"
                        className="text-xs"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground italic">
                      {video.insight}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Video
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
