import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { useEffect } from "react";
import {
  LogOut,
  BookOpen,
  CheckCircle2,
  Clock,
  Users,
  FileText,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { motion } from "framer-motion";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  approved: "#10b981",
  forwarded_to_parent: "#3b82f6",
  held: "#ef4444",
  rejected: "#9ca3af",
};

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  forwarded_to_parent: "bg-blue-100 text-blue-800",
  held: "bg-red-100 text-red-800",
  rejected: "bg-gray-100 text-gray-800",
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const { data: journals, isLoading } = trpc.admin.listAll.useQuery();

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/");
    }
  }, [user, navigate]);

  if (!user || user.role !== "admin") {
    return null;
  }

  const journalList = journals ?? [];
  const totalJournals = journalList.length;
  const pendingCount = journalList.filter((j) => j.status === "pending").length;
  const approvedCount = journalList.filter((j) => j.status === "approved").length;
  const uniqueStudents = new Set(journalList.map((j) => j.studentId)).size;

  // Status breakdown for pie chart
  const statusCounts: Record<string, number> = {};
  journalList.forEach((j) => {
    statusCounts[j.status] = (statusCounts[j.status] || 0) + 1;
  });
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({
    name: name.replace(/_/g, " "),
    value,
    color: STATUS_COLORS[name] || "#999",
  }));

  // Per-student journal counts for bar chart
  const studentCounts: Record<string, { studentId: number; studentName: string; count: number }> = {};
  journalList.forEach((j) => {
    const key = String(j.studentId);
    if (!studentCounts[key]) {
      studentCounts[key] = {
        studentId: j.studentId,
        studentName: (j as any).studentName || `Student ${j.studentId}`,
        count: 0,
      };
    }
    studentCounts[key].count++;
  });
  const barData = Object.values(studentCounts).slice(0, 10);

  const stats = [
    { icon: FileText, label: "Total Journals", value: totalJournals, color: "text-primary" },
    { icon: Clock, label: "Pending Review", value: pendingCount, color: "text-yellow-500" },
    { icon: CheckCircle2, label: "Approved", value: approvedCount, color: "text-accent" },
    { icon: Users, label: "Active Students", value: uniqueStudents, color: "text-blue-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-xs text-muted-foreground">Journal Review & Management</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate("/admin/setup-password")}>
              <ShieldCheck className="w-4 h-4" />
              Security
            </Button>
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.06 }}
            >
              <Card className="p-5 border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Status Pie Chart */}
          {pieData.length > 0 && (
            <Card className="p-6 border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Status Breakdown</h3>
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                        background: "var(--card)",
                        fontSize: "13px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 mt-4">
                {pieData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-muted-foreground capitalize">{d.name}</span>
                    <span className="font-medium text-foreground">({d.value})</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Per-Student Bar Chart */}
          {barData.length > 0 && (
            <Card className="p-6 border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Journals per Student</h3>
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="studentName"
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                        background: "var(--card)",
                        fontSize: "13px",
                      }}
                    />
                    <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>

        {/* Journal List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">All Journals</h3>
            {pendingCount > 0 && (
              <span className="text-sm text-muted-foreground">
                {pendingCount} pending review
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="text-center text-muted-foreground py-12">Loading journals...</div>
          ) : journalList.length > 0 ? (
            <div className="space-y-3">
              {journalList.map((journal, i) => (
                <motion.div
                  key={journal.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut", delay: Math.min(i * 0.03, 0.3) }}
                >
                  <Card
                    className="p-5 border-border hover:border-primary/30 hover:shadow-sm transition-all duration-200 cursor-pointer"
                    onClick={() => navigate(`/admin/journal/${journal.id}`)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-base font-semibold text-foreground">
                            Journal #{journal.id}
                          </h4>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            Week {journal.weekNumber} •{" "}
                            <span className="font-medium text-foreground">
                              {(journal as any).studentName || "Unknown Student"}
                            </span>{" "}
                            (ID: {journal.studentId})
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                            STATUS_BADGE[journal.status] || STATUS_BADGE.pending
                          }`}
                        >
                          {journal.status.replace(/_/g, " ")}
                        </span>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="p-12 border-border text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No journals to review</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
