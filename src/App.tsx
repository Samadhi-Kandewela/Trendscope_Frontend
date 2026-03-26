// src/App.tsx
import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LogOut, Menu, Settings as SettingsIcon } from "lucide-react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import Analytics from "./pages/Analytics";
import Community from "./pages/Community";
import Dashboard from "./pages/Dashboard";
import Explorer from "./pages/Explorer";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";
import Onboarding from "./pages/Onboarding";
import Settings from "./pages/Settings";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Trends from "./pages/Trends";

const queryClient = new QueryClient();

function AppShell() {
  const { user, logout } = useAuth();

  const fullName = user?.full_name ?? "User";
  const [firstName, ...rest] = fullName.split(" ");
  const lastName = rest.join(" ");
  const initials =
    (firstName?.[0] ?? "") + (lastName?.[0] ?? "");
  const initialsUpper = initials || "TS";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full overflow-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col h-screen overflow-y-auto">
          <header className="h-16 border-b border-border glass flex items-center px-4 sticky top-0 z-20 flex-shrink-0">
            <div className="flex items-center">
              <SidebarTrigger className="mr-4">
                <Menu className="h-5 w-5" />
              </SidebarTrigger>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                Hi {firstName || "Creator"}
              </span>
              <Popover>
                <PopoverTrigger asChild>
                  <div
                    title={fullName}
                    className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-semibold cursor-pointer shadow-sm ring-1 ring-border/20 hover:shadow-glow transition-all"
                  >
                    {initialsUpper.toUpperCase()}
                  </div>
                </PopoverTrigger>

                <PopoverContent
                  align="end"
                  className="w-56 glass rounded-lg p-3 shadow-lg border border-border"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                      {initialsUpper.toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {fullName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user?.email ?? ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Link
                      to="/settings"
                      className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent/50 transition-colors"
                    >
                      <SettingsIcon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">Profile / Settings</span>
                    </Link>

                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full text-destructive"
                      onClick={() => {
                        logout();
                      }}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto overflow-x-hidden pt-0">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/trends" element={<Trends />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/community" element={<Community />} />
              <Route path="/explorer" element={<Explorer />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              {/* Onboarding sits outside the shell (no sidebar/header) */}
              <Route path="/onboarding" element={<Onboarding />} />
              {/* Main app shell with sidebar */}
              <Route path="/*" element={<AppShell />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
