import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Plus, LogOut } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { NotificationCenter } from "@/components/NotificationCenter";

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const { data: journals, isLoading } = trpc.journal.listMine.useQuery();

  if (!user || user.role !== "user") {
    navigate("/");
    return null;
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      forwarded_to_parent: "bg-blue-100 text-blue-800",
      held: "bg-red-100 text-red-800",
      rejected: "bg-gray-100 text-gray-800",
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">My Journals</h1>
          <div className="flex items-center gap-4">
            <NotificationCenter />
            <Button variant="outline" size="sm" onClick={() => navigate("/student/profile")}>
              Profile
            </Button>
            <Button size="sm" asChild>
              <a href="#" onClick={() => navigate("/student/journal/new")}>
                <Plus className="w-4 h-4 mr-2" />
                New Journal
              </a>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading journals...</div>
        ) : journals && journals.length > 0 ? (
          <div className="space-y-4">
            {journals.map((journal) => (
              <div key={journal.id} className="p-6 bg-card border border-border rounded-lg hover:border-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Week {journal.weekNumber}</h3>
                    <p className="text-sm text-muted-foreground">
                      Submitted: {new Date(journal.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(journal.status)}`}>
                    {journal.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-6">No journals submitted yet</p>
            <Button asChild>
              <a href="#" onClick={() => navigate("/student/journal/new")}>
                <Plus className="w-4 h-4 mr-2" />
                Submit Your First Journal
              </a>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
