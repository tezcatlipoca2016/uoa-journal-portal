type JournalRecord = { id: number; weekNumber: number; status: string; submittedAt: Date; content: unknown };
const sections = [
  ["Sports & Practice", "sportsAndPractice", ["sport", "schedule", "keyDrills", "performanceReflection", "physicalState", "mentalState", "goalsForNextWeek"]],
  ["Academics", "academics", ["classesAttended", "majorAssignments", "performanceReflection", "teacherInteractions", "goalsForNextWeek"]],
  ["Home & Dorm Life", "homeDormLife", ["livingSituation", "dailyRoutine", "personalActivities", "emotionalWellbeing", "nutritionAndSleep", "goalsForNextWeek"]],
  ["Community & Social", "communityAndSocial", ["localCommunity", "studentInteractions", "internationalStudents", "culturalAdjustment", "goalsForNextWeek"]],
  ["Overall Reflection", "overallReflection", ["biggestLearning", "gratitude", "areasForGrowth", "futureGoals", "additionalNotes"]],
] as const;

function safeText(value: unknown) {
  return (typeof value === "string" && value.trim() ? value : "Not provided")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "?")
    .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export async function generateJournalPdf(input: { journal: JournalRecord; studentName: string }): Promise<Buffer> {
  const content = input.journal.content && typeof input.journal.content === "object" ? input.journal.content as Record<string, unknown> : {};
  const lines = ["UNIVERSAL ONE ACADEMY", "International Athletics Journal", input.studentName, `Week ${input.journal.weekNumber} | ${new Date(input.journal.submittedAt).toLocaleDateString()} | ${input.journal.status}`];
  for (const [title, sectionKey, fields] of sections) {
    lines.push("", title);
    const section = content[sectionKey] && typeof content[sectionKey] === "object" ? content[sectionKey] as Record<string, unknown> : {};
    for (const field of fields) lines.push(`${field.replace(/([A-Z])/g, " $1").replace(/^./, char => char.toUpperCase())}: ${safeText(section[field])}`);
  }
  const pageLines = 44;
  const pages = Array.from({ length: Math.ceil(lines.length / pageLines) }, (_, index) => lines.slice(index * pageLines, (index + 1) * pageLines));
  const objects: string[] = [];
  const pageIds = pages.map((_, index) => 6 + index * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
  pages.forEach((page, index) => {
    const stream = page.map((line, lineIndex) => `BT /${lineIndex === 0 || lineIndex === 1 ? "F2" : "F1"} ${lineIndex === 1 ? 18 : 10} Tf 54 ${740 - lineIndex * 16} Td (${safeText(line)}) Tj ET`).join("\n");
    const contentId = 5 + index * 2;
    const pageId = 6 + index * 2;
    objects[contentId] = `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`;
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
  });
  let output = "%PDF-1.4\n%UOA\n";
  const offsets = [0];
  for (let id = 1; id < objects.length; id += 1) { offsets[id] = Buffer.byteLength(output); output += `${id} 0 obj\n${objects[id]}\nendobj\n`; }
  const xref = Buffer.byteLength(output);
  output += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) output += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  output += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(output);
}
