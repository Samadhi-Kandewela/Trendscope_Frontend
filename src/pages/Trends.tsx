import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoCard } from "@/components/VideoCard";

// ───────────────────────────────────────────────────────────
// Config / helpers
// ───────────────────────────────────────────────────────────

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

const genres = ["Gaming", "Vlogs", "Tech", "Music"] as const;

type RegionOption = (typeof regions)[number];
type GenreOption = (typeof genres)[number];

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

export default function Trends() {
    const [trendRegion, setTrendRegion] = useState<RegionOption>("Global");
    const [activeGenre, setActiveGenre] = useState<GenreOption>("Gaming");

    const [trendingVideos, setTrendingVideos] = useState<ApiTrendingVideo[]>([]);
    const [loadingTrending, setLoadingTrending] = useState<boolean>(false);
    const [trendingError, setTrendingError] = useState<string | null>(null);

    const regionCodeForApi = (r: RegionOption): string => {
        return REGION_TO_CODE[r] ?? r;
    };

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

    return (
        <div className="min-h-screen p-8 md:p-16 space-y-8">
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
                    <div className="mt-4 flex items-center justify-between gap-8 flex-wrap">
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
        </div>
    );
}
