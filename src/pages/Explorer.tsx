import { Compass, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function Explorer() {
  return (
    <div className="min-h-screen p-8 space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
          <Compass className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-foreground">Explorer</h1>
          <p className="text-muted-foreground">Discover new content opportunities</p>
        </div>
      </div>

      <Card className="glass p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search for trends, topics, or creators..."
            className="pl-10 glass border-border"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: "Rising Topics", count: "24 new" },
          { title: "Popular Keywords", count: "156 active" },
          { title: "Trending Hashtags", count: "89 hot" },
        ].map((item, index) => (
          <Card key={index} className="glass p-6">
            <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
            <p className="text-sm text-muted-foreground">{item.count}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
