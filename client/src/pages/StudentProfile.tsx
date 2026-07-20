import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function StudentProfile() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [parentEmail, setParentEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: profile } = trpc.user.getProfile.useQuery();
  const updateMutation = trpc.user.updateProfile.useMutation();

  useEffect(() => {
    if (profile?.parentEmail) {
      setParentEmail(profile.parentEmail);
    }
  }, [profile]);

  if (!user || user.role !== "user") {
    navigate("/");
    return null;
  }

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateMutation.mutateAsync({ parentEmail });
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/student/dashboard")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="bg-card border border-border rounded-lg p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Name</label>
            <input
              type="text"
              value={user.name || ""}
              disabled
              className="w-full px-4 py-2 border border-border rounded-lg bg-muted text-foreground"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email</label>
            <input
              type="email"
              value={user.email || ""}
              disabled
              className="w-full px-4 py-2 border border-border rounded-lg bg-muted text-foreground"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Parent/Guardian Email</label>
            <input
              type="email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="Enter parent or guardian email address"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <p className="text-xs text-muted-foreground mt-2">
              This email will receive approved journal entries if forwarded by administrators.
            </p>
          </div>

          <div className="flex gap-4">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
            <Button variant="outline" onClick={() => navigate("/student/dashboard")}>
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
