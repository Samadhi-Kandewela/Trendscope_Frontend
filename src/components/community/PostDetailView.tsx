import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Comment, createComment, getDiscussion, voteDiscussion } from "@/lib/community-api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ArrowBigDown, ArrowBigUp, MessageSquare, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DiscussionCard } from "./DiscussionCard";
import { useAuth } from "@/hooks/useAuth";

interface PostDetailViewProps {
    postId: number | null;
    onClose: () => void;
}

export function PostDetailView({ postId, onClose }: PostDetailViewProps) {
    const [commentBody, setCommentBody] = useState("");
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const displayName = user?.full_name || "User";

    const { data: discussion, isLoading } = useQuery({
        queryKey: ["discussion", postId],
        queryFn: () => (postId ? getDiscussion(postId) : null),
        enabled: !!postId,
    });

    const handleVote = async (id: number, type: "up" | "down") => {
        // Optimistic update could go here, but for now we'll just invalidate
        await voteDiscussion(id, type, displayName);
        queryClient.invalidateQueries({ queryKey: ["discussion", postId] });
        queryClient.invalidateQueries({ queryKey: ["discussions"] });
    };

    const handlePostComment = async () => {
        if (!postId || !commentBody.trim()) return;

        try {
            await createComment(postId, {
                body: commentBody,
                author_username: displayName,
            });
            setCommentBody("");
            toast.success("Comment posted!");
            queryClient.invalidateQueries({ queryKey: ["discussion", postId] });
            queryClient.invalidateQueries({ queryKey: ["discussions"] }); // update comment count in feed
        } catch (error) {
            // error handling handled in api service
        }
    };

    if (!postId) return null;

    return (
        <Dialog open={!!postId} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[700px] h-[80vh] flex flex-col p-0 gap-0 glass border-border/50 overflow-hidden">
                <DialogHeader className="p-4 border-b border-border/50 shrink-0">
                    <DialogTitle>Discussion</DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {isLoading ? (
                        <div className="flex justify-center py-8">Loading discussion...</div>
                    ) : discussion ? (
                        <>
                            {/* Reuse card logic but maybe styled differently or just the card itself */}
                            <div className="border-b border-border/50 pb-6">
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="flex flex-col items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 hover:text-primary hover:bg-transparent"
                                            onClick={() => handleVote(discussion.id, "up")}
                                        >
                                            <ArrowBigUp className="h-6 w-6" />
                                        </Button>
                                        <span className="text-lg font-bold">{discussion.upvotes}</span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 hover:text-destructive hover:bg-transparent"
                                            onClick={() => handleVote(discussion.id, "down")}
                                        >
                                            <ArrowBigDown className="h-6 w-6" />
                                        </Button>
                                    </div>

                                    <div className="flex-1">
                                        <h1 className="text-xl font-bold mb-2">{discussion.title}</h1>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                                            <span className="font-medium text-foreground">@{discussion.author}</span>
                                            <span>•</span>
                                            <span>{formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}</span>
                                        </div>

                                        <div className="prose prose-invert max-w-none mb-4 text-sm">
                                            <p className="whitespace-pre-wrap">{discussion.body}</p>
                                        </div>

                                        {discussion.media_url && (
                                            <div className="mb-4 rounded-lg overflow-hidden border border-border/50">
                                                <img src={discussion.media_url} alt="Attachment" className="w-full h-auto" />
                                            </div>
                                        )}

                                        <div className="flex flex-wrap gap-2">
                                            {discussion.tags.map(tag => (
                                                <span key={tag} className="px-2 py-1 rounded bg-secondary/50 text-xs">{tag}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Comments Section */}
                            <div className="space-y-4">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4" />
                                    {discussion.comments?.length || 0} Comments
                                </h3>

                                {discussion.comments?.map((comment: Comment) => (
                                    <div key={comment.id} className="flex gap-3 p-3 rounded-lg bg-card/50 border border-border/30">
                                        <Avatar className="h-8 w-8">
                                            <AvatarFallback>{comment.author[0]}</AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium text-sm">{comment.author}</span>
                                                <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">{comment.body}</p>
                                        </div>
                                    </div>
                                ))}

                                {(!discussion.comments || discussion.comments.length === 0) && (
                                    <p className="text-sm text-muted-foreground italic">No comments yet. Be the first to share your thoughts!</p>
                                )}
                            </div>
                        </>
                    ) : (
                        <div>Failed to load discussion.</div>
                    )}
                </div>

                {/* Comment Input */}
                <div className="p-4 border-t border-border/50 shrink-0 bg-background/50 backdrop-blur-sm">
                    <div className="flex gap-2">
                        <Textarea
                            value={commentBody}
                            onChange={(e) => setCommentBody(e.target.value)}
                            placeholder="Add to the discussion..."
                            className="min-h-[2.5rem] max-h-[10rem] resize-none"
                        />
                        <Button
                            size="icon"
                            className="h-10 w-10 shrink-0"
                            onClick={handlePostComment}
                            disabled={!commentBody.trim()}
                        >
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
