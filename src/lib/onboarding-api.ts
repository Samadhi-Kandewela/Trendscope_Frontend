// src/lib/onboarding-api.ts

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5000";

// ── Types ────────────────────────────────────────────────────

export type GoalOption = { value: string; label: string };

export type OnboardingEnums = {
    genres: string[];
    contentStyles: string[];
    ageRanges: string[];
    goals: GoalOption[];
};

export type CreatorProfile = {
    id: number;
    userId: number;
    channelUrl: string | null;
    channelId: string | null;
    primaryGenre: string;
    contentStyle: string;
    targetAudienceAge: string;
    targetRegion: string;
    creatorGoal: string;
    channelName: string | null;
    subscriberCount: number | null;
    totalViews: number | null;
    videoCount: number | null;
    channelDescription: string | null;
    channelThumbnail: string | null;
    channelDataFetchedAt: string | null;
    onboardingCompleted: boolean;
    createdAt: string;
};

export type ProfilePayload = {
    channelUrl?: string;
    primaryGenre: string;
    contentStyle: string;
    targetAudienceAge: string;
    targetRegion?: string;
    creatorGoal: string;
};

export type ChannelData = {
    channelId: string;
    channelName: string;
    description: string;
    thumbnail: string;
    subscriberCount: number;
    totalViews: number;
    videoCount: number;
};

// ── API Functions ────────────────────────────────────────────

/** Fetch dropdown values for the onboarding form (no auth). */
export async function getOnboardingEnums(): Promise<OnboardingEnums> {
    const res = await fetch(`${API_BASE_URL}/api/onboarding/enums`);
    if (!res.ok) throw new Error("Failed to load onboarding options.");
    return res.json();
}

/** Get the current user's onboarding profile. */
export async function getOnboardingProfile(token: string): Promise<{
    profile: CreatorProfile | null;
    onboardingCompleted: boolean;
}> {
    const res = await fetch(`${API_BASE_URL}/api/onboarding/profile`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to load onboarding profile.");
    return res.json();
}

/** Save or update the creator profile. */
export async function saveOnboardingProfile(
    token: string,
    data: ProfilePayload,
): Promise<{ profile: CreatorProfile }> {
    const res = await fetch(`${API_BASE_URL}/api/onboarding/profile`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || "Failed to save profile.");
    }
    return res.json();
}

/** Fetch YouTube channel stats and attach to the profile. */
export async function fetchChannelData(
    token: string,
    channelUrl: string,
): Promise<{ channel: ChannelData; profile: CreatorProfile }> {
    const res = await fetch(`${API_BASE_URL}/api/onboarding/fetch-channel`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ channelUrl }),
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || "Failed to fetch channel data.");
    }
    return res.json();
}

// ── Title Optimizer ──────────────────────────────────────────

export type TitleSuggestion = {
    optimizedTitle: string;
    whyBetter: string;
    trendingKeywordsUsed: string[];
};

/** Optimize a draft video title using trending cluster keywords. */
export async function optimizeTitle(
    token: string,
    draftTitle: string,
    region?: string,
    genre?: string,
): Promise<{ suggestions: TitleSuggestion[] }> {
    const body: Record<string, string> = { draftTitle, region: region || "US" };
    if (genre) body.genre = genre;

    const res = await fetch(`${API_BASE_URL}/api/analytics/title-optimizer`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || "Failed to optimize title.");
    }
    return res.json();
}
