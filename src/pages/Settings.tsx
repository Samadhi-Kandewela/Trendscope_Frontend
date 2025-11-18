// src/pages/Settings.tsx
import { KeyRound, Settings as SettingsIcon, User } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:5000";

export default function Settings() {
  const { user, token, login } = useAuth();

  // Local profile state (just full name, email is read-only)
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // On mount / when user changes, keep local state in sync
  useEffect(() => {
    if (user) {
      setFullName(user.full_name ?? "");
      setEmail(user.email ?? "");
    }
  }, [user]);

  // Optional: fetch latest profile from backend on mount
  useEffect(() => {
    async function fetchProfile() {
      if (!token) return;

      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          // Not critical — just log and continue using local user
          console.warn("Failed to fetch profile:", await res.text());
          return;
        }

        const data = await res.json();
        const backendUser = data.user;

        if (backendUser) {
          setFullName(backendUser.full_name ?? "");
          setEmail(backendUser.email ?? "");

          // Update global auth user (keep same token)
          login(
          token,
          {
            id: backendUser.id,
            full_name: backendUser.full_name,
            email: backendUser.email,
            created_at: backendUser.created_at,
          }
          );

        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    }

    fetchProfile();
  }, [token, login]);

  // ─────────────────────────────
  // Profile Handlers
  // ─────────────────────────────

  const handleProfileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    if (id === "fullName") {
      setFullName(value);
    }
  };

  const handleProfileSave = async () => {
    if (!token) {
      toast.error("You are not authenticated.");
      return;
    }

    if (!fullName.trim()) {
      toast.error("Full name cannot be empty.");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ full_name: fullName.trim() }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg = body?.error || "Failed to update profile.";
        throw new Error(msg);
      }

      const data = await res.json();
      const updatedUser = data.user;

      // Update auth context so header name etc. updates
      login(
        token,
        {
        id: updatedUser.id,
        full_name: updatedUser.full_name,
        email: updatedUser.email,
        created_at: updatedUser.created_at,
        }
      );

      toast.success("Profile updated successfully.");
      setIsEditingProfile(false);
    } catch (err: any) {
      console.error("Profile update failed:", err);
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  // ─────────────────────────────
  // Password Handlers
  // ─────────────────────────────

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setPasswordForm((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handlePasswordReset = async (e: FormEvent) => {
    e.preventDefault();

    if (!token) {
      toast.error("You are not authenticated.");
      return;
    }

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }

    setChangingPassword(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg = body?.error || "Failed to change password.";
        throw new Error(msg);
      }

      await res.json(); // { message: "Password updated successfully" }
      toast.success("Password updated successfully.");

      // Clear form
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err: any) {
      console.error("Password change failed:", err);
      toast.error(err.message || "Failed to change password.");
    } finally {
      setChangingPassword(false);
    }
  };

  // ─────────────────────────────
  // Render
  // ─────────────────────────────

  return (
    <div className="min-h-screen p-8 space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
          <SettingsIcon className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your preferences</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Profile Settings Section */}
        <Card className="glass p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">
                Profile Settings
              </h3>
            </div>
            {isEditingProfile ? (
              <Button
                size="sm"
                onClick={handleProfileSave}
                disabled={savingProfile}
              >
                {savingProfile ? "Saving..." : "Save"}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsEditingProfile(true)}
              >
                Edit
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="grid items-center gap-1.5">
              <Label htmlFor="fullName" className="text-foreground">
                Full Name
              </Label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={handleProfileChange}
                disabled={!isEditingProfile}
                className={isEditingProfile ? "border-primary" : ""}
              />
            </div>

            {/* Email (Read-Only) */}
            <div className="grid items-center gap-1.5">
              <Label htmlFor="email" className="text-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                disabled
                className="text-muted-foreground bg-secondary/30 cursor-not-allowed"
              />
            </div>
          </div>
        </Card>

        {/* Reset Password Section */}
        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-4">
            <KeyRound className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              Reset Password
            </h3>
          </div>
          <form onSubmit={handlePasswordReset} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Current Password */}
            <div className="grid items-center gap-1.5">
              <Label htmlFor="currentPassword" className="text-foreground">
                Current Password
              </Label>
              <Input
                id="currentPassword"
                type="password"
                placeholder="Enter current password"
                value={passwordForm.currentPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>

            {/* New Password */}
            <div className="grid items-center gap-1.5">
              <Label htmlFor="newPassword" className="text-foreground">
                New Password
              </Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="Enter new password"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>

            {/* Confirm New Password (full width) */}
            <div className="md:col-span-2 grid items-center gap-1.5">
              <Label htmlFor="confirmPassword" className="text-foreground">
                Confirm New Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>

            <div className="md:col-span-2">
              <Button
                type="submit"
                className="w-full"
                disabled={changingPassword}
              >
                {changingPassword ? "Updating..." : "Reset Password"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
