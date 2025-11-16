import { useState } from "react";
import { Calendar as CalendarIcon, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoCard } from "@/components/VideoCard";
import { cn } from "@/lib/utils";

const regions = ["Global", "USA", "UK", "India", "Canada", "Australia"];

const genres = ["Gaming", "Vlogs", "Education", "Tech", "Music"];

const trendingVideos = {
  Gaming: [
    { thumbnail: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=450&fit=crop", title: "Epic Battle Royale Gameplay", channel: "GameMaster Pro", views: "2.3M" },
    { thumbnail: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=450&fit=crop", title: "New Game Release Review", channel: "Gaming Hub", views: "1.8M" },
    { thumbnail: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&h=450&fit=crop", title: "Pro Tips and Tricks", channel: "Elite Gamers", views: "1.2M" },
  ],
  Vlogs: [
    { thumbnail: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&h=450&fit=crop", title: "A Day in My Life", channel: "Daily Vibes", views: "980K" },
    { thumbnail: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=450&fit=crop", title: "Travel Adventure Vlog", channel: "Wanderlust", views: "1.5M" },
    { thumbnail: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=450&fit=crop", title: "Morning Routine 2025", channel: "LifeStyle Daily", views: "750K" },
  ],
  Education: [
    { thumbnail: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=450&fit=crop", title: "Master Python in 30 Days", channel: "Code Academy", views: "2.1M" },
    { thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&h=450&fit=crop", title: "Science Explained Simply", channel: "Learn Smart", views: "1.4M" },
    { thumbnail: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&h=450&fit=crop", title: "Mathematics Made Easy", channel: "Math Masters", views: "890K" },
  ],
  Tech: [
    { thumbnail: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=450&fit=crop", title: "Latest Smartphone Review", channel: "Tech Reviews", views: "3.2M" },
    { thumbnail: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=450&fit=crop", title: "Future of AI Technology", channel: "Tech Vision", views: "2.7M" },
    { thumbnail: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&h=450&fit=crop", title: "Best Gadgets 2025", channel: "Gadget Zone", views: "1.9M" },
  ],
  Music: [
    { thumbnail: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&h=450&fit=crop", title: "New Album Release", channel: "Music Studio", views: "4.1M" },
    { thumbnail: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=450&fit=crop", title: "Live Concert Performance", channel: "Live Music", views: "3.5M" },
    { thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=450&fit=crop", title: "Behind the Scenes", channel: "Studio Sessions", views: "1.6M" },
  ],
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [region, setRegion] = useState<string>("Global");
  const [trendRegion, setTrendRegion] = useState<string>("Global");

  const handleExploreTrends = () => {
    navigate("/analytics", {
      state: { startDate, endDate, region },
    });
  };

  return (
    <div className="min-h-screen p-8 space-y-12">
      {/* Forecast Section */}
      <section className="glass rounded-2xl p-8 shadow-card">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-primary-foreground" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Forecast Your Next Viral Hit</h2>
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

          {/* Region */}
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

      {/* Trending Videos Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-foreground">Current Trending Videos</h2>
          <div className="w-48">
            <Select value={trendRegion} onValueChange={setTrendRegion}>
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

        <Tabs defaultValue="Gaming" className="w-full">
          <TabsList className="glass border-border mb-6">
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

          {genres.map((genre) => (
            <TabsContent key={genre} value={genre}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trendingVideos[genre as keyof typeof trendingVideos].map((video, index) => (
                  <VideoCard key={index} {...video} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>
    </div>
  );
}
