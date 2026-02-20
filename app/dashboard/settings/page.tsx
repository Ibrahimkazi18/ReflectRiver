"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog";
import {
    User,
    AlertTriangle,
    Trash2,
    RefreshCw,
    Loader2,
    Lock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface Profile {
    id: string;
    full_name: string | null;
    email: string;
    created_at: string;
}

export default function SettingsPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    // Password change state
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Fetch profile on mount
    useEffect(() => {
        async function fetchSettings() {
            try {
                // Fetch profile
                const profileRes = await fetch("/api/settings/profile");
                if (profileRes.ok) {
                    const profileData = await profileRes.json();
                    setProfile(profileData.profile);
                    setName(profileData.profile?.full_name || "");
                    setEmail(profileData.profile?.email || "");
                }
            } catch (error) {
                console.error("Error fetching settings:", error);
                toast.error("Failed to load settings");
            } finally {
                setIsLoading(false);
            }
        }

        fetchSettings();
    }, []);

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            const response = await fetch("/api/settings/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ full_name: name }),
            });

            if (!response.ok) throw new Error("Failed to save profile");

            const data = await response.json();
            setProfile(data.profile);
            toast.success("Profile saved successfully");
        } catch (error) {
            console.error("Error saving profile:", error);
            toast.error("Failed to save profile");
        } finally {
            setIsSaving(false);
        }
    };

    const handlePasswordChange = async () => {
        if (!newPassword || !confirmPassword) {
            toast.error("Please fill in all password fields");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        setIsChangingPassword(true);
        const supabase = createClient();

        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (error) {
                toast.error(error.message);
            } else {
                toast.success("Password updated successfully");
                setNewPassword("");
                setConfirmPassword("");
            }
        } catch (error) {
            console.error("Error updating password:", error);
            toast.error("Failed to update password");
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleResetJournal = async () => {
        setIsResetting(true);
        try {
            const response = await fetch("/api/settings/reset-journal", {
                method: "POST",
            });

            if (!response.ok) throw new Error("Failed to reset journal");

            toast.success("Journal reset successfully. All entries have been deleted.");
        } catch (error) {
            console.error("Error resetting journal:", error);
            toast.error("Failed to reset journal");
        } finally {
            setIsResetting(false);
        }
    };

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        try {
            const response = await fetch("/api/settings/delete-account", {
                method: "POST",
            });

            if (!response.ok) throw new Error("Failed to delete account");

            toast.success("Account deleted successfully");
            // Redirect to home page after deletion
            router.push("/");
        } catch (error) {
            console.error("Error deleting account:", error);
            toast.error("Failed to delete account");
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-full space-y-8">
                <div>
                    <Skeleton className="h-9 w-32 mb-2" />
                    <Skeleton className="h-5 w-64" />
                </div>
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-24" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-32" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-full space-y-6 sm:space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
                    Settings
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                    Manage your account preferences
                </p>
            </div>

            {/* Profile Settings */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-slate-900" />
                        <CardTitle>Profile</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            value={email}
                            disabled
                            className="bg-muted"
                        />
                        <p className="text-xs text-muted-foreground">
                            Email cannot be changed
                        </p>
                    </div>
                    <Button onClick={handleSaveProfile} disabled={isSaving}>
                        {isSaving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            "Save Changes"
                        )}
                    </Button>
                </CardContent>
            </Card>

            {/* Password Change */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Lock className="w-5 h-5 text-slate-900" />
                        <CardTitle>Security</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input
                            id="new-password"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input
                            id="confirm-password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                        />
                    </div>
                    <Button 
                        onClick={handlePasswordChange} 
                        disabled={isChangingPassword || !newPassword || !confirmPassword}
                    >
                        {isChangingPassword ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Updating...
                            </>
                        ) : (
                            "Update Password"
                        )}
                    </Button>
                </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-destructive/30">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-destructive" />
                        <CardTitle className="text-destructive">Danger Zone</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Reset Journal */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 py-3">
                        <div className="flex-1">
                            <p className="font-medium text-foreground">Reset Journal</p>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                                Delete all journal entries. This cannot be undone.
                            </p>
                        </div>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="text-destructive border-destructive/30 hover:bg-destructive/10 w-full sm:w-auto"
                                    disabled={isResetting}
                                    size="sm"
                                >
                                    {isResetting ? (
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                        <RefreshCw className="w-4 h-4 mr-2" />
                                    )}
                                    Reset
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Reset Your Journal?</DialogTitle>
                                    <DialogDescription>
                                        This will permanently delete all your journal entries and AI
                                        reflections. This action cannot be undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="ghost">Cancel</Button>
                                    </DialogClose>
                                    <DialogClose asChild>
                                        <Button
                                            variant="destructive"
                                            onClick={handleResetJournal}
                                        >
                                            Yes, Reset Everything
                                        </Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                    <Separator />

                    {/* Delete Account */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 py-3">
                        <div className="flex-1">
                            <p className="font-medium text-foreground">Delete Account</p>
                            <p className="text-xs sm:text-sm text-muted-foreground">
                                Permanently delete your account and all data.
                            </p>
                        </div>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="destructive" disabled={isDeleting} className="w-full sm:w-auto" size="sm">
                                    {isDeleting ? (
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    ) : (
                                        <Trash2 className="w-4 h-4 mr-2" />
                                    )}
                                    Delete Account
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Delete Your Account?</DialogTitle>
                                    <DialogDescription>
                                        This will permanently delete your account, all journal
                                        entries, and all personal data. This action cannot be
                                        undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="ghost">Cancel</Button>
                                    </DialogClose>
                                    <DialogClose asChild>
                                        <Button
                                            variant="destructive"
                                            onClick={handleDeleteAccount}
                                        >
                                            Yes, Delete My Account
                                        </Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
