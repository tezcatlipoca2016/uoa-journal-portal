import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Download } from "lucide-react";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AdminJournalReview() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { id } = useParams();
  const journalId = parseInt(id || "0");

  const { data: journal } = trpc.journal.getById.useQuery({ journalId });
  const reviewMutation = trpc.admin.review.useMutation();
  const forwardMutation = trpc.admin.forwardToParent.useMutation();

  const [notes, setNotes] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);

  if (!user || user.role !== "admin") {
    navigate("/");
    return null;
  }

  const handleReview = async (decision: "approved" | "held" | "rejected") => {
    setIsReviewing(true);
    try {
      await reviewMutation.mutateAsync({
        journalId,
        decision,
        internalNotes: notes,
      });
      toast.success(`Journal ${decision}`);
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error("Failed to review journal");
    } finally {
      setIsReviewing(false);
    }
  };

  const handleForward = async () => {
    try {
      await forwardMutation.mutateAsync({ journalId });
      toast.success("Journal forwarded to parent");
      navigate("/admin/dashboard");
    } catch (error) {
      toast.error("Failed to forward journal");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin/dashboard")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Review Journal</h1>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {journal ? (
          <div className="space-y-8">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Journal Details</h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>ID: {journal.id}</p>
                <p>Week: {journal.weekNumber}</p>
                <p>Student: {journal.studentId}</p>
                <p>Status: {journal.status}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Internal Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
                rows={6}
                placeholder="Add internal notes for this review..."
              />
            </div>

            <div className="flex gap-4 flex-wrap">
              <Button
                variant="outline"
                onClick={() => window.open(`/api/journals/${journal.id}/print.pdf`, "_blank", "noopener,noreferrer")}
              >
                <Download className="mr-2 h-4 w-4" /> Export print-ready PDF
              </Button>
              <Button
                onClick={() => handleReview("approved")}
                disabled={isReviewing}
                className="bg-green-600 hover:bg-green-700"
              >
                Approve
              </Button>
              <Button
                onClick={() => handleReview("held")}
                disabled={isReviewing}
                variant="outline"
              >
                Hold
              </Button>
              <Button
                onClick={() => handleReview("rejected")}
                disabled={isReviewing}
                variant="destructive"
              >
                Reject
              </Button>
              {journal.status === "approved" && (
                <Button
                  onClick={handleForward}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Forward to Parent
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground">Loading journal...</div>
        )}
      </div>
    </div>
  );
}
