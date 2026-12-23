import { jsPDF } from 'jspdf';
import { PHASE5_CERTIFICATIONS, PHASE5_TEST_CASES } from '../data/northstarPhase5Data';
import { NorthstarPhase5State, computePhase5Totals } from '../store/useNorthstarPhase5Store';

export function downloadNorthstarPhase5Pdf(state: NorthstarPhase5State, learnerName: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed = 40) => {
    if (y + needed > pageHeight - 42) {
      doc.addPage();
      y = 48;
    }
  };

  const addLine = (text: string, fontSize = 9.5, bold = false, color: [number, number, number] = [23, 33, 28]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    ensureSpace(lines.length * (fontSize + 3.5) + 5);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize + 3.5) + 3;
  };

  const totals = computePhase5Totals(state);

  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Northstar Bank — AI Workflow Development & Testing Report', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`AIValytics AI-Native PM Program · Project 01 · Phase 5 | PM: ${learnerName}`, margin, 56);
  doc.text(`Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`, margin, 72);

  y = 106;
  addLine('1. Project Summary & Pilot Readiness', 12.5, true, [6, 78, 59]);
  addLine(`UAT Outcome: ${state.uatOutcome} | Instructor Reviewed: ${state.instructorReviewed ? 'Yes' : 'Pending'}`);
  addLine(
    `Score: ${totals.total}/100 (Provisional: ${totals.provisionalTotal}/100, Pending Instructor Marks: ${totals.pendingInstructorMarks}) | Part 1 Kickoff/Tech (Q1–Q8): ${totals.kickoffTechPoints}/25 | Part 2 Impl/Orch (Q9–Q16): ${totals.implOrchMcqPoints}/16 | Part 3 Testing (Q17–Q21): ${totals.testingMcqPoints}/10 | Part 4 Decisions (Q22–Q24): ${totals.decisionsMcqPoints}/10 | Q25 Build: ${totals.q25Points}/9 | Q26 Tests: ${totals.q26Points}/10 | Q27 UAT: ${totals.q27Points}/20`
  );
  y += 5;

  addLine('2. n8n Workflow JSON Submission & Static Architecture Validation', 12.5, true, [6, 78, 59]);
  if (state.n8nValidation) {
    addLine(
      `Nodes: ${state.n8nValidation.nodeCount} | Connections: ${state.n8nValidation.edgeCount} | Reachable: ${state.n8nValidation.reachableCount} | Static Architecture: ${state.n8nValidation.validStaticArchitecture ? 'VALID' : 'ISSUES FOUND'}`,
      9
    );
    addLine(`Note: ${state.n8nValidation.verificationDisclaimer}`, 8.5, true);
  } else {
    addLine('No n8n JSON submitted.');
  }
  y += 5;

  addLine('3. Test Execution Summary (TC01–TC08)', 12.5, true, [6, 78, 59]);
  PHASE5_TEST_CASES.forEach((tc) => {
    const rec = state.testCases[tc.id];
    addLine(
      `• ${tc.id} (${tc.scenario}): ${rec.status} | Instructor Verified: ${rec.instructorVerified ? 'Yes' : 'No'} | Actual: ${rec.actualResult || '—'}`,
      8.5
    );
  });
  y += 5;

  addLine(`4. Defect Register (${state.defects.length})`, 12.5, true, [6, 78, 59]);
  if (state.defects.length === 0) addLine('No defects logged.', 9);
  else {
    state.defects.forEach((d) =>
      addLine(`• ${d.id} [${d.severity}/${d.priority} · ${d.status}]: ${d.description} | Action: ${d.correctiveAction}`, 8.5)
    );
  }
  y += 5;

  addLine('5. Model Selection, Cost Optimization & Mid-Project Risk Updates', 12.5, true, [6, 78, 59]);
  addLine(`Selected Classifier: ${state.selectedClassificationModel || '—'} — ${state.modelJustification || '—'}`, 9);
  addLine(`Cost Optimization: ${state.costOptVolume.toLocaleString()} complaints/mo using ${state.costOptModel}`, 9);
  addLine(`API Delay Mitigation: ${state.challengeUpdates.mitigationPlan || '—'}`, 9);
  y += 5;

  addLine('6. Stakeholder UAT & Certification Competency Summary', 12.5, true, [6, 78, 59]);
  addLine(`Demo Evidence: ${state.demoEvidenceText || '—'}`, 9);
  if (state.instructorFeedback) addLine(`Instructor Feedback: ${state.instructorFeedback}`, 9);
  PHASE5_CERTIFICATIONS.forEach((c) => addLine(`• ${c.name}: ${c.competencies}`, 8.5));

  doc.save(`Northstar_Bank_Phase5_Workflow_Testing_Report_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
