import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Discussion } from "@/lib/community-api";
import { formatDistanceToNow } from "date-fns";
import { Bookmark, Heart, MessageCircle, MoreHorizontal, Send, Share2 } from "lucide-react";

interface DiscussionCardProps {
    discussion: Discussion;
    onVote: (id: number, type: "up" | "down") => void;
    onClick: (id: number) => void;
}

export function DiscussionCard({ discussion, onVote, onClick }: DiscussionCardProps) {
    return (
        <Card className="glass border-border/50 overflow-hidden mb-8 transition-all hover:shadow-lg">

            {/* 
        1. Header: User Info + Options
        Using flex row for classic social header
      */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 cursor-pointer">
                    <Avatar className="h-9 w-9 ring-2 ring-primary/10">
                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white font-bold text-xs">
                            {discussion.author.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col leading-tight">
                        <span className="text-sm font-semibold hover:underline">{discussion.author}</span>
                        <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}
                        </span>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </div>

            {/* 
        2. Media: Full Width
        If no media, show a gradient or pattern placeholder if desired, but here we just show text
      */}
            {discussion.media_url ? (
                <div
                    className="w-full bg-black/5 relative cursor-pointer group"
                    onClick={() => onClick(discussion.id)}
                >
                    <img
                        src={discussion.media_url}
                        alt="Post content"
                        className="w-full h-auto max-h-[500px] object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                </div>
            ) : null}

            {/* 
        3. Action Bar: Standard Icons
      */}
            <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 p-0 hover:bg-transparent hover:text-red-500 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            onVote(discussion.id, "up");
                        }}
                    >
                        <Heart className={`h-6 w-6 ${discussion.is_liked ? "fill-red-500 text-red-500" : ""}`} />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 p-0 hover:bg-transparent hover:text-blue-500 transition-colors"
                        onClick={() => onClick(discussion.id)}
                    >
                        <MessageCircle className="h-6 w-6 -scale-x-100" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 p-0 hover:bg-transparent hover:text-green-500 transition-colors"
                    >
                        <Send className="h-6 w-6 -rotate-45 -mt-1" />
                    </Button>
                </div>

                <Button variant="ghost" size="icon" className="h-6 w-6 p-0 hover:bg-transparent">
                    <Bookmark className="h-6 w-6" />
                </Button>
            </div>

            {/* 
        4. Likes & Content
      */}
            <div className="px-4 pb-4 space-y-2">
                {/* Like Count */}
                <div className="text-sm font-semibold">
                    {discussion.upvotes} likes
                </div>

                {/* Content Preview */}
                <div className="text-sm leading-relaxed">
                    <span className="font-semibold mr-2 cursor-pointer hover:underline">{discussion.author}</span>
                    {discussion.title && <span className="font-medium block md:inline md:mr-1">{discussion.title}</span>}
                    <span className="text-muted-foreground whitespace-pre-wrap line-clamp-2">
                        {discussion.body}
                    </span>
                </div>

                {/* Tags */}
                {discussion.tags.length > 0 && (
                    <div className="flex flex-wrap gap-x-2 gap-y-1">
                        {discussion.tags.map(t => (
                            <span key={t} className="text-sm text-blue-500 hover:text-blue-600 cursor-pointer">
                                #{t}
                            </span>
                        ))}
                    </div>
                )}

                {/* View Comments Link */}
                {discussion.comment_count > 0 ? (
                    <div
                        className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors pt-1"
                        onClick={() => onClick(discussion.id)}
                    >
                        View all {discussion.comment_count} comments
                    </div>
                ) : (
                    <div className="text-xs text-muted-foreground pt-1">
                        Be the first to comment...
                    </div>
                )}

                {/* Time Ago (Bottom) if desired, usually top is enough but Insta puts it bottom too sometimes */}
                <div className="text-[10px] text-muted-foreground uppercase tracking-wide pt-1">
                    {formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}
                </div>
            </div>
        </Card>
    );
}
