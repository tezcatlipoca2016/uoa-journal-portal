import type { RequestHandler } from "express";
import { getJournalForPrint } from "../db";
import { sdk } from "./sdk";
import { generateJournalPdf } from "./journalPdf";

export const journalPdfHandler: RequestHandler = async (req, res) => {
  try {
    const user = await sdk.authenticateRequest(req) as { id: number; role: "admin" | "user" };
    const journalId = Number.parseInt(req.params.journalId, 10);
    if (!Number.isInteger(journalId)) return res.status(400).json({ error: "A valid journal ID is required" });
    const record = await getJournalForPrint(journalId);
    if (!record) return res.status(404).json({ error: "Journal not found" });
    if (user.role !== "admin" && record.journal.studentId !== user.id) return res.status(403).json({ error: "Not authorized to export this journal" });
    const pdf = await generateJournalPdf({ journal: record.journal, studentName: record.studentName || "Student" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="uoa-journal-week-${record.journal.weekNumber}.pdf"`);
    return res.send(pdf);
  } catch (error) {
    console.error("[Journal PDF]", error);
    return res.status(500).json({ error: "Could not prepare the journal PDF" });
  }
};
