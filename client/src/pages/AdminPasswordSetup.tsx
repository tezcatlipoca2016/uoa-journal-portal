import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import { passwordMeetsPolicy, PASSWORD_POLICY_MESSAGE } from "@shared/passwordPolicy";
import { trpc } from "@/lib/trpc";

export default function AdminPasswordSetup() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "admin") navigate("/");
  }, [user, navigate]);

  const setupMutation = trpc.auth.setupAdminPassword.useMutation({
    onSuccess: () => {
      setComplete(true);
      toast.success("Administrator password saved");
    },
    onError: (error) => toast.error(error.message || "Unable to save administrator password"),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!passwordMeetsPolicy(password)) {
      toast.error(PASSWORD_POLICY_MESSAGE);
      return;
    }
    if (!email.trim()) {
      toast.error("Enter the email you will use for direct administrator login");
      return;
    }
    setupMutation.mutate({ email: email.trim(), password });
  };

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 px-4 py-10">
      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mx-auto w-full max-w-md"
      >
        <Card className="p-8 shadow-lg">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary">
              <ShieldCheck className="h-7 w-7 text-primary-foreground" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-foreground">Set administrator password</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Confirm the email and create a direct password login for this administrator account.
            </p>
          </div>

          {complete ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8 space-y-4 text-center"
              role="status"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
                <CheckCircle2 className="h-9 w-9 text-accent" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Direct login is ready</h2>
              <p className="text-sm text-muted-foreground">Use your administrator email and this password on the standard sign-in page.</p>
              <Button className="w-full" onClick={() => navigate("/admin/dashboard")}>Return to Admin Dashboard</Button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="admin-login-email">Administrator login email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="admin-login-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="pl-10"
                    placeholder="admin@example.com"
                    autoComplete="email"
                    disabled={setupMutation.isPending}
                  />
                </div>
                <p className="text-xs text-muted-foreground">Use this email with your new password on the standard sign-in page.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-password">New administrator password</Label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="pl-10"
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    disabled={setupMutation.isPending}
                  />
                </div>
                <PasswordStrengthMeter password={password} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-admin-password">Confirm administrator password</Label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirm-admin-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className="pl-10"
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    disabled={setupMutation.isPending}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={setupMutation.isPending}>
                {setupMutation.isPending ? "Saving password..." : "Save administrator password"}
              </Button>
            </form>
          )}

          {!complete && (
            <button onClick={() => navigate("/admin/dashboard")} className="mx-auto mt-6 flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Dashboard
            </button>
          )}
        </Card>
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" /> UOA Journal Portal security
        </div>
      </motion.main>
    </div>
  );
}
