import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowRight,
  BookOpen,
  Shield,
  Users,
  Trophy,
  GraduationCap,
  Home as HomeIcon,
  Globe,
  Sparkles,
  CheckCircle2,
  Clock,
  TrendingUp,
  PenLine,
} from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
} from "recharts";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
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

  const reflectionData = [
    { name: "Sports", value: 100, fill: "oklch(0.35 0.12 250)" },
    { name: "Academics", value: 100, fill: "oklch(0.55 0.15 160)" },
    { name: "Home Life", value: 100, fill: "oklch(0.45 0.10 250)" },
    { name: "Community", value: 100, fill: "oklch(0.65 0.12 250)" },
    { name: "Reflection", value: 100, fill: "oklch(0.55 0.15 160)" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* ===================== NAV ===================== */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">
              UOA Journal Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/family-copy"
              className="hidden text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline"
            >
              Family Print
            </a>
            <a
              href="https://universaloneacademy.com/international-athletics"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
            >
              About Program
            </a>
            <Button asChild>
              <a href="/login">Sign In</a>
            </Button>
          </div>
        </div>
      </nav>

      {/* ===================== HERO ===================== */}
      <section className="relative overflow-hidden">
        {/* Decorative gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/8 rounded-full blur-3xl -translate-y-1/3 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/8 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />

        <div className="container mx-auto px-4 py-20 md:py-28 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span className="text-sm font-medium text-accent">Student-Athlete Journal Platform</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
              className="text-4xl md:text-6xl font-bold text-foreground leading-[1.1] tracking-tight"
            >
              Universal One Academy's
              <br />
              <span className="text-primary">International Athletics</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              Reflect on your journey as a student-athlete. Track your progress in sports,
              academics, personal growth, and cultural adaptation — all in one elegant platform.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
            >
              <Button size="lg" asChild className="gap-2">
                <a href="/register">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a
                  href="https://universaloneacademy.com/international-athletics"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Learn More
                </a>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================== STATS STRIP ===================== */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: PenLine, label: "Weekly Reflections", value: "5", sub: "sections per entry", color: "text-primary" },
              { icon: CheckCircle2, label: "Review Status", value: "Tracked", sub: "pending to approved", color: "text-accent" },
              { icon: Clock, label: "Auto-Save", value: "5s", sub: "drafts never lost", color: "text-primary" },
              { icon: Users, label: "Parent Updates", value: "Auto", sub: "forwarding built in", color: "text-accent" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.06 }}
                className="flex flex-col items-center text-center gap-2"
              >
                <stat.icon className={`w-7 h-7 ${stat.color}`} />
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm font-medium text-foreground">{stat.label}</div>
                <div className="text-xs text-muted-foreground">{stat.sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== JOURNAL SECTIONS PREVIEW ===================== */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              Five Areas of Reflection
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Each weekly journal covers five key dimensions of student-athlete life, ensuring
              holistic growth both on and off the field.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Trophy,
                title: "Sports & Practice",
                desc: "Track your training sessions, performance, physical condition, mental state, and weekly goals.",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: GraduationCap,
                title: "Academics",
                desc: "Reflect on classes attended, major assignments, academic performance, and teacher interactions.",
                color: "bg-accent/10 text-accent",
              },
              {
                icon: HomeIcon,
                title: "Home & Dorm Life",
                desc: "Share your living situation, daily routines, personal activities, emotional wellbeing, and sleep habits.",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Globe,
                title: "Community & Social",
                desc: "Describe interactions with the local community, fellow students, international peers, and cultural adjustment.",
                color: "bg-accent/10 text-accent",
              },
              {
                icon: TrendingUp,
                title: "Overall Reflection",
                desc: "Capture your biggest learning, moments of gratitude, areas for growth, and future aspirations.",
                color: "bg-primary/10 text-primary",
              },
              {
                icon: Sparkles,
                title: "Voice & Text",
                desc: "Write or speak your reflections — the platform supports both text entries and voice transcription.",
                color: "bg-accent/10 text-accent",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: "easeOut", delay: i * 0.07 }}
              >
                <Card
                  className="p-6 border-border hover:border-primary/30 hover:shadow-md transition-all duration-200 group h-full"
                >
                  <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section className="py-20 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A simple three-step workflow keeps students, administrators, and parents connected.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-border" />

            {[
              {
                step: "01",
                icon: PenLine,
                title: "Students Submit",
                desc: "Each week, student-athletes complete a structured journal covering sports, academics, home life, community, and personal growth.",
              },
              {
                step: "02",
                icon: Shield,
                title: "Admins Review",
                desc: "Administrators review every entry, provide feedback with internal notes, and approve, hold, or request revisions.",
              },
              {
                step: "03",
                icon: Users,
                title: "Parents Stay Informed",
                desc: "Approved journals are forwarded to parents, keeping families connected to their student-athlete's journey.",
              },
            ].map((item, i) => (
              <div key={i} className="relative">
                <div className="flex flex-col items-center text-center gap-4 p-6 rounded-xl bg-background border border-border hover:border-accent/40 transition-colors">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-sm">
                      <item.icon className="w-7 h-7 text-primary-foreground" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FEATURE HIGHLIGHTS ===================== */}
      <section className="py-20 bg-gradient-to-r from-primary/5 via-background to-accent/5 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                Never Lose Your Progress
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                The journal form auto-saves your work every 5 seconds. If you close your browser,
                navigate away, or lose connection, your draft is restored automatically when you return.
              </p>
              <div className="space-y-3">
                {[
                  "Automatic draft saving every 5 seconds",
                  "Restore previous sessions on page load",
                  "Drafts keyed per student and per week",
                  "Clean slate after successful submission",
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Radial chart showing the 5 reflection areas */}
              <div className="pt-4">
                <div className="text-sm font-medium text-foreground mb-2">5 Reflection Areas Covered Weekly</div>
                <div className="flex items-center gap-4">
                  <div className="w-32 h-32 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadialBarChart
                        cx="50%"
                        cy="50%"
                        innerRadius="35%"
                        outerRadius="100%"
                        barSize={8}
                        data={reflectionData}
                        startAngle={90}
                        endAngle={-270}
                      >
                        <RadialBar background dataKey="value" cornerRadius={6} />
                      </RadialBarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {reflectionData.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.fill }} />
                        <span className="text-foreground">{d.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Visual mockup card */}
            <Card className="p-6 border-border shadow-lg">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                <div>
                  <div className="text-sm font-semibold text-foreground">New Journal Entry</div>
                  <div className="text-xs text-muted-foreground">Week 29</div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-accent">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Draft saved 10:42 AM
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Sports & Practice", lines: 2 },
                  { label: "Academics", lines: 1 },
                  { label: "Home/Dorm Life", lines: 2 },
                ].map((section, i) => (
                  <div key={i} className="rounded-lg border border-border p-3">
                    <div className="text-xs font-medium text-foreground mb-2">{section.label}</div>
                    <div className="space-y-1.5">
                      {Array.from({ length: section.lines }).map((_, j) => (
                        <div
                          key={j}
                          className="h-3 rounded-full bg-muted"
                          style={{ width: `${75 - j * 15}%` }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <div className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
                  <ArrowRight className="w-4 h-4" />
                  Submit Journal
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ===================== CTA ===================== */}
      <section className="py-20 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 text-center relative">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Begin Your Journey?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Sign in to start submitting your weekly journals and tracking your growth as a
            student-athlete at Universal One Academy.
          </p>
          <Button size="lg" variant="secondary" asChild className="gap-2">
            <a href="/login">
              Sign In Now
              <ArrowRight className="w-4 h-4" />
            </a>
          </Button>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Universal One Academy's International Athletics Journal Portal</p>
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
