import { toast } from "sonner";

// Base URL for the backend API
const API_BASE_URL = "http://127.0.0.1:5000/api/community";

export interface Discussion {
  id: number;
  title: string;
  body: string;
  author: string;
  created_at: string;
  upvotes: number;
  view_count: number; // mapped from backend "views" if consistent, note backend returns "views" in sample but model says "view_count"
  // adjusting based on sample output:
  // "views": 0
  views?: number;
  media_url?: string;
  linked_context?: Record<string, any>;
  tags: string[];
  comment_count: number;
  is_liked?: boolean;
}

export interface Comment {
  id: number;
  body: string;
  author: string;
  created_at: string;
}

export type SortOption = "recent" | "popular" | "trending";

export const getDiscussions = async (tag?: string, sort: SortOption = "recent"): Promise<Discussion[]> => {
  try {
    const params = new URLSearchParams();
    if (tag) params.append("tag", tag);
    if (sort) params.append("sort", sort);

    const response = await fetch(`${API_BASE_URL}/discussions?${params.toString()}`);
    if (!response.ok) throw new Error("Failed to fetch discussions");
    return await response.json();
  } catch (error) {
    console.error("Error fetching discussions:", error);
    toast.error("Could not load discussions");
    return [];
  }
};

export const getDiscussion = async (id: number): Promise<Discussion & { comments: Comment[] }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/discussions/${id}`);
    if (!response.ok) throw new Error("Failed to fetch discussion details");
    return await response.json();
  } catch (error) {
    console.error("Error fetching discussion:", error);
    toast.error("Could not load discussion details");
    throw error;
  }
};

export const createDiscussion = async (data: {
  title: string;
  body: string;
  tags: string[];
  media_url?: string;
  linked_context?: Record<string, any>;
  author_username: string;
}): Promise<Discussion | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/discussions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to create discussion");
    return await response.json();
  } catch (error) {
    console.error("Error creating discussion:", error);
    toast.error("Could not create discussion");
    return null;
  }
};

export const createComment = async (discussionId: number, data: { body: string; author_username: string }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/discussions/${discussionId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to post comment");
    return await response.json();
  } catch (error) {
    console.error("Error posting comment:", error);
    toast.error("Could not post comment");
    throw error;
  }
};

export const voteDiscussion = async (discussionId: number, type: "up" | "down", username: string): Promise<{ upvotes: number; action: "added" | "removed" }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/discussions/${discussionId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, username }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Failed to vote: ${response.status} ${errText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error voting:", error);
    toast.error("Could not record vote");
    throw error;
  }
};

export const uploadFile = async (file: File): Promise<string | null> => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const baseHost = API_BASE_URL.replace("/api/community", ""); // Hack to get base host
    const response = await fetch(`${baseHost}/api/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Upload failed");

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error("Error uploading file:", error);
    toast.error("Failed to upload image");
    return null;
  }
};

export interface Strategist {
  username: string;
  karma: number;
}

export const getTopStrategists = async (): Promise<Strategist[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/strategists`);
    if (!response.ok) throw new Error("Failed to fetch top strategists");
    return await response.json();
  } catch (error) {
    console.error("Error fetching top strategists:", error);
    return [];
  }
};

export interface TrendingTag {
  tag: string;
  count: number;
}

export const getTrendingTags = async (): Promise<TrendingTag[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/tags`);
    if (!response.ok) throw new Error("Failed to fetch trending tags");
    return await response.json();
  } catch (error) {
    console.error("Error fetching trending tags:", error);
    return [];
  }
};
