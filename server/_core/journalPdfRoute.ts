import type { RequestHandler } from "express";
import { getJournalForPrint } from "../db";
import { sdk } from "./sdk";

type AuthenticatedUser = { id: number; role: "admin" | "user" };

export const journalPdfHandler: RequestHandler = async (req, res) => {
  let user: AuthenticatedUser;
  try {
    user = await sdk.authenticateRequest(req) as AuthenticatedUser;
  } catch {
    res.status(401).json({ error: "Please sign in before exporting a journal" });
    return;
  }

  const journalId = Number.parseInt(req.params.journalId, 10);
  if (!Number.isInteger(journalId) || journalId < 1) {
    res.status(400).json({ error: "A valid journal ID is required" });
    return;
  }

  try {
    const record = await getJournalForPrint(journalId);
    if (!record) {
      res.status(404).json({ error: "Journal not found" });
      return;
    }
    if (user.role !== "admin" && record.journal.studentId !== user.id) {
      res.status(403).json({ error: "You do not have permission to export this journal" });
      return;
    }

    const { generateJournalPdf } = await import("./journalPdf");
    const pdf = await generateJournalPdf({
      journal: record.journal,
      studentName: record.studentName || "Student",
    });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="uoa-journal-week-${record.journal.weekNumber}-${record.journal.id}.pdf"`);
    res.setHeader("Content-Length", pdf.length);
    res.status(200).send(pdf);
  } catch (error) {
    console.error("[Journal PDF] Export failed", error);
    res.status(502).json({ error: "The journal PDF could not be prepared. Please try again." });
  }
};
