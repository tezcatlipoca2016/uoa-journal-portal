import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, ArrowLeft, Lock, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { PasswordStrengthMeter } from "@/components/PasswordStrengthMeter";
import { passwordMeetsPolicy, PASSWORD_POLICY_MESSAGE } from "@shared/passwordPolicy";

export default function ResetPassword() {
  const [, navigate] = useLocation();
  const token = new URLSearchParams(window.location.search).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(4);

  useEffect(() => {
    if (!done) return;

    const intervalId = window.setInterval(() => {
      setSecondsRemaining((seconds) => Math.max(seconds - 1, 0));
    }, 1000);
    const redirectId = window.setTimeout(() => navigate("/login"), 4000);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(redirectId);
    };
  }, [done, navigate]);

  const resetMutation = trpc.auth.resetPassword.useMutation({
    onSuccess: () => {
      setDone(true);
      toast.success("Password reset successfully!");
      setIsSubmitting(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to reset password");
      setIsSubmitting(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error("Missing reset token. Please use the link from your email.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!passwordMeetsPolicy(password)) {
      toast.error(PASSWORD_POLICY_MESSAGE);
      return;
    }
    setIsSubmitting(true);
    resetMutation.mutate({ token, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Card className="p-8 border-border shadow-lg">
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center mb-3">
              <BookOpen className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Reset Password</h1>
            <p className="text-sm text-muted-foreground mt-1">Set a new password for your account</p>
          </div>

          {done ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-4 text-center"
              role="status"
            >
              <motion.div
                initial={{ scale: 0.7, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.08 }}
                className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/10"
              >
                <CheckCircle2 className="h-9 w-9 text-accent" />
                {[0, 1, 2, 3].map((index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, scale: 0.5, x: 0, y: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0.5, 1, 0.6],
                      x: [0, index % 2 === 0 ? -28 : 28],
                      y: [0, index < 2 ? -24 : 24],
                    }}
                    transition={{ duration: 0.8, delay: 0.18 + index * 0.05 }}
                    className="absolute h-2 w-2 rounded-full bg-accent"
                  />
                ))}
              </motion.div>
              <h2 className="text-xl font-semibold text-foreground">Password reset complete</h2>
              <p className="text-sm text-muted-foreground">
                Your new password is ready. Redirecting to sign in in {secondsRemaining} second{secondsRemaining === 1 ? "" : "s"}.
              </p>
              <Button className="w-full" onClick={() => navigate("/login")}>
                Sign In Now
              </Button>
            </motion.div>
          ) : !token ? (
            <div className="space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                No reset token found. Please request a new password reset link.
              </p>
              <Button className="w-full" onClick={() => navigate("/forgot-password")}>
                Request Reset Link
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                    autoComplete="new-password"
                  />
                </div>
                <PasswordStrengthMeter password={password} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || resetMutation.isPending}
              >
                {isSubmitting || resetMutation.isPending ? "Resetting..." : "Reset Password"}
              </Button>
            </form>
          )}

          {!done && (
            <button
              onClick={() => navigate("/login")}
              className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
            >
              <ArrowLeft className="w-3 h-3" />
              Back to login
            </button>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
