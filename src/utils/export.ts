import type { GradingResult, SyllabusData, RubricCriterion, SyllabusWeek } from '../types';
import { jsPDF } from 'jspdf';

// ── PDF Helper Utilities ─────────────────────────────────────────────

const PAGE_W = 595;  // A4 width in points
const PAGE_H = 842;  // A4 height in points
const MARGIN = 48;
const CONTENT_W = PAGE_W - MARGIN * 2;

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function makeDoc() {
  return new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
}

interface DocState {
  doc: ReturnType<typeof makeDoc>;
  y: number;
}

function checkPageBreak(state: DocState, neededHeight = 20) {
  if (state.y + neededHeight > PAGE_H - MARGIN) {
    state.doc.addPage();
    state.y = MARGIN;
  }
}

function addHeading(state: DocState, text: string, level: 1 | 2 | 3 = 1) {
  const sizes: Record<number, number> = { 1: 20, 2: 14, 3: 12 };
  const gaps: Record<number, number> = { 1: 10, 2: 8, 3: 6 };
  const size = sizes[level];
  const gap = gaps[level];

  checkPageBreak(state, size + gap + 6);
  state.doc.setFont('helvetica', 'bold');
  state.doc.setFontSize(size);
  state.doc.setTextColor(30, 41, 59);   // foreground
  state.doc.text(text, MARGIN, state.y);
  state.y += size + gap;

  if (level === 1) {
    // Underline for h1
    state.doc.setDrawColor(5, 150, 105);  // emerald-600
    state.doc.setLineWidth(1.5);
    state.doc.line(MARGIN, state.y, PAGE_W - MARGIN, state.y);
    state.y += 10;
  }
}

function addText(state: DocState, text: string, opts?: { color?: [number, number, number]; size?: number; bold?: boolean }) {
  const fontSize = opts?.size ?? 10;
  const color = opts?.color ?? [71, 85, 105]; // secondary
  state.doc.setFont('helvetica', opts?.bold ? 'bold' : 'normal');
  state.doc.setFontSize(fontSize);
  state.doc.setTextColor(...color);

  const lines = state.doc.splitTextToSize(text, CONTENT_W) as string[];
  const lineHeight = fontSize * 1.5;
  checkPageBreak(state, lines.length * lineHeight);
  state.doc.text(lines, MARGIN, state.y);
  state.y += lines.length * lineHeight + 4;
}

function addDivider(state: DocState) {
  checkPageBreak(state, 16);
  state.doc.setDrawColor(226, 232, 240); // border
  state.doc.setLineWidth(0.5);
  state.doc.line(MARGIN, state.y + 4, PAGE_W - MARGIN, state.y + 4);
  state.y += 16;
}

function addBullet(state: DocState, text: string, color?: [number, number, number]) {
  const fontSize = 10;
  const lineHeight = fontSize * 1.5;
  const bulletX = MARGIN + 10;
  const textX = MARGIN + 22;
  const availW = CONTENT_W - 22;

  state.doc.setFont('helvetica', 'normal');
  state.doc.setFontSize(fontSize);
  state.doc.setTextColor(...(color ?? [71, 85, 105]));

  const lines = state.doc.splitTextToSize(text, availW) as string[];
  checkPageBreak(state, lines.length * lineHeight + 2);

  state.doc.text('•', bulletX, state.y);
  state.doc.text(lines, textX, state.y);
  state.y += lines.length * lineHeight + 2;
}

function addColoredBox(state: DocState, title: string, items: string[], bg: [number, number, number], border: [number, number, number], textColor: [number, number, number]) {
  const fontSize = 10;
  const lineHeight = fontSize * 1.5;
  const padding = 12;
  const titleHeight = 14 + 6;

  // Pre-calculate total height
  let totalLines = 0;
  for (const item of items) {
    const lines = state.doc.splitTextToSize(item, CONTENT_W - 22 - padding * 2) as string[];
    totalLines += lines.length;
  }
  const boxHeight = padding + titleHeight + totalLines * lineHeight + items.length * 2 + padding;

  checkPageBreak(state, boxHeight + 8);

  // Draw filled box
  state.doc.setFillColor(...bg);
  state.doc.setDrawColor(...border);
  state.doc.setLineWidth(0.75);
  state.doc.roundedRect(MARGIN, state.y, CONTENT_W, boxHeight, 6, 6, 'FD');

  // Title
  state.y += padding;
  state.doc.setFont('helvetica', 'bold');
  state.doc.setFontSize(11);
  state.doc.setTextColor(...textColor);
  state.doc.text(title, MARGIN + padding, state.y);
  state.y += titleHeight;

  // Items
  state.doc.setFont('helvetica', 'normal');
  state.doc.setFontSize(fontSize);
  for (const item of items) {
    const lines = state.doc.splitTextToSize(item, CONTENT_W - 22 - padding * 2) as string[];
    state.doc.text('•', MARGIN + padding + 4, state.y);
    state.doc.text(lines, MARGIN + padding + 16, state.y);
    state.y += lines.length * lineHeight + 2;
  }

  state.y += padding + 8;
}

function addTable(state: DocState, headers: string[], rows: string[][], colWidths: number[]) {
  const fontSize = 9.5;
  const rowH = 20;
  const headerH = 22;

  checkPageBreak(state, headerH + rows.length * rowH + 8);

  const startY = state.y;
  let x = MARGIN;

  // Header row
  state.doc.setFillColor(5, 150, 105);  // emerald header bg
  state.doc.setDrawColor(3, 105, 74);
  state.doc.setTextColor(255, 255, 255);
  state.doc.setFont('helvetica', 'bold');
  state.doc.setFontSize(fontSize);

  headers.forEach((h, i) => {
    state.doc.setFillColor(5, 150, 105);
    state.doc.rect(x, startY, colWidths[i], headerH, 'FD');
    state.doc.text(h, x + 6, startY + 14);
    x += colWidths[i];
  });
  state.y = startY + headerH;

  // Data rows
  rows.forEach((row, rIdx) => {
    checkPageBreak(state, rowH + 4);
    x = MARGIN;
    const bgColor: [number, number, number] = rIdx % 2 === 0 ? [248, 250, 252] : [255, 255, 255];
    state.doc.setFillColor(...bgColor);
    state.doc.setDrawColor(226, 232, 240);
    state.doc.setTextColor(30, 41, 59);
    state.doc.setFont('helvetica', 'normal');
    state.doc.setFontSize(fontSize);

    row.forEach((cell, cIdx) => {
      state.doc.setFillColor(...bgColor);
      state.doc.rect(x, state.y, colWidths[cIdx], rowH, 'FD');
      state.doc.text(String(cell), x + 6, state.y + 13);
      x += colWidths[cIdx];
    });
    state.y += rowH;
  });

  state.y += 12;
}

function addFooter(state: DocState) {
  const date = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' });
  state.doc.setFont('helvetica', 'italic');
  state.doc.setFontSize(8);
  state.doc.setTextColor(148, 163, 184);
  state.doc.text(
    `Generated by Gradelytics AI • ${date}`,
    MARGIN,
    PAGE_H - 24
  );
  state.doc.text(
    `Page 1`,
    PAGE_W - MARGIN - 30,
    PAGE_H - 24
  );
}

// ── Grading Result PDF ────────────────────────────────────────────────

export function exportGradingResultPDF(result: GradingResult, essayTitle = 'Untitled Essay') {
  const doc = makeDoc();
  const state: DocState = { doc, y: MARGIN };

  const totalPct = result.maxTotalScore > 0
    ? Math.round((result.totalScore / result.maxTotalScore) * 100)
    : 0;

  // Header
  addHeading(state, `Grading Report`, 1);
  addText(state, essayTitle, { bold: true, size: 12, color: [30, 41, 59] });
  state.y += 4;

  // Score summary box
  const gradeColor: [number, number, number] = totalPct >= 80 ? [5, 150, 105] : totalPct >= 60 ? [217, 119, 6] : [239, 68, 68];
  state.doc.setFillColor(240, 253, 244);
  state.doc.setDrawColor(187, 247, 208);
  state.doc.setLineWidth(0.75);
  state.doc.roundedRect(MARGIN, state.y, CONTENT_W, 56, 6, 6, 'FD');

  state.doc.setFont('helvetica', 'bold');
  state.doc.setFontSize(28);
  state.doc.setTextColor(...gradeColor);
  state.doc.text(result.grade, MARGIN + 20, state.y + 38);

  state.doc.setFont('helvetica', 'normal');
  state.doc.setFontSize(11);
  state.doc.setTextColor(30, 41, 59);
  state.doc.text(`Final Score:  ${result.totalScore} / ${result.maxTotalScore}  (${totalPct}%)`, MARGIN + 70, state.y + 26);

  const date = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' });
  state.doc.setFontSize(9);
  state.doc.setTextColor(100, 116, 139);
  state.doc.text(`Date: ${date}`, MARGIN + 70, state.y + 44);

  state.y += 68;

  // Rubric table
  addHeading(state, 'Rubric Breakdown', 2);
  const colWidths = [250, 70, 70, 85];
  const headers = ['Criterion', 'Score', 'Max', 'Percentage'];
  const rows = result.criteria.map(c => [
    c.name,
    String(c.score ?? 0),
    String(c.maxScore),
    `${c.maxScore > 0 ? Math.round(((c.score ?? 0) / c.maxScore) * 100) : 0}%`
  ]);
  rows.push(['TOTAL', String(result.totalScore), String(result.maxTotalScore), `${totalPct}%`]);
  addTable(state, headers, rows, colWidths);

  addDivider(state);

  // Strengths
  addColoredBox(state, '✓  Key Strengths', result.strengths, [240, 253, 244], [167, 243, 208], [4, 120, 87]);

  // Improvements
  addColoredBox(state, '⚠  Areas of Improvement', result.improvements, [255, 251, 235], [253, 230, 138], [161, 98, 7]);

  // References
  addColoredBox(state, '📘  Suggested Reading / References', result.references, [239, 246, 255], [191, 219, 254], [29, 78, 216]);

  addFooter(state);

  triggerDownload(doc.output('blob'), 'Gradelytics-Grading-Report.pdf');
}

// ── Syllabus PDF ──────────────────────────────────────────────────────

export function exportSyllabusPDF(data: SyllabusData) {
  const doc = makeDoc();
  const state: DocState = { doc, y: MARGIN };

  const date = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' });

  // Header
  addHeading(state, data.courseTitle, 1);

  // Meta info
  addText(state, `Department: ${data.department}   •   Academic Year: ${data.academicYear}   •   Duration: ${data.duration} Weeks`, { size: 10, color: [100, 116, 139] });
  state.y += 4;

  // Objectives
  addHeading(state, 'Course Description', 2);
  addText(state, data.objectives);
  addDivider(state);

  // Weekly Breakdown
  addHeading(state, 'Weekly Breakdown', 2);

  for (const week of data.weeks) {
    checkPageBreak(state, 60);

    // Week header
    state.doc.setFillColor(209, 250, 229);  // emerald-100
    state.doc.setDrawColor(167, 243, 208);
    state.doc.setLineWidth(0.5);
    state.doc.roundedRect(MARGIN, state.y, CONTENT_W, 28, 4, 4, 'FD');

    state.doc.setFont('helvetica', 'bold');
    state.doc.setFontSize(11);
    state.doc.setTextColor(4, 120, 87);  // emerald-700
    state.doc.text(`Week ${week.week}: ${week.topic}`, MARGIN + 12, state.y + 18);
    state.y += 36;

    // Readings
    if (week.readings.length > 0) {
      addText(state, 'Readings', { bold: true, size: 10, color: [5, 150, 105] });
      for (const r of week.readings) addBullet(state, r);
      state.y += 4;
    }

    // Assignments
    if (week.assignments.length > 0) {
      addText(state, 'Assignments', { bold: true, size: 10, color: [5, 150, 105] });
      for (const a of week.assignments) addBullet(state, a);
      state.y += 4;
    }

    // Assessment Rubric
    if (week.rubric.length > 0) {
      addText(state, 'Assessment Rubric', { bold: true, size: 10, color: [5, 150, 105] });
      for (const r of week.rubric) addBullet(state, r);
      state.y += 4;
    }

    state.y += 10;
  }

  addDivider(state);
  addText(state, `Generated by Gradelytics AI Syllabus Architect on ${date}`, { size: 9, color: [148, 163, 184] });
  addFooter(state);

  triggerDownload(doc.output('blob'), 'Gradelytics-Syllabus.pdf');
}



function downloadMarkdown(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Grading Result Export ─────────────────────────────────────────────

function rubricCriteriaToMarkdown(criteria: RubricCriterion[]): string {
  return criteria
    .map((c) => `| ${c.name} | ${c.score ?? 0} | ${c.maxScore} | ${c.maxScore > 0 ? Math.round(((c.score ?? 0) / c.maxScore) * 100) : 0}% |`)
    .join('\n');
}

export function exportGradingResult(result: GradingResult, essayTitle = 'Untitled Essay') {
  const date = new Date().toISOString().split('T')[0];
  const totalPct = result.maxTotalScore > 0
    ? Math.round((result.totalScore / result.maxTotalScore) * 100)
    : 0;

  const markdown = `# Grading Report: ${essayTitle}

**Date:** ${date}
**Grade:** ${result.grade}
**Final Score:** ${result.totalScore} / ${result.maxTotalScore} (${totalPct}%)

---

## Rubric Breakdown

| Criterion | Score | Max Score | Percentage |
|-----------|-------|-----------|------------|
${rubricCriteriaToMarkdown(result.criteria)}
| **Total** | **${result.totalScore}** | **${result.maxTotalScore}** | **${totalPct}%** |

---

## Key Strengths

${result.strengths.map((s) => `1. ${s}`).join('\n')}

## Areas of Improvement

${result.improvements.map((imp) => `1. ${imp}`).join('\n')}

## Suggested Reading / References

${result.references.map((r) => `1. ${r}`).join('\n')}

---

*Generated by Gradelytics AI on ${date}*
`;

  downloadMarkdown(markdown, 'gradelytics-grading-report.md');
}

// ── Syllabus Export ────────────────────────────────────────────────────

function weekToMarkdown(week: SyllabusWeek): string {
  return `### Week ${week.week}: ${week.topic}

**Readings:**
${week.readings.map((r) => `- ${r}`).join('\n')}

**Assignments:**
${week.assignments.map((a) => `- ${a}`).join('\n')}

**Assessment Rubric:**
${week.rubric.map((r) => `- ${r}`).join('\n')}
`;
}

export function exportSyllabus(data: SyllabusData) {
  const date = new Date().toISOString().split('T')[0];

  const markdown = `# ${data.courseTitle}

**Department:** ${data.department}
**Academic Year:** ${data.academicYear}
**Duration:** ${data.duration} Weeks
**Generated:** ${date}

---

## Course Description

${data.objectives}

---

## Weekly Breakdown

${data.weeks.map((w) => weekToMarkdown(w)).join('\n')}

---

*Generated by Gradelytics AI Syllabus Architect on ${date}*
`;

  downloadMarkdown(markdown, 'gradelytics-syllabus.md');
}