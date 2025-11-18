import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoCard } from "@/components/VideoCard";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

// ───────────────────────────────────────────────────────────
// Config / helpers
// ───────────────────────────────────────────────────────────

// Display regions in the UI (your real list)
const regions = [
  "Global",
  "United States",
  "United Kingdom",
  "Singapore",
  "Canada",
  "South Africa",
  "Australia",
  "India",
  "Ireland",
  "New Zealand",
] as const;

// dropped -> "Education","Sports"
const genres = ["Gaming", "Vlogs", "Tech", "Music"] as const;

type RegionOption = (typeof regions)[number];
type GenreOption = (typeof genres)[number];

// Map UI region label -> backend region param (country code / Global)
const REGION_TO_CODE: Record<RegionOption, string> = {
  Global: "Global",
  "United States": "US",
  "United Kingdom": "GB",
  Singapore: "SG",
  Canada: "CA",
  "South Africa": "ZA",
  Australia: "AU",
  India: "IN",
  Ireland: "IE",
  "New Zealand": "NZ",
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5000";

type ApiTrendingVideo = {
  videoId: string;
  title: string;
  channel: string;
  thumbnail: string;
  views: number;
  url: string;
};

// Format 1200000 -> "1.2M"
function formatViews(views: number | null | undefined): string {
  if (!views || views < 0) return "–";

  if (views >= 1_000_000_000) {
    return (views / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
  }
  if (views >= 1_000_000) {
    return (views / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (views >= 1_000) {
    return (views / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return views.toString();
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const firstName = user?.full_name?.split(" ")?.[0] ?? "there";

  // Forecast section (top)
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [region, setRegion] = useState<string>("Global");

  // Trending videos section
  const [trendRegion, setTrendRegion] = useState<RegionOption>("Global");
  const [activeGenre, setActiveGenre] = useState<GenreOption>("Gaming");

  const [trendingVideos, setTrendingVideos] = useState<ApiTrendingVideo[]>([]);
  const [loadingTrending, setLoadingTrending] = useState<boolean>(false);
  const [trendingError, setTrendingError] = useState<string | null>(null);

  // ───────────────────────────────────────────────────────────
  // Handlers
  // ───────────────────────────────────────────────────────────

  const handleExploreTrends = () => {
    navigate("/analytics", {
      state: { startDate, endDate, region },
    });
  };

  const regionCodeForApi = (r: RegionOption): string => {
    return REGION_TO_CODE[r] ?? r;
  };

  // Fetch trending videos whenever region or active genre changes
  useEffect(() => {
    const controller = new AbortController();

    async function fetchTrending() {
      try {
        setLoadingTrending(true);
        setTrendingError(null);

        const backendRegion = regionCodeForApi(trendRegion);

        const params = new URLSearchParams({
          genre: activeGenre,
          region: backendRegion,
          limit: "8",
        });

        const res = await fetch(`${API_BASE_URL}/api/dashboard/trending-videos?` + params.toString(), {
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          const msg = body?.error || `Failed to fetch trending videos (status ${res.status})`;
          throw new Error(msg);
        }

        const data = await res.json();
        const videos: ApiTrendingVideo[] = data.videos ?? [];

        setTrendingVideos(videos);
      } catch (err: any) {
        if (err.name === "AbortError") return;
        console.error("Error fetching trending videos:", err);
        setTrendingError(err.message || "Something went wrong while loading trending videos.");
        setTrendingVideos([]);
      } finally {
        setLoadingTrending(false);
      }
    }

    fetchTrending();

    return () => controller.abort();
  }, [trendRegion, activeGenre]);

  // ───────────────────────────────────────────────────────────
  // JSX
  // ───────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen p-16 space-y-20">
      {/* Personalized welcome */}
<div className="text-center mt-20">  {/* try mt-10 or mt-12 */}
  <h3 className="text-5xl md:text-5xl font-semibold text-foreground">
    Welcome back, <span className="text-primary">{firstName}</span>!
  </h3>
  <p className="text-2xl text-muted-foreground mt-2">
    Ready to forecast your next viral hit?
  </p>
</div>

      {/* Forecast Section */}
      <style>{`
        /* Decreasing-only glow: slightly stronger initial shine, then eases to a subtle glow. */
        @keyframes glowDecrease {
          /* a little stronger initial blur + opacity */
          0% { box-shadow: 0 0 44px rgba(59,130,246,0.62), inset 0 0 30px rgba(59,130,246,0.20); }
          /* keep a slightly more visible subtle glow as the final state */
          100% { box-shadow: 0 0 14px rgba(59,130,246,0.18), inset 0 0 12px rgba(59,130,246,0.06); }
        }
        .animated-border {
          /* Run the decrease animation once and keep the final (faded) state */
          animation: glowDecrease 3s cubic-bezier(.0,.0,.2,1) 1 forwards;
          border: 1px solid rgba(59, 130, 246, 0.24);
        }
      `}</style>
      <section className="glass rounded-2xl p-8 shadow-card animated-border">
        <div className="flex items-center gap-3 mb-8">
          {/* <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-primary-foreground" />
          </div> */}
          {/* <h2 className="text-3xl font-bold text-foreground">Forecast Your Next Viral Hit</h2> */}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Start Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Start Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal glass border border-border/40",
                    !startDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 glass border-border" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* End Date */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">End Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal glass border border-border/40",
                    !endDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 glass border-border" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={setEndDate}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Region (for Analytics / Forecast) */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Region</label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="w-full glass border border-border/40">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent className="glass border-border">
                {regions.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleExploreTrends}
          className="w-full md:w-auto bg-gradient-primary hover:shadow-glow transition-smooth text-primary-foreground font-semibold"
          size="lg"
        >
          Explore Trends
        </Button>
      </section>

      <br />

      {/* Trending Videos Section */}
      <section className="space-y-16">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Current Trending Videos</h2>
          <p className="text-sm text-muted-foreground">
            Live YouTube trends for <span className="font-medium">{trendRegion}</span> ·{" "}
            <span className="font-medium">{activeGenre}</span>
          </p>

          {/* Header row with genre tabs and region select on same horizontal line */}
          <Tabs
            value={activeGenre}
            onValueChange={(value) => setActiveGenre(value as GenreOption)}
            className="w-full"
          >
            <div className="mt-4 flex items-center justify-between gap-8">
              <div className="flex-1 max-w-[720px]">
                <TabsList className="glass border-border mb-6 inline-flex flex-wrap gap-2">
                  {genres.map((genre) => (
                    <TabsTrigger
                      key={genre}
                      value={genre}
                      className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground"
                    >
                      {genre}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <div className="w-64 flex-shrink-0">
                <Select
                  value={trendRegion}
                  onValueChange={(value) => setTrendRegion(value as RegionOption)}
                >
                  <SelectTrigger className="glass border border-border/40">
                    <SelectValue placeholder="Region" />
                  </SelectTrigger>
                  <SelectContent className="glass border-border">
                    {regions.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

          {genres.map((genre) => (
            <TabsContent key={genre} value={genre}>
              {loadingTrending && (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  Loading trending {genre} videos for {trendRegion}…
                </div>
              )}

              {trendingError && !loadingTrending && (
                <div className="py-8 text-center text-destructive text-sm">
                  {trendingError}
                </div>
              )}

              {!loadingTrending && !trendingError && trendingVideos.length === 0 && (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  No trending videos found for {genre} in {trendRegion}.
                </div>
              )}

              {!loadingTrending && !trendingError && trendingVideos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trendingVideos.map((video, index) => (
                    <VideoCard
                      key={`${video.videoId}-${index}`}
                      thumbnail={video.thumbnail}
                      title={video.title}
                      channel={video.channel}
                      views={formatViews(video.views)}
                      url={video.url}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
        </div>
      </section>
    </div>
  );
}
