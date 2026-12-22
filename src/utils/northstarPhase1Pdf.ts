import { jsPDF } from 'jspdf';
import {
  PHASE1_DECISIONS,
  PHASE1_MCQS,
  PHASE1_PROCESS_MAP_ROWS,
  PHASE1_SHORT_ANSWERS,
  ProcessRowKey,
} from '../data/northstarPhase1Data';
import {
  computePhase1Totals,
  NorthstarPhase1State,
  scorePhase1ShortAnswer,
} from '../store/useNorthstarPhase1Store';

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
  doc.text('Northstar Bank — Business Discovery Report', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`AIValytics AI-Native PM Program · Project 01 · Phase 1 | Learner: ${learnerName}`, margin, 56);
  doc.text(`Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`, margin, 72);

  y = 108;
  addLine('1. Assessment & Readiness Summary (24 Items · 100 Marks)', 13, true, [6, 78, 59]);
  addLine(
    `Total Score: ${score.total}/100 (${score.band}) | Commercial (Q1–Q4): ${score.commercialPoints}/25 | Investigation (Q5–Q16): ${score.invPoints}/15* | As-Is Map (Q17–Q20): ${score.processPoints}/40 | Decisions (Q21–Q24): ${score.decisionPoints}/20`
  );
  addLine('*Short answers Q8, Q12, Q16 are provisionally scored pending instructor verification.', 8.5, false, [90, 90, 90]);
  if (state.skippedShadowingPenaltyApplied) {
    addLine('Operational Consequence: Skipped complaint shadowing (-5 timeline days, -10% client trust).', 9.5, true, [180, 83, 9]);
  }
  y += 6;

  addLine('2. Commercial & Complaint Investigation Responses (Q1–Q16)', 13, true, [6, 78, 59]);
  PHASE1_MCQS.filter((m) => m.part !== 'process_map').forEach((m) => {
    const ans = state.mcqAnswers[m.id];
    ensureSpace(34);
    addLine(`${m.title}: ${ans?.latestAttempt ? `Selected ${ans.latestAttempt} [${ans.isCorrectLatest ? 'Aligned' : 'Needs Review'}]` : 'Not attempted'}`, 9);
  });
  PHASE1_SHORT_ANSWERS.forEach((sa) => {
    const txt = state.shortAnswers?.[sa.id]?.trim() || 'No response submitted.';
    const ev = scorePhase1ShortAnswer(sa.id, txt);
    ensureSpace(44);
    addLine(`${sa.title} (Provisional ${ev.score}/${sa.points})`, 9.5, true, [15, 118, 110]);
    addLine(txt, 9);
  });
  y += 6;

  addLine('3. As-Is Card Complaint Process Map (Q17–Q20)', 13, true, [6, 78, 59]);
  PHASE1_PROCESS_MAP_ROWS.forEach((row) => {
    const cell = state.processMap[row.key as ProcessRowKey];
    ensureSpace(72);
    addLine(row.label, 10.5, true, [15, 118, 110]);
    addLine(`• Exact Task: ${cell.exactTask || 'Not mapped'}`, 9.5);
    addLine(`• Required Info: ${cell.requiredInfo || 'Not mapped'}`, 9.5);
    addLine(`• Owner: ${cell.owner || 'Not mapped'}`, 9.5);
    addLine(`• Delays / Bottlenecks: ${cell.bottlenecks || 'Not mapped'}`, 9.5);
    y += 3;
  });

  addLine('4. Managerial Decisions (Q21–Q24 · Ravi Menon Debrief)', 13, true, [6, 78, 59]);
  PHASE1_DECISIONS.forEach((dec) => {
    const ans = state.decisionAnswers[dec.id];
    ensureSpace(50);
    addLine(`${dec.title}: ${dec.prompt}`, 9.5, true);
    if (ans?.latestAttempt) {
      addLine(`• Pick (${ans.latestAttempt}): ${dec.options[ans.latestAttempt]} [${ans.isCorrectLatest ? 'Aligned' : 'Needs Review'}]`, 9);
      if (ans.justification) addLine(`• Rationale: ${ans.justification}`, 8.5);
    } else {
      addLine('• Not yet submitted.', 9);
    }
    y += 3;
  });

  if (state.recommendations.trim()) {
    addLine('5. Learner Observations & Recommendations', 13, true, [6, 78, 59]);
    addLine(state.recommendations.trim(), 9.5);
    y += 4;
  }

  addLine(`6. Saved Investigation Notes (${state.notes.length})`, 13, true, [6, 78, 59]);
  if (state.notes.length === 0) addLine('No notes saved.', 9.5);
  else state.notes.slice(0, 15).forEach((n, idx) => addLine(`${idx + 1}. [${n.source}] ${n.text}`, 9));

  y += 6;
  addLine('7. Phase 1 Competency Status (4 Official Certifications)', 13, true, [6, 78, 59]);
  score.certifications.forEach((cert) => {
    addLine(`• ${cert.name} (${cert.status}): ${cert.focus}`, 9.5);
  });

  doc.save(`Northstar_Bank_Phase1_Assessment_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
