import { Card } from "@/components/ui/card";
import { Eye, Play } from "lucide-react";

interface VideoCardProps {
  thumbnail: string;
  title: string;
  channel: string;
  views: string;
  url?: string; // 👈 added URL support
}

export function VideoCard({ thumbnail, title, channel, views, url }: VideoCardProps) {
  const card = (
    <Card className="glass overflow-hidden group cursor-pointer transition-smooth hover:scale-[1.02] hover:shadow-glow">
      <div className="relative aspect-video overflow-hidden">
        <img
          src={thumbnail}
          alt={title}
          className="w-full h-full object-cover transition-smooth group-hover:scale-110"
        />

        {/* Hover Play Button Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-smooth flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center">
            <Play className="w-6 h-6 text-primary-foreground fill-current" />
          </div>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-smooth">
          {title}
        </h3>

        <p className="text-sm text-muted-foreground mb-3">{channel}</p>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Eye className="w-4 h-4" />
          <span>{views} views</span>
        </div>
      </div>
    </Card>
  );

  // If URL exists → wrap with <a> so clicking plays the YouTube video
  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        {card}
      </a>
    );
  }

  // Fallback: card without link
  return card;
}
