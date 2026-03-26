// src/components/ProtectedRoute.tsx
import { useAuth } from "@/hooks/useAuth";
import { getOnboardingProfile } from "@/lib/onboarding-api";
import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function readOnboardingFlag(): boolean {
  return localStorage.getItem("ts_onboarding_complete") === "true";
}

export function ProtectedRoute() {
  const { isAuthenticated, token } = useAuth();
  const location = useLocation();

  // Onboarding status: null = unknown (checking), true/false = resolved
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(() => {
    if (readOnboardingFlag()) return true;
    return null;
  });

  // Re-check localStorage on every path change so that when Onboarding.tsx
  // sets the flag and navigates, we pick it up immediately.
  useEffect(() => {
    if (readOnboardingFlag() && onboardingDone !== true) {
      setOnboardingDone(true);
    }
  }, [location.pathname]);

  // Fetch from API if we still don't know
  useEffect(() => {
    if (onboardingDone !== null || !isAuthenticated || !token) return;

    let cancelled = false;

    getOnboardingProfile(token)
      .then((data) => {
        if (cancelled) return;
        const done = data.onboardingCompleted;
        setOnboardingDone(done);
        if (done) localStorage.setItem("ts_onboarding_complete", "true");
      })
      .catch(() => {
        if (!cancelled) setOnboardingDone(true); // fail open
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token, onboardingDone]);

  // Not authenticated → sign in
  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  // Still checking onboarding status
  if (onboardingDone === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  // Onboarding not completed → redirect to onboarding (unless already there)
  if (!onboardingDone && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  // Onboarding completed but user is on /onboarding → redirect to dashboard
  if (onboardingDone && location.pathname === "/onboarding") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
