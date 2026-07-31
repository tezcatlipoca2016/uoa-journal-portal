import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function ForgotPassword() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const requestReset = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: (data) => {
      setSent(true);
      if (data.resetToken) {
        setResetToken(data.resetToken);
      }
      setIsSubmitting(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send reset email");
      setIsSubmitting(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email");
      return;
    }
    setIsSubmitting(true);
    requestReset.mutate({ email });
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
            <h1 className="text-2xl font-bold text-foreground">Forgot Password</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Enter your email to reset your password
            </p>
          </div>

          {sent ? (
            <div className="space-y-4 text-center">
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-accent" />
              </div>
              <p className="text-sm text-muted-foreground">
                If an account exists for <span className="font-medium text-foreground">{email}</span>,
                a password reset link has been generated.
              </p>
              {resetToken ? (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Click below to set your new password.
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => navigate(`/reset-password?token=${resetToken}`)}
                  >
                    Reset My Password
                  </Button>
                </div>
              ) : null}
              <button
                onClick={() => navigate("/login")}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
              >
                <ArrowLeft className="w-3 h-3" />
                Back to login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    disabled={isSubmitting}
                    autoComplete="email"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || requestReset.isPending}
              >
                {isSubmitting || requestReset.isPending ? "Sending..." : "Send Reset Link"}
              </Button>
            </form>
          )}

          {!sent && (
            <>
              <div className="mt-6 text-center text-sm text-muted-foreground">
                Remember your password?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="font-medium text-primary hover:underline"
                >
                  Sign in
                </button>
              </div>
              <button
                onClick={() => navigate("/")}
                className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mx-auto"
              >
                <ArrowLeft className="w-3 h-3" />
                Back to home
              </button>
            </>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
