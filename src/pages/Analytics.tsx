// src/pages/Analytics.tsx
import {
  BarChart3,
  Calendar as CalendarIcon,
  ExternalLink,
  Search,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5000";

// ───────────────────────────────────────────────────────────
// Types
// ───────────────────────────────────────────────────────────

type TrendStrategyResponse = {
  region: string;
  startDate: string;
  endDate: string;
  coreTrend: string;
  coreGenre: string;
  detailedStrategy: string;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
  suggestedVideos: {
    videoId: string;
    title: string;
    channel: string;
    thumbnail: string;
    url: string;
    views: number;
  }[];
  marketingInsights: string[];
  mlSignals: Record<string, unknown>;
  strategySource: string;
};

type GenreForecastResponse = {
  region: string;
  days: number;
  genres: { name: string; percentage: number }[];
  summary: string;
};

// ───────────────────────────────────────────────────────────
// Helpers
// ───────────────────────────────────────────────────────────

const BAR_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--muted))",
  "hsl(var(--foreground))",
  "hsl(var(--accent))",
  "hsl(var(--destructive))",
];

function formatSentimentForPie(sentiment?: TrendStrategyResponse["sentiment"]) {
  if (!sentiment) {
    return [
      { name: "Positive", value: 0, color: "hsl(var(--primary))" },
      { name: "Neutral", value: 0, color: "hsl(var(--muted))" },
      { name: "Negative", value: 0, color: "hsl(var(--destructive))" },
    ];
  }
  return [
    { name: "Positive", value: sentiment.positive * 100, color: "hsl(var(--primary))" },
    { name: "Neutral", value: sentiment.neutral * 100, color: "hsl(var(--muted))" },
    { name: "Negative", value: sentiment.negative * 100, color: "hsl(var(--destructive))" },
  ];
}

// ───────────────────────────────────────────────────────────
// Component
// ───────────────────────────────────────────────────────────

export default function Analytics() {
  const location = useLocation();
  const navigate = useNavigate();
  const { startDate, endDate, region } = location.state || {};

  const hasFilters = Boolean(startDate && endDate && region);

  // ── Trend strategy state (top card) ──────────────────────
  const [strategy, setStrategy] = useState<TrendStrategyResponse | null>(null);
  const [strategyLoading, setStrategyLoading] = useState(false);
  const [strategyError, setStrategyError] = useState<string | null>(null);

  // ── Genre forecast state (bottom card) ───────────────────
  const [genreForecast, setGenreForecast] = useState<GenreForecastResponse | null>(null);
  const [genreLoading, setGenreLoading] = useState(true);
  const [genreError, setGenreError] = useState<string | null>(null);

  const forecastRegion = region || "Global";
  const forecastDays = 30;

  // ───────────────────────────────────────────────────────────
  // Fetch trend strategy when filters are present
  // ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!hasFilters) return;

    const controller = new AbortController();

    async function fetchStrategy() {
      try {
        setStrategyLoading(true);
        setStrategyError(null);

        const res = await fetch(`${API_BASE_URL}/api/analytics/trend-strategy`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            region,
            startDate,
            endDate,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          const msg =
            body?.error ||
            `Failed to fetch trend strategy (status ${res.status})`;
          throw new Error(msg);
        }

        const data = (await res.json()) as TrendStrategyResponse;
        setStrategy(data);
      } catch (err: any) {
        if (err.name === "AbortError") return;
        console.error("Error fetching trend strategy:", err);
        setStrategyError(err.message || "Failed to load trend strategy.");
        setStrategy(null);
      } finally {
        setStrategyLoading(false);
      }
    }

    fetchStrategy();

    return () => controller.abort();
  }, [hasFilters, region, startDate, endDate]);

  // ───────────────────────────────────────────────────────────
  // Fetch near-term genre forecast (bottom card)
  // ───────────────────────────────────────────────────────────
  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenres() {
      try {
        setGenreLoading(true);
        setGenreError(null);

        const params = new URLSearchParams({
          region: forecastRegion,
          days: String(forecastDays),
        });

        const res = await fetch(
          `${API_BASE_URL}/api/analytics/genres/near-term?` + params.toString(),
          { signal: controller.signal },
        );

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          const msg =
            body?.error ||
            `Failed to fetch genre forecast (status ${res.status})`;
          throw new Error(msg);
        }

        const data = (await res.json()) as GenreForecastResponse;
        setGenreForecast(data);
      } catch (err: any) {
        if (err.name === "AbortError") return;
        console.error("Error fetching genre forecast:", err);
        setGenreError(err.message || "Failed to load genre forecast.");
        setGenreForecast(null);
      } finally {
        setGenreLoading(false);
      }
    }

    fetchGenres();

    return () => controller.abort();
  }, [forecastRegion, forecastDays]);

  const sentimentPieData = useMemo(
    () => formatSentimentForPie(strategy?.sentiment),
    [strategy],
  );

  // ───────────────────────────────────────────────────────────
  // Render
  // ───────────────────────────────────────────────────────────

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

      {/* ───────────────── Top: Trend Strategy ───────────────── */}
      {hasFilters && (
        <Card className="glass p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                Trend Strategy for {region}
              </h2>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarIcon className="w-4 h-4" />
                <span>
                  Forecast Period:{" "}
                  {new Date(startDate).toLocaleDateString()} to{" "}
                  {new Date(endDate).toLocaleDateString()}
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

          {/* Loading / error states */}
          {strategyLoading && (
            <p className="text-sm text-muted-foreground pt-4">
              Loading trend strategy…
            </p>
          )}

          {strategyError && !strategyLoading && (
            <p className="text-sm text-destructive pt-4">{strategyError}</p>
          )}

          {!strategyLoading && !strategyError && strategy && (
            <>
              {/* Core trend */}
              <div className="pt-4">
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  Predicted Core Trend
                </h3>
                <p className="text-3xl font-bold text-primary">
                  {strategy.coreTrend}
                </p>
              </div>

              {/* Detailed strategy (Gemini text) */}
              <div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  Detailed Strategy
                </h3>
                <p className="text-foreground leading-relaxed">
                  {strategy.detailedStrategy}
                </p>
              </div>

              {/* Sentiment pie chart */}
              <div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-4">
                  Predicted Audience Sentiment
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sentimentPieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) =>
                          `${name}: ${value.toFixed(0)}%`
                        }
                        outerRadius={80}
                        dataKey="value"
                      >
                        {sentimentPieData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--background))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Suggested videos from backend */}
              <div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-4">
                  Suggested Existing YouTube Videos
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {strategy.suggestedVideos.map((video) => (
                    <a
                      key={video.videoId}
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
                        <h4 className="font-semibold text-foreground mb-1 line-clamp-2">
                          {video.title}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {video.channel}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Marketing insights (keywords) */}
              <div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-4">
                  Marketing Insights
                </h3>
                <div className="flex flex-wrap gap-2">
                  {strategy.marketingInsights.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 glass rounded-full text-sm font-medium text-foreground border border-border"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </Card>
      )}

      {/* ───────────────── Bottom: Near-term Genre Trends ───────────────── */}
      <Card className="glass p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Near Term Genre Trends
          </h2>
          <p className="text-muted-foreground">
            Next {forecastDays} Days — {forecastRegion}
          </p>
        </div>

        {/* LOADING STATE: show ONLY this while fetching, no mock chart */}
        {genreLoading && (
          <div className="h-80 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Loading genre forecast…
            </p>
          </div>
        )}

        {/* ERROR STATE */}
        {genreError && !genreLoading && (
          <div className="h-80 flex items-center justify-center">
            <p className="text-sm text-destructive">{genreError}</p>
          </div>
        )}

        {/* REAL DATA: show chart only after data is loaded */}
        {!genreLoading && !genreError && genreForecast && (
          <>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreForecast.genres}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    formatter={(value: any) => `${value}%`}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    labelStyle={{
                      color: "hsl(var(--foreground))",
                    }}
                    itemStyle={{
                      color: "hsl(var(--foreground))",
                    }}
                  />

                  <Bar dataKey="percentage" radius={[8, 8, 0, 0]}>
                    {genreForecast.genres.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={index === 0 ? "hsl(var(--primary))" : BAR_COLORS[index % BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-4 border-t border-border">
              <p className="text-foreground leading-relaxed">
                {genreForecast.summary}
              </p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
