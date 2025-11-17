import { Button } from "@/components/ui/button"; // Import Button for actions
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input"; // Import Input for text fields
import { Label } from "@/components/ui/label";
import { KeyRound, Settings as SettingsIcon, User } from "lucide-react";
import { useState } from 'react'; // Import useState for managing form data

// Assume a basic user object for demonstration purposes
const mockUser = {
  firstName: "Jane",
  lastName: "Doe",
  email: "jane.doe@example.com",
};

export default function Settings() {
  const [profile, setProfile] = useState(mockUser);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Handlers for Profile Settings
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.id]: e.target.value });
  };

  const handleProfileSave = () => {
    // **TODO:** Add actual logic to update the user profile in your backend
    console.log("Saving profile:", profile);
    setIsEditingProfile(false);
  };

  // Handlers for Reset Password
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordForm({ ...passwordForm, [e.target.id]: e.target.value });
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match.");
      return;
    }

    // **TODO:** Add actual logic to reset the password in your backend
    console.log("Resetting password with data:", { currentPassword, newPassword });
    // Clear the form after submission attempt
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };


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
              <h3 className="text-lg font-semibold text-foreground">Profile Settings</h3>
            </div>
            {isEditingProfile ? (
              <Button size="sm" onClick={handleProfileSave}>Save</Button>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setIsEditingProfile(true)}>Edit</Button>
            )}
          </div>
          <div className="space-y-4">
            {/* First Name */}
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="firstName" className="text-foreground">First Name</Label>
              <Input
                id="firstName"
                type="text"
                value={profile.firstName}
                onChange={handleProfileChange}
                disabled={!isEditingProfile}
                className={isEditingProfile ? "border-primary" : ""}
              />
            </div>
            {/* Last Name */}
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="lastName" className="text-foreground">Last Name</Label>
              <Input
                id="lastName"
                type="text"
                value={profile.lastName}
                onChange={handleProfileChange}
                disabled={!isEditingProfile}
                className={isEditingProfile ? "border-primary" : ""}
              />
            </div>
            {/* Email (Read-Only) */}
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                disabled // Email is always read-only
                className="text-muted-foreground bg-secondary/30 cursor-not-allowed"
              />
            </div>
          </div>
        </Card>

        

        {/* Reset Password Section */}
        <Card className="glass p-6">
          <div className="flex items-center gap-3 mb-4">
            <KeyRound className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Reset Password</h3>
          </div>
          <form onSubmit={handlePasswordReset} className="space-y-4">
            {/* Current Password */}
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="currentPassword" className="text-foreground">Current Password</Label>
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
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="newPassword" className="text-foreground">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="Enter new password"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            {/* Confirm New Password */}
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="confirmPassword" className="text-foreground">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            <Button type="submit" className="w-full">Reset Password</Button>
          </form>
        </Card>

      </div>
    </div>
  );
}