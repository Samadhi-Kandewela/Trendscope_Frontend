import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { createDiscussion, Discussion, uploadFile } from "@/lib/community-api";
import { zodResolver } from "@hookform/resolvers/zod";
import { Hash, Image as ImageIcon, Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";

const formSchema = z.object({
    title: z.string().min(5, {
        message: "Title must be at least 5 characters.",
    }),
    body: z.string().min(10, {
        message: "Content must be at least 10 characters.",
    }),
    tags: z.string().min(1, {
        message: "At least one tag is required.",
    }),
    media_url: z.string().optional(),
});

interface CreatePostDialogProps {
    onPostCreated: (post: Discussion) => void;
}

export function CreatePostDialog({ onPostCreated }: CreatePostDialogProps) {
    const [open, setOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [showTagInput, setShowTagInput] = useState(false);
    const { user } = useAuth();
    const displayName = user?.full_name || "User";
    const initials = displayName.slice(0, 2).toUpperCase();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            body: "",
            tags: "",
            media_url: "",
        },
    });

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const url = await uploadFile(file);
            if (url) {
                form.setValue("media_url", url);
                setPreviewUrl(url);
                toast.success("Image added");
            }
        } catch (error) {
            // Error handled in uploadFile
        } finally {
            setIsUploading(false);
        }
    };

    const removeImage = () => {
        form.setValue("media_url", "");
        setPreviewUrl(null);
    };

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            const tagsArray = values.tags.split(",").map((t) => t.trim()).filter(Boolean);

            const newPost = await createDiscussion({
                title: values.title,
                body: values.body,
                tags: tagsArray,
                media_url: values.media_url || undefined,
                author_username: displayName,
            });

            if (newPost) {
                toast.success("Discussion started!");
                onPostCreated(newPost);
                setOpen(false);
                form.reset();
                setPreviewUrl(null);
                setShowTagInput(false);
            }
        } catch (error) {
            toast.error("Failed to create post. Please try again.");
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-primary text-primary-foreground border-0 hover:bg-primary/90 shadow-md">
                    <Plus className="h-4 w-4" /> Start Discussion
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] p-0 gap-0 overflow-hidden bg-background border-border/50 shadow-2xl">
                <DialogHeader className="p-4 border-b border-border/50">
                    <DialogTitle className="text-base font-semibold text-center">Create new post</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col">
                        <div className="p-6 space-y-4">

                            {/* User Info (Simulated) */}
                            <div className="flex items-center gap-3 mb-2">
                                <Avatar className="h-10 w-10">
                                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white font-bold">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col">
                                    <span className="text-sm font-semibold">{displayName}</span>
                                    <span className="text-xs text-muted-foreground">Posting to Public Feed</span>
                                </div>
                            </div>

                            {/* Title Input - No Border */}
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Input
                                                placeholder="What's this discussion about?"
                                                className="text-xl font-bold border-0 focus-visible:ring-0 px-0 h-auto placeholder:text-muted-foreground/50 bg-transparent"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Body Input - No Border, Auto-resize feel */}
                            <FormField
                                control={form.control}
                                name="body"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Share your strategy, insights, or ask a question..."
                                                className="min-h-[120px] resize-none border-0 focus-visible:ring-0 px-0 text-base placeholder:text-muted-foreground/50 bg-transparent"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Tag Input (Conditional or Inline) */}
                            {(showTagInput || form.getValues("tags")) && (
                                <FormField
                                    control={form.control}
                                    name="tags"
                                    render={({ field }) => (
                                        <FormItem className="animate-in fade-in slide-in-from-top-2">
                                            <div className="flex items-center gap-2">
                                                <Hash className="h-4 w-4 text-muted-foreground" />
                                                <FormControl>
                                                    <Input
                                                        placeholder="Add tags (gaming, strategy, summer)..."
                                                        className="border-0 border-b border-border/50 focus-visible:ring-0 px-0 h-8 rounded-none bg-transparent"
                                                        {...field}
                                                    />
                                                </FormControl>
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}

                            {/* Image Preview */}
                            {previewUrl && (
                                <div className="relative rounded-xl overflow-hidden border border-border bg-muted/20 group">
                                    <img src={previewUrl} alt="Preview" className="w-full h-auto max-h-[300px] object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={removeImage}
                                            className="gap-2"
                                        >
                                            <X className="h-4 w-4" /> Remove Photo
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Separator className="bg-border/50" />

                        {/* Bottom Toolkit */}
                        <div className="p-4 flex items-center justify-between bg-muted/10">
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full"
                                        onClick={() => document.getElementById("file-upload")?.click()}
                                        disabled={isUploading}
                                    >
                                        {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImageIcon className="h-5 w-5" />}
                                    </Button>
                                    <Input
                                        id="file-upload"
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className={`rounded-full ${showTagInput ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/10"}`}
                                    onClick={() => setShowTagInput(!showTagInput)}
                                >
                                    <Hash className="h-5 w-5" />
                                </Button>
                            </div>

                            <Button
                                type="submit"
                                className="rounded-full px-6 font-semibold bg-primary hover:bg-primary/90"
                                disabled={form.formState.isSubmitting || isUploading}
                            >
                                {form.formState.isSubmitting ? "Posting..." : "Post"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
