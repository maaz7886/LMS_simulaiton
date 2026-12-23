import { jsPDF } from 'jspdf';
import {
  PHASE3_CERTIFICATIONS,
  PHASE3_DECISIONS,
  PHASE3_MCQS,
  PHASE3_MODEL_TASKS,
  PHASE3_OPPORTUNITY_ACTIVITIES,
  PHASE3_REPORT_BLOCKS,
} from '../data/northstarPhase3Data';
import {
  NorthstarPhase3State,
  computePhase3Costs,
  computePhase3Totals,
} from '../store/useNorthstarPhase3Store';

export function downloadNorthstarPhase3Pdf(state: NorthstarPhase3State, learnerName: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed = 40) => {
    if (y + needed > pageHeight - 44) {
      doc.addPage();
      y = 48;
    }
  };

  const addLine = (
    text: string,
    fontSize = 10,
    bold = false,
    color: [number, number, number] = [23, 33, 28]
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    ensureSpace(lines.length * (fontSize + 4) + 6);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize + 4) + 4;
  };

  const totals = computePhase3Totals(state);
  const costs = computePhase3Costs(state.costCalc);
  const blocks = state.reportBlocks ?? { q28: '', q29: '', q30: '' };

  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Northstar Bank — AI Feasibility & Solution Recommendation', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`AIValytics AI-Native PM Program · Project 01 · Phase 3 | PM: ${learnerName}`, margin, 56);
  doc.text(`Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`, margin, 72);

  y = 108;
  addLine('1. Phase 3 Scorecard Summary (30 Items · 100 Marks)', 13, true, [6, 78, 59]);
  addLine(
    `Total Score: ${totals.total}/100 (${totals.band}) | Fundamentals (Q1–Q10): ${totals.fundamentalsPoints}/25 | Opp. & Arch (Q11–Q20): ${totals.opportunityArchPoints}/30 | Decisions (Q21–Q27): ${totals.decisionPoints}/15 | Report (Q28–Q30): ${totals.reportPoints}/30*`
  );
  addLine('*Report blocks are provisionally scored pending instructor verification.', 8.5, false, [90, 90, 90]);
  y += 6;

  addLine(`2. AI Feasibility Report — Q28–Q30 (${state.report.approvalStatus})`, 13, true, [6, 78, 59]);
  PHASE3_REPORT_BLOCKS.forEach((b) => {
    ensureSpace(64);
    const pts = state.reportRubric?.breakdown?.[b.key];
    addLine(`${b.title} (${pts !== undefined ? `${pts}/${b.maxPoints} provisional` : `${b.maxPoints} marks`})`, 10.5, true, [15, 118, 110]);
    addLine(blocks[b.key]?.trim() || 'Not provided', 9.5);
    y += 4;
  });
  if (state.reportRubric?.flaggedForInstructorReview?.length) {
    addLine(
      `Instructor Review Flags: ${state.reportRubric.flaggedForInstructorReview.join(' | ')}`,
      8.5,
      true,
      [180, 83, 9]
    );
  }
  y += 6;

  addLine('3. Scenario & Decision Responses (Q1–Q27)', 13, true, [6, 78, 59]);
  PHASE3_MCQS.forEach((m) => {
    const a = state.mcqAnswers[m.id];
    ensureSpace(22);
    addLine(`${m.title}: ${a?.latestAttempt ? `Option ${a.latestAttempt} [${a.isCorrectLatest ? 'Aligned' : 'Needs Review'}]` : 'Not attempted'}`, 8.5);
  });
  PHASE3_DECISIONS.forEach((d) => {
    const a = state.decisionAnswers[d.id];
    ensureSpace(22);
    addLine(`${d.title}: ${a?.latestAttempt ? `Option ${a.latestAttempt} [${a.isCorrectLatest ? 'Aligned' : 'Needs Review'}]` : 'Not attempted'}`, 8.5);
  });
  y += 6;

  addLine('4. Guided Tool Inputs (Opportunity Matrix, Models & Cost Estimate)', 13, true, [6, 78, 59]);
  PHASE3_OPPORTUNITY_ACTIVITIES.forEach((act) => {
    const row = state.opportunityMatrix[act.id];
    addLine(`• ${act.activity}: Tech=[${row.technologies.join(', ') || 'None'}]`, 9);
  });
  PHASE3_MODEL_TASKS.forEach((t) => {
    addLine(`• ${t.label}: ${state.modelSelections[t.id] || 'Not selected'}`, 9);
  });
  addLine(
    `Illustrative Token Estimate (${state.costCalc.monthlyVolume.toLocaleString()} complaints/mo, ${state.costCalc.callsPerComplaint} calls/complaint): $${costs.costPerCall.toFixed(5)}/call | $${costs.costPerComplaint.toFixed(4)}/complaint | $${costs.monthlyApiCost.toFixed(2)}/month (token spend only; excludes integration, infra, monitoring, maintenance & human review).`,
    9,
    true
  );
  y += 6;

  addLine('5. Certification Competency Summary (4 Official Certifications)', 13, true, [6, 78, 59]);
  PHASE3_CERTIFICATIONS.forEach((c) => {
    addLine(`• ${c.name}: ${c.competencies}`, 9);
  });

  doc.save(`Northstar_Bank_Phase3_Feasibility_Report_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
