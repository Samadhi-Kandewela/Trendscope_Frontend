// src/components/TitleOptimizer.tsx
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { getOnboardingProfile, optimizeTitle, type TitleSuggestion } from "@/lib/onboarding-api";
import { ArrowRight, Lightbulb, Sparkles, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface TitleOptimizerProps {
    region?: string;
}

export function TitleOptimizer({ region }: TitleOptimizerProps) {
    const { token } = useAuth();
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<TitleSuggestion[]>([]);
    const [creatorGenre, setCreatorGenre] = useState<string | undefined>();

    // Fetch creator profile once when dialog opens to get primaryGenre
    useEffect(() => {
        if (!open || !token || creatorGenre) return;
        getOnboardingProfile(token)
            .then((data) => {
                if (data.profile?.primaryGenre) {
                    setCreatorGenre(data.profile.primaryGenre);
                }
            })
            .catch(() => { /* non-critical */ });
    }, [open, token]);

    const handleOptimize = async () => {
        if (!token || !draft.trim()) return;

        setLoading(true);
        setSuggestions([]);
        try {
            const data = await optimizeTitle(token, draft.trim(), region, creatorGenre);
            setSuggestions(data.suggestions ?? []);
            if (!data.suggestions?.length) {
                toast.info("No suggestions generated. Try a different title.");
            }
        } catch (err: any) {
            toast.error(err.message || "Failed to optimize title.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setSuggestions([]); setDraft(""); } }}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="glass border-border gap-2"
                >
                    <Sparkles className="w-4 h-4" />
                    Title Assistant
                </Button>
            </DialogTrigger>

            <DialogContent className="glass border-border sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Title Optimizer
                    </DialogTitle>
                    <DialogDescription>
                        Enter a draft title and get AI-optimized suggestions using trending keywords.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-2">
                    {/* Input */}
                    <div className="flex gap-2">
                        <Input
                            placeholder="Enter your draft title…"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleOptimize()}
                            className="glass border border-border/40"
                        />
                        <Button
                            onClick={handleOptimize}
                            disabled={loading || !draft.trim()}
                            className="bg-gradient-primary text-primary-foreground font-semibold shrink-0"
                        >
                            {loading ? "…" : "Optimize"}
                        </Button>
                    </div>

                    {/* Suggestions */}
                    {suggestions.length > 0 && (
                        <div className="space-y-3">
                            {suggestions.map((s, i) => (
                                <div
                                    key={i}
                                    className="glass rounded-lg p-4 border border-border/30 space-y-2"
                                >
                                    <div className="flex items-start gap-2">
                                        <Lightbulb className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                        <p className="text-foreground font-semibold text-sm">
                                            {s.optimizedTitle}
                                        </p>
                                    </div>

                                    <div className="flex items-start gap-2 text-xs text-muted-foreground">
                                        <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                                        <span>{s.whyBetter}</span>
                                    </div>

                                    {s.trendingKeywordsUsed?.length > 0 && (
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <Tag className="w-3 h-3 text-muted-foreground" />
                                            {s.trendingKeywordsUsed.map((kw) => (
                                                <span
                                                    key={kw}
                                                    className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                                                >
                                                    {kw}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
