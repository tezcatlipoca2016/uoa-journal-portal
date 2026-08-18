type JournalRecord = {
  id: number;
  weekNumber: number;
  status: string;
  submittedAt: Date;
  content: unknown;
};

const sections = [
  { title: "Sports & Practice", contentKey: "sportsAndPractice", fields: [["Sport", "sport"], ["Schedule", "schedule"], ["Key drills", "keyDrills"], ["Performance reflection", "performanceReflection"], ["Physical state", "physicalState"], ["Mental state", "mentalState"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Academics", contentKey: "academics", fields: [["Classes attended", "classesAttended"], ["Major assignments", "majorAssignments"], ["Performance reflection", "performanceReflection"], ["Teacher interactions", "teacherInteractions"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Home & Dorm Life", contentKey: "homeDormLife", fields: [["Living situation", "livingSituation"], ["Daily routine", "dailyRoutine"], ["Personal activities", "personalActivities"], ["Emotional wellbeing", "emotionalWellbeing"], ["Nutrition & sleep", "nutritionAndSleep"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Community & Social", contentKey: "communityAndSocial", fields: [["Local community", "localCommunity"], ["Student interactions", "studentInteractions"], ["International students", "internationalStudents"], ["Cultural adjustment", "culturalAdjustment"], ["Goals for next week", "goalsForNextWeek"]] },
  { title: "Overall Reflection", contentKey: "overallReflection", fields: [["Biggest learning", "biggestLearning"], ["Gratitude", "gratitude"], ["Areas for growth", "areasForGrowth"], ["Future goals", "futureGoals"], ["Additional notes", "additionalNotes"]] },
] as const;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function textValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "Not provided";
}

function pdfText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, "?").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrap(value: string, maxCharacters = 82) {
  const words = value.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxCharacters && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : ["Not provided"];
}

export async function generateJournalPdf(input: { journal: JournalRecord; studentName: string }): Promise<Buffer> {
  const pages: string[][] = [];
  let commands: string[] = [];
  let y = 740;

  const line = (text: string, size = 10, bold = false, color = "0.12 0.20 0.31") => {
    commands.push(`${color} rg\nBT /${bold ? "F2" : "F1"} ${size} Tf 54 ${y} Td (${pdfText(text)}) Tj ET`);
    y -= size + 4;
  };
  const beginPage = () => {
    if (commands.length) pages.push(commands);
    commands = [];
    y = 740;
    line("UNIVERSAL ONE ACADEMY", 9, true, "0.04 0.31 0.54");
    line("International Athletics Journal", 19, true, "0.09 0.20 0.30");
    line(input.studentName, 11, true);
    line(`Week ${input.journal.weekNumber} | Submitted ${new Date(input.journal.submittedAt).toLocaleDateString()} | ${input.journal.status.replaceAll("_", " ")}`, 9, false, "0.28 0.35 0.43");
    y -= 10;
  };
  const ensure = (height: number) => { if (y - height < 56) beginPage(); };

  beginPage();
  const content = asRecord(input.journal.content);
  for (const section of sections) {
    ensure(40);
    line(section.title, 14, true, "0.04 0.31 0.54");
    const sectionContent = asRecord(content[section.contentKey]);
    for (const [label, key] of section.fields) {
      const bodyLines = wrap(textValue(sectionContent[key]));
      ensure(20 + bodyLines.length * 15);
      line(`${label}:`, 9, true, "0.20 0.27 0.34");
      for (const bodyLine of bodyLines) line(bodyLine, 10, false, "0.12 0.20 0.31");
      y -= 3;
    }
    y -= 7;
  }
  line("Prepared by the UOA Journal Portal for print-on-demand fulfillment.", 8, false, "0.38 0.45 0.54");
  pages.push(commands);

  const pageIds = pages.map((_, index) => 6 + index * 2);
  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
  pages.forEach((page, index) => {
    const contentId = 5 + index * 2;
    const pageId = 6 + index * 2;
    const stream = page.join("\n");
    objects[contentId] = `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`;
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
  });

  let output = "%PDF-1.4\n% UOA Journal\n";
  const offsets: number[] = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = Buffer.byteLength(output);
    output += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(output);
  output += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id += 1) output += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  output += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(output, "utf8");
}
