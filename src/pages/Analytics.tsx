// src/pages/Analytics.tsx
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clipboard,
  ClipboardCheck,
  Clock,
  Database,
  ExternalLink,
  Flame,
  Info,
  Lightbulb,
  Search,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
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
import { TitleOptimizer } from "@/components/TitleOptimizer";
import { useAuth } from "@/hooks/useAuth";
import { getOnboardingProfile } from "@/lib/onboarding-api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5000";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type EmergingTrend = { trend: string; signal: string; relevanceToYou: string };
type ContentGap = { topic: string; insight: string };
type VideoIdea = { title: string; hook: string; trendKeyword: string };
type TitleSuggestion = { draft: string; optimized: string; whyBetter: string };
type ChannelTip = { tip: string; action: string };
type ContentTone = { recommended: string; reason: string };
type OptimalPosting = { bestDays: string; bestTime: string; reason: string };

type ConfidenceTier = {
  tier: "low" | "medium" | "high";
  label: string;
  warningMessage: string;
  suggestedAction: string;
};

type TrendMetric = {
  volume: number; avgViews: number; frequency: number; growth: number; trendScore: number;
};

type DataVolume = {
  totalVideosAnalyzed: number; historicalVideos: number;
  liveApiVideos: number; clusterSize: number; dateRange: string;
};

type SuggestedVideo = {
  videoId: string; title: string; channel: string;
  thumbnail: string; url: string; views: number;
  similarityScore?: number; selectionMethod?: string;
};

type TrendStrategyResponse = {
  region: string; startDate: string; endDate: string;
  coreTrend: string; coreTrendExplanation?: string; coreGenre: string;
  predictionConfidence?: number;
  confidenceTier?: ConfidenceTier;
  topKeywords?: string[];
  // Always present
  trendMetrics?: Record<string, TrendMetric>;
  videoIdeas?: VideoIdea[];
  descriptionKeywords?: string[];
  marketingInsights?: string[];
  suggestedVideos: SuggestedVideo[];
  sentiment: { positive: number; neutral: number; negative: number; sampleSize?: number; method?: string };
  mlSignals: Record<string, unknown>;
  strategySource: string;
  dataVolume?: DataVolume;
  // Personalized-only
  personalizedIntro?: string | null;
  emergingTrends?: EmergingTrend[];
  contentGaps?: ContentGap[];
  contentTone?: ContentTone;
  titleSuggestions?: TitleSuggestion[];
  channelSpecificTips?: ChannelTip[];
  optimalPosting?: OptimalPosting;
  strategyPoints?: string[];
  detailedStrategy?: string;
};

type GenreForecastResponse = {
  region: string; days: number;
  genres: { name: string; percentage: number }[];
  summary: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers & constants
// ─────────────────────────────────────────────────────────────────────────────

const BAR_COLORS = [
  "hsl(var(--primary))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--muted))",
  "hsl(var(--foreground))", "hsl(var(--accent))", "hsl(var(--destructive))",
];

const TIER_CFG = {
  high: { bg: "bg-green-500/10", border: "border-green-500/30", text: "text-green-400", icon: <CheckCircle2 className="w-4 h-4" /> },
  medium: { bg: "bg-yellow-500/10", border: "border-yellow-500/30", text: "text-yellow-400", icon: <AlertTriangle className="w-4 h-4" /> },
  low: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-400", icon: <AlertTriangle className="w-4 h-4" /> },
} as const;

function sentimentPie(s?: TrendStrategyResponse["sentiment"]) {
  return [
    { name: "Positive", value: (s?.positive ?? 0) * 100, color: "hsl(var(--primary))" },
    { name: "Neutral", value: (s?.neutral ?? 0) * 100, color: "hsl(var(--muted))" },
    { name: "Negative", value: (s?.negative ?? 0) * 100, color: "hsl(var(--destructive))" },
  ];
}

function fmtViews(v: number) {
  if (v >= 1e9) return (v / 1e9).toFixed(1) + "B";
  if (v >= 1e6) return (v / 1e6).toFixed(1) + "M";
  if (v >= 1e3) return (v / 1e3).toFixed(1) + "K";
  return v.toString();
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function TrendMetricsTable({ metrics }: { metrics: Record<string, TrendMetric> }) {
  const rows = Object.entries(metrics);
  if (!rows.length) return null;
  return (
    <div>
      <h3 className="text-lg font-semibold text-muted-foreground mb-3 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-primary" /> Trend Metrics
      </h3>
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {["Keyword", "Volume", "Avg Views", "Growth", "Score"].map(h => (
                <th key={h} className={`px-4 py-2 text-muted-foreground font-medium ${h === "Keyword" ? "text-left" : "text-right"}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([kw, m], i) => {
              const g = m.growth;
              const gc = g > 0 ? "text-green-400" : g < 0 ? "text-red-400" : "text-muted-foreground";
              const GI = g > 0 ? TrendingUp : g < 0 ? TrendingDown : null;
              return (
                <tr key={kw} className={`border-b border-border/50 ${i % 2 === 0 ? "bg-background/40" : "bg-muted/10"}`}>
                  <td className="px-4 py-2.5 font-medium text-foreground capitalize">{kw}</td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground">{m.volume}</td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground">{fmtViews(m.avgViews)}</td>
                  <td className={`px-4 py-2.5 text-right font-semibold ${gc}`}>
                    <span className="inline-flex items-center justify-end gap-1">
                      {GI && <GI className="w-3.5 h-3.5" />}{g > 0 ? "+" : ""}{g.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-primary">{m.trendScore}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DataVolumeStats({ vol }: { vol: DataVolume }) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-muted-foreground mb-3 flex items-center gap-2">
        <Database className="w-5 h-5 text-primary" /> Data Volume
        <span className="text-xs text-muted-foreground font-normal ml-1">({vol.dateRange})</span>
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Videos", value: vol.totalVideosAnalyzed },
          { label: "Historical", value: vol.historicalVideos },
          { label: "Live API", value: vol.liveApiVideos },
          { label: "Cluster Size", value: vol.clusterSize },
        ].map(s => (
          <div key={s.label} className="glass rounded-lg p-4 border border-border/30 text-center">
            <p className="text-xl font-bold text-foreground">{s.value.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CopyChip({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }); }}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/50 hover:bg-primary/10 text-foreground hover:text-primary text-sm font-medium border border-border/40 hover:border-primary/30 transition-all group"
    >
      {copied
        ? <ClipboardCheck className="w-3.5 h-3.5 text-green-400" />
        : <Clipboard className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary" />}
      <span className={copied ? "text-green-400" : ""}>{copied ? "Copied!" : text}</span>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export default function Analytics() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { startDate, endDate, region } = location.state || {};

  const hasFilters = Boolean(startDate && endDate && region);

  const [strategy, setStrategy] = useState<TrendStrategyResponse | null>(null);
  const [strategyLoading, setStrategyLoading] = useState(false);
  const [strategyError, setStrategyError] = useState<string | null>(null);

  const [genreForecast, setGenreForecast] = useState<GenreForecastResponse | null>(null);
  const [genreLoading, setGenreLoading] = useState(true);
  const [genreError, setGenreError] = useState<string | null>(null);

  const forecastRegion = region || "Global";
  const forecastDays = 30;

  // ── Fetch Profile for Genre Highlight ───────────────────────────────────────
  const [creatorGenre, setCreatorGenre] = useState<string | null>(null);
  useEffect(() => {
    if (!token) return;
    getOnboardingProfile(token).then(p => {
      if (p?.profile?.primaryGenre) setCreatorGenre(p.profile.primaryGenre.toLowerCase());
    }).catch(() => { });
  }, [token]);

  // ── Fetch trend strategy ────────────────────────────────────────────────────
  useEffect(() => {
    if (!hasFilters) return;
    const ctrl = new AbortController();
    async function fetch_() {
      try {
        setStrategyLoading(true); setStrategyError(null);
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch(`${API_BASE_URL}/api/analytics/trend-strategy`, {
          method: "POST", headers,
          body: JSON.stringify({ region, startDate, endDate, modelType: "legacy", useAdvanced: false }),
          signal: ctrl.signal,
        });
        if (!res.ok) { const b = await res.json().catch(() => ({})); throw new Error(b?.error || `Status ${res.status}`); }
        setStrategy(await res.json() as TrendStrategyResponse);
      } catch (e: any) {
        if (e.name === "AbortError") return;
        setStrategyError(e.message || "Failed to load trend strategy.");
        setStrategy(null);
      } finally { if (!ctrl.signal.aborted) setStrategyLoading(false); }
    }
    fetch_(); return () => ctrl.abort();
  }, [hasFilters, region, startDate, endDate, token]);

  // ── Fetch genre forecast ────────────────────────────────────────────────────
  useEffect(() => {
    const ctrl = new AbortController();
    async function fetch_() {
      try {
        setGenreLoading(true); setGenreError(null); setGenreForecast(null);
        const p = new URLSearchParams({ region: forecastRegion });
        if (startDate && endDate) {
          p.append("startDate", new Date(startDate).toISOString().split("T")[0]);
          p.append("endDate", new Date(endDate).toISOString().split("T")[0]);
        } else { p.append("days", String(forecastDays)); }
        const [, res] = await Promise.all([
          new Promise(r => setTimeout(r, 1000)),
          fetch(`${API_BASE_URL}/api/analytics/genres/near-term?` + p, { signal: ctrl.signal }),
        ]);
        if (!res.ok) { const b = await res.json().catch(() => ({})); throw new Error(b?.error || `Status ${res.status}`); }
        setGenreForecast(await res.json() as GenreForecastResponse);
      } catch (e: any) {
        if (e.name === "AbortError") return;
        setGenreError(e.message || "Failed to load genre forecast.");
      } finally { if (!ctrl.signal.aborted) setGenreLoading(false); }
    }
    fetch_(); return () => ctrl.abort();
  }, [forecastRegion, startDate, endDate]);

  const pieData = useMemo(() => sentimentPie(strategy?.sentiment), [strategy]);
  const mlSignals = strategy?.mlSignals as Record<string, any> | undefined;
  const isPersonalized = !!mlSignals?.isPersonalized;
  const topKeywords = (mlSignals?.topKeywords ?? strategy?.topKeywords ?? []) as string[];

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen p-8 space-y-6">

      {/* Page header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground">Track your content performance</p>
      </div>

      {hasFilters && (
        <>
          {/* ① Personalized Intro Banner */}
          {strategy?.personalizedIntro && (
            <div className="rounded-2xl p-5 flex items-center gap-4"
              style={{ background: "linear-gradient(135deg,rgba(6,182,212,.15),rgba(139,92,246,.15))", border: "1px solid rgba(139,92,246,.3)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "linear-gradient(135deg,rgb(6,182,212),rgb(139,92,246))" }}>
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <p className="text-foreground font-medium leading-relaxed">{strategy.personalizedIntro}</p>
            </div>
          )}

          {/* ── Main Strategy Card ─────────────────────────────────────────── */}
          <Card className="glass p-8 space-y-8">
            {/* Card header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-2">Trend Strategy for {region}</h2>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarIcon className="w-4 h-4" />
                  <span>{new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}</span>
                </div>
              </div>
              <Button variant="outline" onClick={() => navigate("/dashboard")} className="glass border-border">
                <Search className="w-4 h-4 mr-2" /> Change Filters
              </Button>
            </div>

            {/* Title Optimizer */}
            <div><TitleOptimizer region={region} /></div>

            {/* Personalization badge */}
            {mlSignals?.creatorProfile && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Target className="w-3.5 h-3.5" />
                Personalized for {mlSignals.creatorProfile.primaryGenre} {mlSignals.creatorProfile.contentStyle}
              </span>
            )}

            {strategyLoading && <p className="text-sm text-muted-foreground">Loading trend strategy…</p>}
            {strategyError && !strategyLoading && <p className="text-sm text-destructive">{strategyError}</p>}

            {!strategyLoading && !strategyError && strategy && (
              <div className="space-y-8">

                {/* ② Predicted Core Trend + Confidence badge */}
                <div>
                  <h3 className="text-lg font-semibold text-muted-foreground mb-2">Predicted Core Trend</h3>
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="text-3xl font-bold text-primary">
                      {strategy.coreTrendExplanation ?? strategy.coreTrend}
                    </p>

                  </div>
                </div>

                {/* ③ Detailed Strategy (bullet list in personalized, paragraph otherwise) */}
                {(isPersonalized && strategy.strategyPoints?.length) ? (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-3">Strategy Highlights</h3>
                    <ul className="space-y-2">
                      {strategy.strategyPoints.map((point, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                          <p className="text-sm text-foreground leading-relaxed">{point}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : strategy.detailedStrategy ? (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-3">Detailed Strategy</h3>
                    <p className="text-foreground leading-relaxed">{strategy.detailedStrategy}</p>
                  </div>
                ) : null}



                {/* ⑤ Emerging Trends (personalized) */}
                {isPersonalized && strategy.emergingTrends?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Flame className="w-5 h-5 text-orange-400" /> Emerging Trends
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {strategy.emergingTrends.map((t, i) => (
                        <div key={i} className="glass rounded-xl p-4 border border-border/30 space-y-2">
                          <p className="font-semibold text-foreground text-sm">{t.trend}</p>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-orange-400/10 text-orange-400 text-xs font-medium border border-orange-400/20">{t.signal}</span>
                          <p className="text-xs text-muted-foreground leading-relaxed">{t.relevanceToYou}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ⑥ Top Keywords chips */}
                {topKeywords.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <Info className="w-5 h-5 text-primary" /> Top Keywords
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {topKeywords.map(kw => (
                        <span key={kw} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 capitalize">{kw}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ⑦ Trend Metrics table */}
                {strategy.trendMetrics && Object.keys(strategy.trendMetrics).length > 0 && (
                  <TrendMetricsTable metrics={strategy.trendMetrics} />
                )}

                {/* ⑧ Title Suggestions — before/after (personalized) */}
                {isPersonalized && strategy.titleSuggestions?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Flame className="w-5 h-5 text-orange-400" /> AI Title Suggestions
                    </h3>
                    <div className="space-y-4">
                      {strategy.titleSuggestions.map((ts, i) => (
                        <div key={i} className="glass rounded-xl p-5 border border-border/30 space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="rounded-lg p-3 bg-red-500/5 border border-red-500/20">
                              <p className="text-xs font-medium text-red-400 mb-1 uppercase tracking-wide">Before</p>
                              <p className="text-sm text-muted-foreground line-through">{ts.draft}</p>
                            </div>
                            <div className="rounded-lg p-3 bg-green-500/10 border border-green-500/20">
                              <p className="text-xs font-medium text-green-400 mb-1 uppercase tracking-wide">Optimized ✓</p>
                              <p className="text-sm text-foreground font-medium">{ts.optimized}</p>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{ts.whyBetter}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ⑨ Content Gaps (personalized) */}
                {isPersonalized && strategy.contentGaps?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-400" /> Content Gaps & Opportunities
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {strategy.contentGaps.map((g, i) => (
                        <div key={i} className="glass rounded-xl p-4 border border-yellow-500/20 bg-yellow-500/5 flex items-start gap-3">
                          <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-foreground text-sm mb-1">{g.topic}</p>
                            <p className="text-xs text-muted-foreground leading-relaxed">{g.insight}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ⑩ Channel-Specific Tips (personalized) */}
                {isPersonalized && strategy.channelSpecificTips?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-400" /> Channel-Specific Tips
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {strategy.channelSpecificTips.map((tip, i) => (
                        <div key={i} className="glass rounded-xl p-4 border border-green-500/20 bg-green-500/5 space-y-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                            <p className="font-semibold text-foreground text-sm">{tip.tip}</p>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed pl-6">{tip.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ⑪ Optimal Posting Schedule (personalized) */}
                {isPersonalized && strategy.optimalPosting && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <CalendarIcon className="w-5 h-5 text-primary" /> Optimal Posting Schedule
                    </h3>
                    <div className="glass rounded-xl p-5 border border-primary/20 bg-primary/5 space-y-4">
                      <div className="flex flex-wrap gap-6">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="w-5 h-5 text-primary shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Best Days</p>
                            <p className="text-sm font-bold text-foreground">{strategy.optimalPosting.bestDays}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-primary shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Best Time</p>
                            <p className="text-sm font-bold text-foreground">{strategy.optimalPosting.bestTime}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{strategy.optimalPosting.reason}</p>
                    </div>
                  </div>
                )}

                {/* ⑫ Content Tone badge (personalized) */}
                {isPersonalized && strategy.contentTone && (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-2 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-primary" /> Recommended Content Tone
                    </h3>
                    <span title={strategy.contentTone.reason}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary/10 text-primary font-semibold text-sm border border-primary/20 cursor-help">
                      <Zap className="w-3.5 h-3.5" /> {strategy.contentTone.recommended}
                    </span>
                    <p className="text-xs text-muted-foreground mt-2 max-w-prose">{strategy.contentTone.reason}</p>
                  </div>
                )}

                {/* ⑬ Predicted Audience Sentiment */}
                <div>
                  <h3 className="text-lg font-semibold text-muted-foreground mb-1">Predicted Audience Sentiment</h3>
                  {strategy.sentiment?.sampleSize && (
                    <p className="text-xs text-muted-foreground mb-4">
                      Based on {strategy.sentiment.sampleSize.toLocaleString()} samples
                      {strategy.sentiment.method ? ` · ${strategy.sentiment.method}` : ""}
                    </p>
                  )}
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" labelLine={false}
                          label={({ name, value }) => `${name}: ${value.toFixed(0)}%`}
                          outerRadius={80} dataKey="value">
                          {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* ⑭ Suggested YouTube Videos */}
                {strategy.suggestedVideos?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-4">Suggested YouTube Videos</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {strategy.suggestedVideos.map(video => (
                        <a key={video.videoId} href={video.url} target="_blank" rel="noopener noreferrer"
                          className="glass rounded-lg overflow-hidden hover:shadow-glow transition-smooth group">
                          <div className="aspect-video relative overflow-hidden">
                            <img src={video.thumbnail} alt={video.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-smooth" />
                            <div className="absolute inset-0 bg-background/0 group-hover:bg-background/10 transition-smooth flex items-center justify-center">
                              <ExternalLink className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-smooth" />
                            </div>
                            {video.similarityScore !== undefined && (
                              <div className="absolute top-2 right-2">
                                <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-xs font-semibold backdrop-blur-sm">
                                  {(video.similarityScore * 100).toFixed(0)}% match
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="p-4">
                            <h4 className="font-semibold text-foreground mb-1 line-clamp-2">{video.title}</h4>
                            <p className="text-sm text-muted-foreground">{video.channel}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}



                {/* ⑯ Marketing Insights */}
                {strategy.marketingInsights?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-4">Marketing Insights</h3>
                    <div className="flex flex-wrap gap-2">
                      {strategy.marketingInsights.map((kw, i) => (
                        <span key={i} className="px-4 py-2 glass rounded-full text-sm font-medium text-foreground border border-border">{kw}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ⑰ Description Keywords (click-to-copy, both modes) */}
                {strategy.descriptionKeywords?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <Clipboard className="w-5 h-5 text-primary" /> Description Keywords
                      <span className="text-xs text-muted-foreground font-normal">click to copy</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {strategy.descriptionKeywords.map(kw => <CopyChip key={kw} text={kw} />)}
                    </div>
                  </div>
                )}

                {/* Video Ideas (both modes) */}
                {strategy.videoIdeas?.length && (
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-yellow-400" /> Video Ideas
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {strategy.videoIdeas.map((idea, i) => (
                        <div key={i} className="glass rounded-xl p-5 border border-border/30 space-y-3 flex flex-col">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold w-fit border border-primary/20 capitalize">
                            #{idea.trendKeyword}
                          </span>
                          <p className="text-sm font-semibold text-foreground leading-snug">{idea.title}</p>
                          <p className="text-xs text-muted-foreground leading-relaxed flex-1">{idea.hook}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </Card>
        </>
      )}

      {/* ── Near-term Genre Trends ──────────────────────────────────────────── */}
      <Card className="glass p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Near Term Genre Trends</h2>
          <p className="text-muted-foreground">
            {startDate && endDate
              ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()} — ${forecastRegion}`
              : `Next ${forecastDays} Days — ${forecastRegion}`}
          </p>
        </div>

        {genreLoading && (
          <div className="h-80 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Near Term Genre Trends are loading...</p>
          </div>
        )}
        {genreError && !genreLoading && (
          <div className="h-80 flex items-center justify-center">
            <p className="text-sm text-destructive">{genreError}</p>
          </div>
        )}
        {!genreLoading && !genreError && genreForecast && (
          <>
            {/* "Your Genre" legend pill */}
            {creatorGenre && (() => {
              const present = genreForecast.genres.some(g => g.name.toLowerCase() === creatorGenre);
              if (!present) return null;
              return (
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: "hsl(var(--primary))" }} />
                  <span className="text-sm text-muted-foreground">
                    <span className="text-primary font-semibold capitalize">{creatorGenre}</span> — your primary genre
                  </span>
                </div>
              );
            })()}

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={genreForecast.genres}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    tick={(props: any) => {
                      const { x, y, payload } = props;
                      const isYou = creatorGenre && payload.value.toLowerCase() === creatorGenre;
                      return (
                        <g transform={`translate(${x},${y})`}>
                          <text
                            x={0} y={0} dy={16}
                            textAnchor="middle"
                            fill={isYou ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"}
                            fontWeight={isYou ? 700 : 400}
                            fontSize={12}
                          >
                            {payload.value}
                          </text>
                          {isYou && (
                            <text x={0} y={0} dy={30} textAnchor="middle" fill="hsl(var(--primary))" fontSize={10} fontWeight={600}>
                              ★ You
                            </text>
                          )}
                        </g>
                      );
                    }}
                    height={48}
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    formatter={(value: any) => `${value}%`}
                    contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                    labelStyle={{ color: "hsl(var(--foreground))" }}
                    itemStyle={{ color: "hsl(var(--foreground))" }}
                  />
                  <Bar dataKey="percentage" radius={[8, 8, 0, 0]}>
                    {genreForecast.genres.map((e, i) => {
                      const isCreatorGenre = creatorGenre && e.name.toLowerCase() === creatorGenre;
                      return (
                        <Cell
                          key={e.name}
                          fill={isCreatorGenre ? "hsl(var(--primary))" : BAR_COLORS[(i + 1) % BAR_COLORS.length]}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="pt-4 border-t border-border">
              <p className="text-foreground leading-relaxed">{genreForecast.summary}</p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
