import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ArrowRight, BookOpen, Shield, Users } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    if (user.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/student/dashboard");
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-accent" />
            <span className="text-xl font-bold text-foreground">
              UOA Journal Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://universaloneacademy.com/international-athletics"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              About Program
            </a>
            <Button asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </div>
        </div>
      </nav>

      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
              Universal One Academy's International Athletics
            </h1>
            <p className="text-xl text-muted-foreground">
              Weekly Journal Portal for Student-Athletes
            </p>
          </div>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Reflect on your journey as a student-athlete. Track your progress in sports, academics, personal growth, and cultural adaptation in one elegant platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="https://universaloneacademy.com/international-athletics" target="_blank" rel="noopener noreferrer">
                Learn More
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-16 text-center">
              How It Works
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="space-y-4 p-6 rounded-xl bg-background border border-border hover:border-accent/50 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Weekly Reflections
                </h3>
                <p className="text-sm text-muted-foreground">
                  Submit structured journals covering sports, academics, home life, community, and personal growth.
                </p>
              </div>

              <div className="space-y-4 p-6 rounded-xl bg-background border border-border hover:border-accent/50 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Admin Review
                </h3>
                <p className="text-sm text-muted-foreground">
                  Administrators review entries and provide thoughtful feedback with internal notes.
                </p>
              </div>

              <div className="space-y-4 p-6 rounded-xl bg-background border border-border hover:border-accent/50 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Parent Updates
                </h3>
                <p className="text-sm text-muted-foreground">
                  Approved journals can be forwarded to parents to keep families informed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-accent/5 to-accent/10 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
            Ready to Begin Your Journey?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Sign in to start submitting your weekly journals and tracking your growth as a student-athlete at Universal One Academy's International Athletics program.
          </p>
          <Button size="lg" asChild>
            <a href={getLoginUrl()}>
              Sign In Now
              <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Universal One Academy's International Athletics Journal Portal
          </p>
          <p className="mt-2">
            <a
              href="https://universaloneacademy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              universaloneacademy.com
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
