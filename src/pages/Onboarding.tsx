// src/pages/Onboarding.tsx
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
import { useAuth } from "@/hooks/useAuth";
import {
    fetchChannelData,
    getOnboardingEnums,
    type OnboardingEnums,
    type ProfilePayload,
    saveOnboardingProfile,
} from "@/lib/onboarding-api";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Globe,
    Sparkles,
    Target,
    Youtube,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

// ── Region options (same set used elsewhere) ─────────────────
const REGIONS = [
    { label: "United States", value: "US" },
    { label: "United Kingdom", value: "GB" },
    { label: "Singapore", value: "SG" },
    { label: "Canada", value: "CA" },
    { label: "South Africa", value: "ZA" },
    { label: "Australia", value: "AU" },
    { label: "India", value: "IN" },
    { label: "Ireland", value: "IE" },
    { label: "New Zealand", value: "NZ" },
    { label: "Global", value: "Global" },
] as const;

// ── Genre values — must match DB exactly for filtering ────────
const GENRES = [
    "Lifestyle",
    "Gaming",
    "Vlogs",
    "Sports",
    "Music",
    "News",
    "Education",
    "Tech",
] as const;

const STEP_COUNT = 3;

export default function Onboarding() {
    const navigate = useNavigate();
    const { token } = useAuth();

    // ── Form state ──────────────────────────────────────────────
    const [step, setStep] = useState(1);
    const [enums, setEnums] = useState<OnboardingEnums | null>(null);
    const [loading, setLoading] = useState(false);
    const [enumsLoading, setEnumsLoading] = useState(true);

    const [primaryGenre, setPrimaryGenre] = useState("");
    const [contentStyle, setContentStyle] = useState("");
    const [targetAge, setTargetAge] = useState("");
    const [targetRegion, setTargetRegion] = useState("US");
    const [creatorGoal, setCreatorGoal] = useState("");
    const [channelUrl, setChannelUrl] = useState("");

    // ── Load enums on mount ─────────────────────────────────────
    useEffect(() => {
        getOnboardingEnums()
            .then(setEnums)
            .catch(() => toast.error("Failed to load form options."))
            .finally(() => setEnumsLoading(false));
    }, []);

    // ── Step validation ─────────────────────────────────────────
    const isStep1Valid = primaryGenre && contentStyle;
    const isStep2Valid = targetAge && creatorGoal;

    // ── Skip handler ─────────────────────────────────────────────
    const handleSkip = () => {
        localStorage.setItem("ts_onboarding_complete", "true");
        navigate("/dashboard", { replace: true });
    };

    // ── Submit handler ──────────────────────────────────────────
    const handleSubmit = async () => {
        if (!token) return;

        setLoading(true);
        try {
            const payload: ProfilePayload = {
                primaryGenre,
                contentStyle,
                targetAudienceAge: targetAge,
                targetRegion,
                creatorGoal,
            };

            if (channelUrl.trim()) {
                payload.channelUrl = channelUrl.trim();
            }

            await saveOnboardingProfile(token, payload);

            // If channel URL provided, fetch channel data too
            if (channelUrl.trim()) {
                try {
                    await fetchChannelData(token, channelUrl.trim());
                } catch {
                    // Non-critical; profile is already saved
                    console.warn("Channel fetch failed, profile saved without it.");
                }
            }

            // Mark onboarding complete in localStorage so ProtectedRoute
            // doesn't re-check on next navigation.
            localStorage.setItem("ts_onboarding_complete", "true");

            toast.success("Profile created! Let's explore trends 🚀");
            navigate("/dashboard", { replace: true });
        } catch (err: any) {
            toast.error(err.message || "Failed to save profile.");
        } finally {
            setLoading(false);
        }
    };

    // ── Render helpers ──────────────────────────────────────────

    const renderStepDots = () => (
        <div className="flex items-center justify-center gap-2 mb-8">
            {Array.from({ length: STEP_COUNT }, (_, i) => {
                const n = i + 1;
                const isActive = n === step;
                const isDone = n < step;
                return (
                    <div
                        key={n}
                        className={`h-2.5 rounded-full transition-all duration-300 ${isActive
                            ? "w-8 bg-primary"
                            : isDone
                                ? "w-2.5 bg-primary/60"
                                : "w-2.5 bg-border"
                            }`}
                    />
                );
            })}
        </div>
    );

    const renderStep1 = () => (
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-foreground">Creator Identity</h2>
                    <p className="text-sm text-muted-foreground">What type of content do you create?</p>
                </div>
            </div>

            {/* Primary Genre */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Primary Genre</label>
                <Select value={primaryGenre} onValueChange={setPrimaryGenre}>
                    <SelectTrigger className="glass border border-border/40">
                        <SelectValue placeholder="Select your primary genre" />
                    </SelectTrigger>
                    <SelectContent className="glass border-border">
                        {GENRES.map((g) => (
                            <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Content Style */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Content Style</label>
                <Select value={contentStyle} onValueChange={setContentStyle}>
                    <SelectTrigger className="glass border border-border/40">
                        <SelectValue placeholder="Select your content style" />
                    </SelectTrigger>
                    <SelectContent className="glass border-border">
                        {enums?.contentStyles.map((s) => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-foreground">Audience & Goals</h2>
                    <p className="text-sm text-muted-foreground">Who are you creating for?</p>
                </div>
            </div>

            {/* Target Audience Age */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Target Audience Age</label>
                <Select value={targetAge} onValueChange={setTargetAge}>
                    <SelectTrigger className="glass border border-border/40">
                        <SelectValue placeholder="Select age range" />
                    </SelectTrigger>
                    <SelectContent className="glass border-border">
                        {enums?.ageRanges.map((a) => (
                            <SelectItem key={a} value={a}>{a}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Target Region */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Target Region</label>
                <Select value={targetRegion} onValueChange={setTargetRegion}>
                    <SelectTrigger className="glass border border-border/40">
                        <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent className="glass border-border">
                        {REGIONS.map((r) => (
                            <SelectItem key={r.value} value={r.value}>
                                <span className="flex items-center gap-2">
                                    <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                                    {r.label}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Creator Goal */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Primary Goal</label>
                <Select value={creatorGoal} onValueChange={setCreatorGoal}>
                    <SelectTrigger className="glass border border-border/40">
                        <SelectValue placeholder="What's your main goal?" />
                    </SelectTrigger>
                    <SelectContent className="glass border-border">
                        {enums?.goals.map((g) => (
                            <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Youtube className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-foreground">Connect Channel</h2>
                    <p className="text-sm text-muted-foreground">Optional — link your YouTube channel</p>
                </div>
            </div>

            {/* Channel URL */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">YouTube Channel URL</label>
                <Input
                    type="url"
                    value={channelUrl}
                    onChange={(e) => setChannelUrl(e.target.value)}
                    placeholder="https://www.youtube.com/@YourChannel"
                    className="glass border border-border/40"
                />
                <p className="text-xs text-muted-foreground">
                    We'll pull your channel stats automatically. You can skip this and add it later in Settings.
                </p>
            </div>

            {/* Summary */}
            <div className="rounded-xl glass border border-border/30 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    Your Creator Profile
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <span className="text-muted-foreground">Genre</span>
                    <span className="text-foreground font-medium">{primaryGenre || "—"}</span>
                    <span className="text-muted-foreground">Style</span>
                    <span className="text-foreground font-medium">{contentStyle || "—"}</span>
                    <span className="text-muted-foreground">Audience</span>
                    <span className="text-foreground font-medium">{targetAge || "—"}</span>
                    <span className="text-muted-foreground">Region</span>
                    <span className="text-foreground font-medium">{REGIONS.find(r => r.value === targetRegion)?.label || targetRegion}</span>
                    <span className="text-muted-foreground">Goal</span>
                    <span className="text-foreground font-medium">{enums?.goals.find(g => g.value === creatorGoal)?.label || "—"}</span>
                </div>
            </div>
        </div>
    );

    // ── Main render ─────────────────────────────────────────────

    if (enumsLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <p className="text-sm text-muted-foreground">Loading onboarding…</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
            <Card className="glass w-full max-w-lg p-8 shadow-card">
                {/* Header */}
                <div className="text-center mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                        Welcome to TrendScope
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Let's personalize your trend strategies
                    </p>
                </div>

                {renderStepDots()}

                {/* Step content */}
                <div className="min-h-[280px]">
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                </div>

                {/* Navigation buttons */}
                <div className="flex items-center justify-between mt-8">
                    <div className="flex items-center gap-2">
                        {step > 1 && (
                            <Button
                                variant="ghost"
                                onClick={() => setStep(step - 1)}
                                disabled={loading}
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                        )}
                        <Button
                            variant="link"
                            onClick={handleSkip}
                            className="text-muted-foreground hover:text-foreground px-2"
                        >
                            Skip for now
                        </Button>
                    </div>

                    {step < STEP_COUNT ? (
                        <Button
                            onClick={() => setStep(step + 1)}
                            disabled={step === 1 ? !isStep1Valid : !isStep2Valid}
                            className="bg-gradient-primary hover:shadow-glow text-primary-foreground font-semibold"
                        >
                            Next
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    ) : (
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-gradient-primary hover:shadow-glow text-primary-foreground font-semibold"
                        >
                            {loading ? "Saving…" : "Complete Setup"}
                            {!loading && <CheckCircle2 className="w-4 h-4 ml-2" />}
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
}
