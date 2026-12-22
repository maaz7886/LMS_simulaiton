import { jsPDF } from 'jspdf';
import {
  PHASE2_CERTIFICATIONS,
  PHASE2_CHARTER_BLOCKS,
  PHASE2_DECISIONS,
  PHASE2_MCQS,
  PHASE2_STAKEHOLDERS,
} from '../data/northstarPhase2Data';
import {
  NorthstarPhase2State,
  computePhase2Totals,
} from '../store/useNorthstarPhase2Store';

export function downloadNorthstarPhase2Pdf(state: NorthstarPhase2State, learnerName: string) {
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

  const totals = computePhase2Totals(state);
  const blocks = state.charterBlocks ?? { q28: '', q29: '', q30: '' };

  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Northstar Bank — Phase 2: Project Charter & Initiation', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `AIValytics AI-Native PM Program · Project 01 · Phase 2 | PM: ${learnerName}`,
    margin,
    56
  );
  doc.text(`Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`, margin, 72);

  y = 108;
  addLine('1. Phase 2 Scorecard Summary (30 Items · 100 Marks)', 13, true, [6, 78, 59]);
  addLine(
    `Total Score: ${totals.total}/100 (${totals.band}) | Initiation (Q1–Q5): ${totals.initiationPoints}/25 | Stakeholders (Q6–Q15): ${totals.stakeholderPoints}/20 | Decisions (Q16–Q27): ${totals.decisionPoints}/15 | Charter (Q28–Q30): ${totals.charterPoints}/40*`
  );
  addLine('*Charter blocks are provisionally scored pending instructor verification.', 8.5, false, [90, 90, 90]);
  y += 6;

  addLine(`2. Project Charter — Q28–Q30 (${state.charter.approvalStatus})`, 13, true, [6, 78, 59]);
  PHASE2_CHARTER_BLOCKS.forEach((b) => {
    ensureSpace(64);
    const pts = state.charterRubric?.breakdown?.[b.key];
    addLine(`${b.title} (${pts !== undefined ? `${pts}/${b.maxPoints} provisional` : `${b.maxPoints} marks`})`, 10.5, true, [15, 118, 110]);
    addLine(blocks[b.key]?.trim() || 'Not provided', 9.5);
    y += 4;
  });

  addLine('3. Scenario & Decision Responses (Q1–Q27)', 13, true, [6, 78, 59]);
  PHASE2_MCQS.forEach((m) => {
    const a = state.mcqAnswers[m.id];
    ensureSpace(22);
    addLine(`${m.title}: ${a?.latestAttempt ? `Option ${a.latestAttempt} [${a.isCorrectLatest ? 'Aligned' : 'Needs Review'}]` : 'Not attempted'}`, 8.5);
  });
  PHASE2_DECISIONS.forEach((d) => {
    const a = state.decisionAnswers[d.id];
    ensureSpace(22);
    addLine(`${d.title}: ${a?.latestAttempt ? `Option ${a.latestAttempt} [${a.isCorrectLatest ? 'Aligned' : 'Needs Review'}]` : 'Not attempted'}`, 8.5);
  });
  y += 6;

  addLine('4. Stakeholder Register (Guided Evidence)', 13, true, [6, 78, 59]);
  PHASE2_STAKEHOLDERS.forEach((st) => {
    const asked = st.questions.filter((q) => state.interviewedQuestions[`${st.id}_${q.id}`]).length;
    addLine(
      `• ${st.name} (${st.role}) — ${st.perspective} | Explored: ${asked}/${st.questions.length} | Expectations: ${st.primaryExpectations}`,
      9
    );
  });
  y += 6;

  addLine(`5. Investigation Notes (${state.notes.length})`, 13, true, [6, 78, 59]);
  if (state.notes.length === 0) {
    addLine('No Phase 2 notes saved.', 9.5);
  } else {
    state.notes.slice(0, 15).forEach((n, idx) => addLine(`${idx + 1}. [${n.source}] ${n.text}`, 9));
  }
  y += 6;

  addLine('6. Certification Outcomes (4 Official Certifications)', 13, true, [6, 78, 59]);
  PHASE2_CERTIFICATIONS.forEach((cert) => {
    addLine(
      `• ${cert.name} [${cert.awardedInPhase2 ? 'Evidence Demonstrated in Phase 2' : 'Context Only — Phase 3 Locked'}]: ${cert.outcome}`,
      9.5
    );
  });

  doc.save(`Northstar_Bank_Phase2_Project_Charter_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
