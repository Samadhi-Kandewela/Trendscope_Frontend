import { CreatePostDialog } from "@/components/community/CreatePostDialog";
import { DiscussionCard } from "@/components/community/DiscussionCard";
import { PostDetailView } from "@/components/community/PostDetailView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Discussion, getDiscussions, getTopStrategists, getTrendingTags, Strategist, TrendingTag, SortOption, voteDiscussion } from "@/lib/community-api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Flame, Hash, MessageCircle, TrendingUp, UserPlus } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function Community() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedPostId, setSelectedPostId] = useState<number | null>(null);

    const sort = (searchParams.get("sort") as SortOption) || "recent";
    const tag = searchParams.get("tag") || undefined;

    const queryClient = useQueryClient();
    const { user } = useAuth();

    // Fetch discussions
    const { data: discussions = [], isLoading } = useQuery({
        queryKey: ["discussions", sort, tag],
        queryFn: () => getDiscussions(tag, sort),
    });

    const { data: strategists = [] } = useQuery<Strategist[]>({
        queryKey: ["strategists"],
        queryFn: getTopStrategists,
    });

    const { data: trendingTags = [] } = useQuery<TrendingTag[]>({
        queryKey: ["trendingTags"],
        queryFn: getTrendingTags,
    });

    const handleVote = async (id: number, type: "up" | "down") => {
        if (!user) {
            // toast.error("Please log in to vote"); // Optional: prompt login
            return;
        }
        try {
            // Using user.full_name as username for now to match other parts
            const data = await voteDiscussion(id, type, user.full_name);

            queryClient.setQueryData(
                ["discussions", sort, tag],
                (old: Discussion[] | undefined) =>
                    old?.map((d) =>
                        d.id === id
                            ? {
                                ...d,
                                upvotes: data.upvotes,
                                is_liked: data.action === "added"
                            }
                            : d
                    )
            );
        } catch (error) {
            // Error handled in api
        }
    };

    const updateSort = (newSort: string) => {
        const newParams = new URLSearchParams(searchParams);
        newParams.set("sort", newSort);
        setSearchParams(newParams);
    };

    return (
        <div className="min-h-screen bg-transparent">
            {/* 
        Container: max-w-6xl for wider feel
        Using flex layout for Feed + Sidebar
      */}
            <div className="max-w-6xl mx-auto px-4 py-8 flex items-start gap-8">

                {/* Main Feed Column */}
                <div className="flex-1 max-w-2xl mx-auto w-full">

                    {/* Mobile Header / Actions */}
                    <div className="flex items-center justify-between lg:hidden mb-4">
                        <h1 className="text-2xl font-bold">Trend Feed</h1>
                        <CreatePostDialog onPostCreated={() => queryClient.invalidateQueries({ queryKey: ["discussions"] })} />
                    </div>

                    {/* Sort Tabs - Sticky */}
                    <div className="sticky top-0 z-10 glass rounded-xl p-2 flex items-center mb-6 shadow-sm border border-border/50 backdrop-blur-md">
                        <div className="flex items-center gap-1 w-full justify-between sm:justify-start">
                            <Button
                                variant={sort === "recent" ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => updateSort("recent")}
                                className="gap-2 rounded-lg"
                            >
                                <MessageCircle className="h-4 w-4" /> Recent
                            </Button>
                            <Button
                                variant={sort === "trending" ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => updateSort("trending")}
                                className="gap-2 rounded-lg"
                            >
                                <TrendingUp className="h-4 w-4" /> Trending
                            </Button>
                            <Button
                                variant={sort === "popular" ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => updateSort("popular")}
                                className="gap-2 rounded-lg"
                            >
                                <Flame className="h-4 w-4" /> Popular
                            </Button>
                        </div>
                    </div>

                    {/* Feed Items */}
                    <div className="space-y-6">
                        {isLoading ? (
                            // Skeleton loading
                            Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="h-96 rounded-xl bg-card/30 animate-pulse border border-border/50" />
                            ))
                        ) : discussions.length > 0 ? (
                            discussions.map((discussion) => (
                                <DiscussionCard
                                    key={discussion.id}
                                    discussion={discussion}
                                    onVote={handleVote}
                                    onClick={setSelectedPostId}
                                />
                            ))
                        ) : (
                            <div className="py-20 text-center glass rounded-xl border border-border/50">
                                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
                                    <MessageCircle className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-medium">No discussions yet</h3>
                                <p className="text-muted-foreground mb-4 max-w-xs mx-auto">
                                    Be the first to share a strategy or insight with the community.
                                </p>
                                <CreatePostDialog onPostCreated={() => queryClient.invalidateQueries({ queryKey: ["discussions"] })} />
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Sidebar (Desktop) */}
                <aside className="hidden lg:block w-80 shrink-0 sticky top-20 space-y-6 h-fit">
                    {/* Create Post CTA */}
                    <div className="glass rounded-xl p-4 border border-border/50 shadow-sm transition-all hover:shadow-md">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-lg">Community</h3>
                            </div>
                            <CreatePostDialog onPostCreated={() => queryClient.invalidateQueries({ queryKey: ["discussions"] })} />
                        </div>
                    </div>

                    {/* Trending Tags */}
                    <Card className="glass border-border/50 shadow-sm">
                        <CardHeader className="pb-3 pt-4">
                            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Trending Tags
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1">
                            {trendingTags.map((t) => (
                                <div
                                    key={t.tag}
                                    className="flex items-center justify-between group cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-colors"
                                    onClick={() => {
                                        const newParams = new URLSearchParams(searchParams);
                                        newParams.set("tag", t.tag);
                                        setSearchParams(newParams);
                                    }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
                                            <Hash className="h-4 w-4" />
                                        </div>
                                        <div className="flex flex-col leading-none gap-1">
                                            <span className="text-sm font-medium group-hover:text-primary transition-colors">#{t.tag}</span>
                                            <span className="text-[10px] text-muted-foreground">{t.count} discussions</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Top Contributors */}
                    <Card className="glass border-border/50 shadow-sm">
                        <CardHeader className="pb-3 pt-4">
                            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Top Strategists
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {strategists.map((s, i) => (
                                <div key={s.username} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={`h-8 w-8 rounded-full items-center justify-center flex text-xs font-bold text-white relative ${i === 0 ? "bg-gradient-to-br from-yellow-400 to-orange-500" :
                                            i === 1 ? "bg-gradient-to-br from-gray-300 to-gray-500" :
                                                "bg-gradient-to-br from-orange-400 to-red-500"
                                            }`}>
                                            {s.username.slice(0, 2).toUpperCase()}
                                            {i === 0 && (
                                                <span className="absolute -top-2 -right-1 text-xs">👑</span>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium hover:underline cursor-pointer">{s.username}</span>
                                            <span className="text-[10px] text-muted-foreground">{s.karma} karma</span>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full hover:bg-primary/10 hover:text-primary">
                                        <UserPlus className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <div className="text-xs text-muted-foreground px-2 text-center opacity-50">
                        © 2026 TrendScope Inc.
                    </div>
                </aside>

            </div>

            {/* Post Detail Modal */}
            {selectedPostId && (
                <PostDetailView
                    postId={selectedPostId}
                    onClose={() => setSelectedPostId(null)}
                />
            )}
        </div>
    );
}
