import { jsPDF } from 'jspdf';
import { PROCESS_MAP_ROWS, MANAGERIAL_DECISIONS, ProcessRowKey } from '../data/assessments';
import { CERTIFICATIONS } from '../data/certifications';
import { Phase1State, computePhase1Score } from '../store/usePhase1Store';

export function downloadPhase1DeliverablePdf(state: Phase1State) {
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

  const score = computePhase1Score(state);

  // Header Banner
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Northstar Bank — Current State Process Assessment', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `AIValytics AI-Native PM Program · Project 01 · Phase 1 Deliverable | Learner: ${state.learnerName}`,
    margin,
    56
  );
  doc.text(
    `Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`,
    margin,
    72
  );

  y = 108;

  // Score Summary
  addLine('1. Assessment & Readiness Summary', 13, true, [6, 78, 59]);
  addLine(
    `Total Score: ${score.total} / 100 (${score.band})  |  Conceptual MCQs: ${score.mcqPoints}/25  |  Investigation: ${score.invPoints}/15  |  Process Map: ${score.processPoints}/40  |  Managerial Decisions: ${score.decisionPoints}/20`,
    10,
    false
  );
  if (state.skippedShadowingPenaltyApplied) {
    addLine(
      `Operational Consequence Recorded: Skipped complaint shadowing (-${state.daysLostPenalty} timeline days, -${state.trustPenaltyPercent}% client trust).`,
      9.5,
      true,
      [180, 83, 9]
    );
  }
  y += 6;

  // 4x4 Process Map
  addLine('2. As-Is Card Complaint Process Map (4 Stages × 4 Columns)', 13, true, [6, 78, 59]);
  PROCESS_MAP_ROWS.forEach((row) => {
    const cell = state.processMap[row.key as ProcessRowKey];
    ensureSpace(88);
    addLine(row.label, 11, true, [15, 118, 110]);
    addLine(`• Exact Task: ${cell.exactTask || 'Not selected'}`, 9.5);
    addLine(`• Required Information: ${cell.requiredInfo || 'Not selected'}`, 9.5);
    addLine(`• Responsible Owner: ${cell.owner || 'Not selected'}`, 9.5);
    addLine(`• Delays / Bottlenecks: ${cell.bottlenecks || 'Not selected'}`, 9.5);
    if (cell.notes) {
      addLine(`• Analyst Notes: ${cell.notes}`, 9);
    }
    if (cell.evidenceRef) {
      addLine(`• Linked Evidence: ${cell.evidenceRef}`, 9);
    }
    y += 4;
  });

  // Managerial Decisions
  addLine('3. Managerial Decisions & Rationale (Ravi Menon Debrief)', 13, true, [6, 78, 59]);
  MANAGERIAL_DECISIONS.forEach((dec) => {
    const ans = state.decisionAnswers[dec.id];
    ensureSpace(64);
    addLine(`${dec.title}: ${dec.prompt}`, 10, true);
    if (ans && ans.latestAttempt) {
      addLine(
        `• Selected Option (${ans.latestAttempt}): ${dec.options[ans.latestAttempt]} [${ans.isCorrectLatest ? 'Aligned' : 'Needs Review'}]`,
        9.5
      );
      if (ans.justification) {
        addLine(`• Learner Justification: ${ans.justification}`, 9);
      }
    } else {
      addLine('• Not yet submitted.', 9.5);
    }
    y += 3;
  });

  // Recommendations
  if (state.learnerRecommendations.trim()) {
    addLine('4. Learner Initial Observations & Recommendations', 13, true, [6, 78, 59]);
    addLine(state.learnerRecommendations.trim(), 9.5);
    y += 4;
  }

  // Investigation Notes
  addLine(`5. Saved Investigation Notes (${state.investigationNotes.length})`, 13, true, [6, 78, 59]);
  if (state.investigationNotes.length === 0) {
    addLine('No investigation notes were saved.', 9.5);
  } else {
    state.investigationNotes.slice(0, 15).forEach((note: { source: string; text: string }, idx: number) => {
      addLine(`${idx + 1}. [${note.source}] ${note.text}`, 9);
    });
  }

  // Competencies
  y += 6;
  addLine('6. Phase 1 Competency Status (4 Official Certifications)', 13, true, [6, 78, 59]);
  CERTIFICATIONS.forEach((cert) => {
    const hasProgress = score.total >= 60;
    addLine(
      `• ${cert.name} (${hasProgress ? 'Demonstrated in Phase 1' : 'Developing'}): ${cert.phase1Focus}`,
      9.5
    );
  });

  doc.save(`Northstar_Bank_Phase1_Assessment_${state.learnerName.replace(/\s+/g, '_')}.pdf`);
}
