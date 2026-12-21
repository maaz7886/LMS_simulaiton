import { jsPDF } from 'jspdf';
import { PHASE1_CERTIFICATIONS, PHASE1_DECISIONS, PHASE1_PROCESS_MAP_ROWS, ProcessRowKey } from '../data/northstarPhase1Data';
import { computePhase1Totals, NorthstarPhase1State } from '../store/useNorthstarPhase1Store';

export function downloadNorthstarPhase1Pdf(state: NorthstarPhase1State, learnerName: string) {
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

  const addLine = (text: string, fontSize = 10, bold = false, color: [number, number, number] = [23, 33, 28]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    ensureSpace(lines.length * (fontSize + 4) + 6);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize + 4) + 4;
  };

  const score = computePhase1Totals(state);

  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Northstar Bank — Current State Process Assessment', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`AIValytics AI-Native PM Program · Project 01 · Phase 1 | Learner: ${learnerName}`, margin, 56);
  doc.text(`Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`, margin, 72);

  y = 108;
  addLine('1. Assessment & Readiness Summary', 13, true, [6, 78, 59]);
  addLine(
    `Total Score: ${score.total}/100 (${score.band}) | MCQs: ${score.mcqPoints}/25 | Investigation: ${score.invPoints}/15 | Process Map: ${score.processPoints}/40 | Decisions: ${score.decisionPoints}/20`
  );
  if (state.skippedShadowingPenaltyApplied) {
    addLine('Operational Consequence: Skipped complaint shadowing (-5 timeline days, -10% client trust).', 9.5, true, [180, 83, 9]);
  }
  y += 6;

  addLine('2. As-Is Card Complaint Process Map (4 Stages × 4 Columns)', 13, true, [6, 78, 59]);
  PHASE1_PROCESS_MAP_ROWS.forEach((row) => {
    const cell = state.processMap[row.key as ProcessRowKey];
    ensureSpace(88);
    addLine(row.label, 11, true, [15, 118, 110]);
    addLine(`• Exact Task: ${cell.exactTask || 'Not selected'}`, 9.5);
    addLine(`• Required Info: ${cell.requiredInfo || 'Not selected'}`, 9.5);
    addLine(`• Owner: ${cell.owner || 'Not selected'}`, 9.5);
    addLine(`• Delays / Bottlenecks: ${cell.bottlenecks || 'Not selected'}`, 9.5);
    if (cell.notes) addLine(`• Notes: ${cell.notes}`, 9);
    if (cell.evidenceRef) addLine(`• Evidence: ${cell.evidenceRef}`, 9);
    y += 4;
  });

  addLine('3. Managerial Decisions (Ravi Menon Debrief)', 13, true, [6, 78, 59]);
  PHASE1_DECISIONS.forEach((dec) => {
    const ans = state.decisionAnswers[dec.id];
    ensureSpace(56);
    addLine(`${dec.title}: ${dec.prompt}`, 10, true);
    if (ans?.latestAttempt) {
      addLine(`• Pick (${ans.latestAttempt}): ${dec.options[ans.latestAttempt]} [${ans.isCorrectLatest ? 'Aligned' : 'Needs Review'}]`, 9.5);
      if (ans.justification) addLine(`• Rationale: ${ans.justification}`, 9);
    } else {
      addLine('• Not yet submitted.', 9.5);
    }
    y += 3;
  });

  if (state.recommendations.trim()) {
    addLine('4. Learner Observations & Recommendations', 13, true, [6, 78, 59]);
    addLine(state.recommendations.trim(), 9.5);
    y += 4;
  }

  addLine(`5. Saved Investigation Notes (${state.notes.length})`, 13, true, [6, 78, 59]);
  if (state.notes.length === 0) addLine('No notes saved.', 9.5);
  else state.notes.slice(0, 15).forEach((n, idx) => addLine(`${idx + 1}. [${n.source}] ${n.text}`, 9));

  y += 6;
  addLine('6. Phase 1 Competency Status (4 Official Certifications)', 13, true, [6, 78, 59]);
  PHASE1_CERTIFICATIONS.forEach((cert) => {
    addLine(`• ${cert.name} (${score.total >= 60 ? 'Demonstrated' : 'Developing'}): ${cert.focus}`, 9.5);
  });

  doc.save(`Northstar_Bank_Phase1_Assessment_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
