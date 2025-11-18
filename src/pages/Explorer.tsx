// src/pages/Explorer.tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowUpDown,
  Copy,
  ExternalLink,
  Flame,
  Search,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5000";

// Types that match the backend response
type HighVolumeKeyword = {
  keyword: string;
  volume: string; // "5K", "14.6M", etc.
  competition: string;
  trend_velocity: string; // "High", "Medium", etc.
};

type CompetitiveVideo = {
  thumbnail: string;
  title: string;
  views: string; // e.g. "14.6M"
  summary: string;
  tags: string[];
  insight: string;
  videoId: string;
  channel?: string;
};

type KeywordAnalysisResponse = {
  seed_keyword: string;
  region: string;
  high_volume_keywords: HighVolumeKeyword[];
  trending_tags: string[];
  audience_questions: string[];
  competitive_videos: CompetitiveVideo[];
};

// UI region options → values we send to backend
const REGION_OPTIONS = [
  { label: "Global", value: "Global" },
  { label: "United States", value: "United States" },
  { label: "United Kingdom", value: "United Kingdom" },
  { label: "Singapore", value: "Singapore" },
  { label: "Canada", value: "Canada" },
  { label: "South Africa", value: "South Africa" },
  { label: "Australia", value: "Australia" },
  { label: "India", value: "India" },
  { label: "Ireland", value: "Ireland" },
  { label: "New Zealand", value: "New Zealand" },
] as const;


type RegionValue = (typeof REGION_OPTIONS)[number]["value"];

// Helper: turn "5K"/"14.6M"/"700" into a numeric value for sorting
function parseVolumeToNumber(volume: string): number {
  const v = volume.toUpperCase().trim();
  const num = parseFloat(v.replace(/[^\d.]/g, "") || "0");
  if (v.endsWith("M")) return num * 1_000_000;
  if (v.endsWith("K")) return num * 1_000;
  return num;
}

export default function Explorer() {
  const [searchQuery, setSearchQuery] = useState("Web Development 2026");
  const [region, setRegion] = useState<RegionValue>("Global");
  const [sortBy, setSortBy] = useState<"volume" | "velocity">("velocity");

  const [data, setData] = useState<KeywordAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Derived data for UI (or empty lists before first search)
  const keywordsData =
    data?.high_volume_keywords.map((k) => ({
      keyword: k.keyword,
      volume: k.volume,
      competition: k.competition,
      velocity: k.trend_velocity,
    })) ?? [];

  const trendingTags =
    data?.trending_tags.map((tag) => tag.replace(/^#/, "")) ?? [];

  const relatedQuestions = data?.audience_questions ?? [];

  const topVideos = data?.competitive_videos ?? [];

  const handleCopyAllTags = () => {
    if (!trendingTags.length) {
      toast.info("No tags to copy yet. Generate insights first.");
      return;
    }
    const tagsText = trendingTags.map((t) => `#${t}`).join(", ");
    navigator.clipboard.writeText(tagsText);
    toast.success("All tags copied to clipboard!");
  };

  const handleUseAsTitle = (question: string) => {
    navigator.clipboard.writeText(question);
    toast.success("Question copied as title!");
  };

  const handleGenerateInsights = async () => {
    const keyword = searchQuery.trim();
    if (!keyword) {
      toast.error("Please enter a keyword before generating insights.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/explorer/explore-keywords`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            keyword,
            region,
          }),
        }
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg =
          body?.error ||
          `Failed to fetch keyword analysis (status ${res.status})`;
        throw new Error(msg);
      }

      const json: KeywordAnalysisResponse = await res.json();
      setData(json);
      toast.success("Insights generated successfully!");
    } catch (err: any) {
      console.error("Error generating insights:", err);
      setErrorMsg(err.message || "Something went wrong.");
      setData(null);
      toast.error(err.message || "Failed to generate insights.");
    } finally {
      setLoading(false);
    }
  };

  // Sorting logic
  const sortedKeywords = [...keywordsData].sort((a, b) => {
    if (sortBy === "volume") {
      return (
        parseVolumeToNumber(b.volume) - parseVolumeToNumber(a.volume)
      );
    }
    const velocityOrder: Record<string, number> = {
      "Very High": 4,
      High: 3,
      Medium: 2,
      Low: 1,
    };
    const va = velocityOrder[a.velocity] ?? 0;
    const vb = velocityOrder[b.velocity] ?? 0;
    return vb - va;
  });

  return (
    <div className="flex min-h-screen">
      {/* Fixed Left Panel - Search & Filters */}
      <aside className="w-80 border-r border-border glass p-6 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          <div>
            <h2 className="text-4xl font-bold text-foreground mb-2">
              Explore New Keywords
            </h2>
            <p className="text-sm text-muted-foreground">
              Discover trending topics and insights
            </p>
          </div>

          <br />
          <br />
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search a keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleGenerateInsights();
                  }
                }}
                className="pl-10 glass border border-border/40"
              />
            </div>

            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              size="lg"
              onClick={handleGenerateInsights}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Search className="w-4 h-4 mr-2 animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Generate Insights
                </>
              )}
            </Button>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Region
              </label>
              <Select
                value={region}
                onValueChange={(value) => setRegion(value as RegionValue)}
                disabled={loading}
              >
                <SelectTrigger className="w-full glass border border-border/40">
                  <SelectValue />
                </SelectTrigger>
                  <SelectContent className="glass border-border">
                  {REGION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {errorMsg && (
              <p className="text-xs text-destructive mt-2">
                {errorMsg}
              </p>
            )}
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
                Best Keywords to Rank Now
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setSortBy(sortBy === "volume" ? "velocity" : "volume")
                }
                disabled={loading || !sortedKeywords.length}
              >
                <ArrowUpDown className="w-4 h-4 mr-2" />
                Sort by{" "}
                {sortBy === "volume" ? "Velocity" : "Volume"}
              </Button>
            </div>

            {loading && !sortedKeywords.length && (
              <p className="text-sm text-muted-foreground py-4">
                Generating keyword insights…
              </p>
            )}

            {!loading && !sortedKeywords.length && !errorMsg && (
              <p className="text-sm text-muted-foreground py-4">
                Enter a keyword and click{" "}
                <span className="font-medium">Generate Insights</span>{" "}
                to see real data here.
              </p>
            )}

            {!loading && sortedKeywords.length > 0 && (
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
                        <TableCell className="font-medium">
                          {item.keyword}
                        </TableCell>
                        <TableCell>{item.volume}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.competition === "Low"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {item.competition}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              item.velocity === "Very High" ||
                              item.velocity === "High"
                                ? "border-primary text-primary"
                                : ""
                            }
                          >
                            {item.velocity}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>

          {/* Trending Tags Section */}
          <Card className="glass p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-foreground">
                Trending Tags & Phrases
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAllTags}
                disabled={loading || !trendingTags.length}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy All Tags
              </Button>
            </div>

            {loading && !trendingTags.length && (
              <p className="text-sm text-muted-foreground">
                Loading tag suggestions…
              </p>
            )}

            {!loading && !trendingTags.length && !errorMsg && (
              <p className="text-sm text-muted-foreground">
                Tag suggestions will appear here after you generate
                insights.
              </p>
            )}

            {!loading && trendingTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {trendingTags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="px-4 py-2 text-sm cursor-pointer hover:bg-accent transition-colors"
                    onClick={() => {
                      const tagText = `#${tag}`;
                      navigator.clipboard.writeText(tagText);
                      toast.success(`Copied: ${tagText}`);
                    }}
                  >
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}
          </Card>

          {/* Related Questions Section */}
          <Card className="glass p-6">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              Audience Questions (Great for Video Titles)
            </h3>

            {loading && !relatedQuestions.length && (
              <p className="text-sm text-muted-foreground">
                Asking Gemini for audience questions…
              </p>
            )}

            {!loading && !relatedQuestions.length && !errorMsg && (
              <p className="text-sm text-muted-foreground">
                Smart audience questions will appear here after you
                generate insights.
              </p>
            )}

            {!loading && relatedQuestions.length > 0 && (
              <div className="space-y-3">
                {relatedQuestions.map((question, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between p-3 rounded-lg hover:bg-accent/50 transition-colors group"
                  >
                    <p className="text-foreground flex-1">
                      {question}
                    </p>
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
            )}
          </Card>
        </div>
      </main>

      {/* Fixed Right Panel - Competitive Analysis */}
      <aside className="w-96 border-l border-border glass p-6 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-foreground">
            Top 3 Currently Ranking Videos
          </h3>

          {loading && !topVideos.length && (
            <p className="text-sm text-muted-foreground">
              Fetching top competitive videos…
            </p>
          )}

          {!loading && !topVideos.length && !errorMsg && (
            <p className="text-sm text-muted-foreground">
              Ranking videos for your keyword will appear here after you
              generate insights.
            </p>
          )}

          {!loading && topVideos.length > 0 && (
            <div className="space-y-4">
              {topVideos.map((video, index) => {
                const videoUrl = `https://www.youtube.com/watch?v=${video.videoId}`;
                return (
                  <Card
                    key={video.videoId ?? index}
                    className="glass p-4 hover:shadow-glow transition-shadow"
                  >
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
                        <p className="text-xs text-primary font-medium mb-2">
                          {video.views} Views
                        </p>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {video.summary}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {video.tags?.map((tag, tagIndex) => (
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
                        asChild
                        variant="ghost"
                        size="sm"
                        className="w-full"
                      >
                        <a
                          href={videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Video
                        </a>
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
