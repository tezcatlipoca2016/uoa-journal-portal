type JournalRecord = {
  id: number;
  weekNumber: number;
  status: string;
  submittedAt: Date;
  content: unknown;
};

const sections = [
  { title: "Sports & Practice", fields: [["Sport", "sport"], ["Schedule", "schedule"], ["Key drills", "keyDrills"], ["Performance reflection", "performanceReflection"], ["Physical state", "physicalState"], ["Mental state", "mentalState"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Academics", fields: [["Classes attended", "classesAttended"], ["Major assignments", "majorAssignments"], ["Performance reflection", "performanceReflection"], ["Teacher interactions", "teacherInteractions"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Home & Dorm Life", fields: [["Living situation", "livingSituation"], ["Daily routine", "dailyRoutine"], ["Personal activities", "personalActivities"], ["Emotional wellbeing", "emotionalWellbeing"], ["Nutrition & sleep", "nutritionAndSleep"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Community & Social", fields: [["Local community", "localCommunity"], ["Student interactions", "studentInteractions"], ["International students", "internationalStudents"], ["Cultural adjustment", "culturalAdjustment"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Overall Reflection", fields: [["Biggest learning", "biggestLearning"], ["Gratitude", "gratitude"], ["Areas for growth", "areasForGrowth"], ["Future goals", "futureGoals"], ["Additional notes", "additionalNotes"]] },
] as const;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function textValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "Not provided";
}

function ensureSpace(doc: PDFKit.PDFDocument, amount: number) {
  if (doc.y + amount > doc.page.height - doc.page.margins.bottom - 24) doc.addPage();
}

export async function generateJournalPdf(input: { journal: JournalRecord; studentName: string }) {
  const { default: PDFDocument } = await import("pdfkit");
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "LETTER", margin: 54, info: { Title: `UOA Journal Week ${input.journal.weekNumber}` } });
    const chunks: Buffer[] = [];
    doc.on("data", chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fillColor("#0a4f8a").fontSize(10).text("UNIVERSAL ONE ACADEMY", { align: "center" });
    doc.fillColor("#17324d").fontSize(22).font("Helvetica-Bold").text("International Athletics Journal", { align: "center" });
    doc.moveDown(0.8).strokeColor("#cbd5e1").moveTo(54, doc.y).lineTo(558, doc.y).stroke().moveDown(0.8);
    doc.font("Helvetica-Bold").fontSize(12).fillColor("#17324d").text(input.studentName);
    doc.font("Helvetica").fontSize(10).fillColor("#475569").text(`Week ${input.journal.weekNumber}  •  Submitted ${new Date(input.journal.submittedAt).toLocaleDateString()}  •  Status: ${input.journal.status.replaceAll("_", " ")}`);
    doc.moveDown(1.2);

    const content = asRecord(input.journal.content);
    for (const section of sections) {
      ensureSpace(doc, 42);
      doc.font("Helvetica-Bold").fontSize(15).fillColor("#0a4f8a").text(section.title);
      doc.moveDown(0.35);
      const sectionContent = asRecord(content[section.title === "Sports & Practice" ? "sportsAndPractice" : section.title === "Home & Dorm Life" ? "homeDormLife" : section.title === "Community & Social" ? "communityAndSocial" : section.title === "Overall Reflection" ? "overallReflection" : "academics"]);
      for (const [label, key] of section.fields) {
        const body = textValue(sectionContent[key]);
        ensureSpace(doc, Math.min(92, doc.heightOfString(body, { width: 480 }) + 28));
        doc.font("Helvetica-Bold").fontSize(9).fillColor("#334155").text(`${label}:`);
        doc.font("Helvetica").fontSize(10).fillColor("#1e293b").text(body, { width: 480 });
        doc.moveDown(0.45);
      }
      doc.moveDown(0.45);
    }

    doc.fontSize(8).fillColor("#64748b").text("Prepared by the UOA Journal Portal for print-on-demand fulfillment.", { align: "center" });
    doc.end();
  });
}
