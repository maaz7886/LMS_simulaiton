import { jsPDF } from 'jspdf';
import { useNorthstarPhase1Store } from '../store/useNorthstarPhase1Store';
import { useNorthstarPhase2Store } from '../store/useNorthstarPhase2Store';
import { useNorthstarPhase3Store } from '../store/useNorthstarPhase3Store';
import { useNorthstarPhase4Store } from '../store/useNorthstarPhase4Store';
import { useNorthstarPhase5Store } from '../store/useNorthstarPhase5Store';
import { useNorthstarPhase6Store, computeReadinessSummary } from '../store/useNorthstarPhase6Store';
import { useNorthstarPhase7Store, computePhase7Economics, computePhase7EvalMetrics } from '../store/useNorthstarPhase7Store';
import {
  NorthstarPhase8State,
  computeNorthstarFinalAssessment,
  computePhase8Totals,
  useNorthstarPhase8Store,
} from '../store/useNorthstarPhase8Store';
import {
  PHASE8_ACCEPTANCE_ITEMS,
  PHASE8_BENEFITS_OBJECTIVES,
  PHASE8_EXEC_SLIDES,
  PHASE8_HANDOVER_ITEMS,
} from '../data/northstarPhase8Data';

function createPdfWriter(title: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 42;
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const addLine = (text: string, size = 10, bold = false, color: [number, number, number] = [30, 41, 59]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      if (y > 780) {
        doc.addPage();
        y = 48;
      }
      doc.text(line, margin, y);
      y += size + 4;
    }
  };

  addLine(title, 15, true, [6, 78, 59]);
  return { doc, addLine, gap: () => { y += 6; } };
}

export function downloadNorthstarPhase8Pdf(learnerName: string, s: NorthstarPhase8State) {
  const { doc, addLine, gap } = createPdfWriter('Northstar Bank — Project Closure & Client Handover Report');
  const totals = computePhase8Totals(s);
  const finalAss = computeNorthstarFinalAssessment(learnerName);

  addLine(`Prepared by: ${learnerName} (AI-Native PM, Sahyadri Tech)`, 10, false, [71, 85, 105]);
  addLine(`Closure Outcome: ${s.completionOutcome} · Phase 8 Score: ${totals.total}/100 (MCQs Q1–Q24: ${totals.mcqTotal}/44 · Q25 Handover: ${totals.q25Points}/24 · Q26 Retro/Comm: ${totals.q26Points}/14 · Q27 Exec/Portfolio: ${totals.q27Points}/18)`, 10, true, [15, 118, 110]);
  addLine(`Total 8-Phase Earned: ${finalAss.totalEarned}/800 (${finalAss.overallPct}% · ${finalAss.band}) · Run Mode: ${finalAss.lmsPayload.run_mode} · Verified: ${finalAss.verified_marks}/800 · Provisional: ${finalAss.provisional_marks}/800`, 9, true);
  gap();

  addLine('1. Benefits Realization & Final Acceptance', 12, true, [6, 78, 59]);
  for (const b of PHASE8_BENEFITS_OBJECTIVES) {
    const r = s.benefitRatings[b.id];
    addLine(`- ${b.objective}: ${r?.status || '[Incomplete]'} ${r?.explanation ? `(${r.explanation})` : ''}`, 9);
  }
  for (const a of PHASE8_ACCEPTANCE_ITEMS) {
    const m = s.acceptanceMatrix[a.id];
    addLine(`- ${a.deliverable}: ${m?.status || '[Unaccepted]'} (Owner: ${m?.owner || a.owner})`, 9);
  }
  gap();

  addLine('2. Operational Handover & Service Levels', 12, true, [6, 78, 59]);
  for (const h of PHASE8_HANDOVER_ITEMS) {
    const ho = s.handoverOwners[h.id];
    addLine(`- ${h.area} (${h.sla}): Owner=${ho?.owner || '[Unassigned]'} | ${ho?.detail || '[Missing]'}`, 9);
  }
  gap();

  addLine('3. Retrospective & Commercial Recommendation', 12, true, [6, 78, 59]);
  addLine(`Went Well: ${s.retrospective.wentWell || '[Missing]'}`, 9);
  addLine(`Went Wrong / Risks: ${s.retrospective.wentWrong || '[Missing]'} | ${s.retrospective.materializedRisks || '[Missing]'}`, 9);
  addLine(`Recommended Commercial Model: ${s.recommendedCommercialModel || '[Not Selected]'} — ${s.commercialJustification || '[Missing]'}`, 9);

  const safeName = learnerName.replace(/[^a-z0-9]+/gi, '_');
  doc.save(`Northstar_Bank_Phase8_Closure_Handover_${safeName}.pdf`);
}

export function downloadNorthstarCapstonePortfolioPdf(learnerName: string) {
  const { doc, addLine, gap } = createPdfWriter('Northstar Bank — AI-Native Business Transformation Project');
  const p1 = useNorthstarPhase1Store.getState();
  const p2 = useNorthstarPhase2Store.getState();
  const p3 = useNorthstarPhase3Store.getState();
  const p4 = useNorthstarPhase4Store.getState();
  const p5 = useNorthstarPhase5Store.getState();
  const p6 = useNorthstarPhase6Store.getState();
  const p7 = useNorthstarPhase7Store.getState();
  const p8 = useNorthstarPhase8Store.getState();
  const finalAss = computeNorthstarFinalAssessment(learnerName);
  const econ = computePhase7Economics(p7.econInputs);
  const evalM = computePhase7EvalMetrics(p7.evalAssessments);
  const readiness = computeReadinessSummary(p6.readinessStates);

  addLine(`Capstone Portfolio · Learner: ${learnerName} (Sahyadri Tech × Northstar Bank)`, 10, false, [71, 85, 105]);
  addLine(`Overall Score: ${finalAss.totalEarned}/800 (${finalAss.overallPct}% — ${finalAss.band}) | Mode: ${finalAss.lmsPayload.run_mode} | Verified: ${finalAss.verified_marks}/800 | Provisional: ${finalAss.provisional_marks}/800`, 10, true, [15, 118, 110]);
  addLine('Note: Incomplete or unverified artifacts are marked explicitly below and never fabricated. Project completion credit only.', 9, false, [180, 83, 9]);
  gap();

  addLine('1. Business Discovery Report (Phase 1)', 11, true, [6, 78, 59]);
  addLine(`Notes Captured: ${p1.notes.length} | Phase 1 Score: ${finalAss.phase_scores.phase1}/100`, 9);
  gap();

  addLine('2. As-Is Process Map (Phase 1)', 11, true, [6, 78, 59]);
  addLine(p1.processMapSubmitted ? `4x4 As-Is Process Map Submitted (${p1.processMapScore}/40 pts)` : '[Incomplete / Not Mapped]', 9);
  gap();

  addLine('3. Project Charter (Phase 2)', 11, true, [6, 78, 59]);
  addLine(p2.charterRubric?.approved ? `Approved Charter — Objectives: ${p2.charter.objectives}` : '[Incomplete / Unapproved Charter]', 9);
  gap();

  addLine('4. AI Feasibility Report (Phase 3)', 11, true, [6, 78, 59]);
  addLine(p3.reportRubric?.approved ? `Approved Feasibility — Recommendation: ${p3.report.recommendedTechnology}` : '[Incomplete / Unapproved Feasibility]', 9);
  gap();

  addLine('5. To-Be Workflow Architecture (Phase 4)', 11, true, [6, 78, 59]);
  addLine(p4.workflowNodes.length > 0 ? `${p4.workflowNodes.length} workflow nodes & ${p4.workflowEdges.length} edges defined.` : '[Incomplete Workflow Architecture]', 9);
  gap();

  addLine('6. AI Instructions & Governance Controls (Phase 4)', 11, true, [6, 78, 59]);
  addLine(p4.aiInstruction.role ? `Role: ${p4.aiInstruction.role} | Constraints: ${p4.aiInstruction.constraints || '[Missing]'}` : '[Incomplete AI Instructions]', 9);
  gap();

  addLine('7. WBS & RACI (Phase 4)', 11, true, [6, 78, 59]);
  addLine(`WBS items: ${p4.wbsItems.length} | RACI rows: ${Object.keys(p4.raciMatrix).length}`, 9);
  gap();

  addLine('8. Project Execution Plan (Phase 4)', 11, true, [6, 78, 59]);
  addLine(p4.planRubric?.approved ? `Approved Execution Plan — Pilot Scope: ${p4.executionPlan.pilotScope}` : '[Incomplete / Unapproved Execution Plan]', 9);
  gap();

  addLine('9. n8n Workflow Submission (Phase 5)', 11, true, [6, 78, 59]);
  addLine(p5.n8nValidation?.parsedOk ? `Static Check: ${p5.n8nValidation.validStaticArchitecture ? 'VALID' : 'ISSUES'} (${p5.n8nValidation.score}/10) | Live Execution Verified: ${p5.executionVerified ? 'Yes' : 'No (Static JSON only)'}` : '[No n8n JSON Submitted]', 9);
  gap();

  addLine('10. Testing & Defect Report (Phase 5)', 11, true, [6, 78, 59]);
  addLine(`Defects Logged: ${p5.defects.length} | Instructor Verified Tests: ${Object.values(p5.testCases).filter((t) => t.instructorVerified).length}/8`, 9);
  gap();

  addLine('11. UAT Documentation (Phase 5)', 11, true, [6, 78, 59]);
  addLine(`UAT Outcome: ${p5.uatOutcome} | Instructor Reviewed: ${p5.instructorReviewed ? 'Yes' : 'No'}`, 9);
  gap();

  addLine('12. Deployment & Change Management Plan (Phase 6)', 11, true, [6, 78, 59]);
  addLine(`Strategy: ${p6.selectedDeployOption || '[Not Selected]'} | Readiness: ${readiness.label} | Outcome: ${p6.phase6Outcome}`, 9);
  gap();

  addLine('13. Pilot Performance Report (Phase 7)', 11, true, [6, 78, 59]);
  addLine(`30-Case Evaluation: ${evalM.evaluated}/30 assessed (${evalM.accuracyPct}% measured match) | Approved for Phase 8: ${p7.approvedForPhase8 ? 'Yes' : 'No'}`, 9);
  gap();

  addLine('14. Business Impact & ROI Analysis (Phase 7)', 11, true, [6, 78, 59]);
  addLine(`Cost/Complaint: $${econ.costPerComplaint.toFixed(2)} | Monthly Savings: $${Math.round(econ.monthlySavings).toLocaleString()} | ROI: ${econ.roiPct.toFixed(1)}%`, 9);
  gap();

  addLine('15. Operational Handover (Phase 8)', 11, true, [6, 78, 59]);
  const hoCount = PHASE8_HANDOVER_ITEMS.filter((item) => (p8.handoverOwners[item.id]?.owner.trim().length ?? 0) >= 3).length;
  addLine(`Handover Areas Assigned: ${hoCount}/12`, 9);
  gap();

  addLine('16. Project Retrospective (Phase 8)', 11, true, [6, 78, 59]);
  addLine(`Went Well: ${p8.retrospective.wentWell || '[Incomplete]'} | Improve: ${p8.retrospective.couldImprove || '[Incomplete]'}`, 9);
  gap();

  addLine('17. Executive Summary (Phase 8)', 11, true, [6, 78, 59]);
  const slidesCount = PHASE8_EXEC_SLIDES.filter((sl) => (p8.execSlides[sl]?.trim().length ?? 0) >= 8).length;
  addLine(`Executive Presentation Slides Completed: ${slidesCount}/10 | Outcome: ${p8.completionOutcome}`, 9);
  gap();

  addLine('18. Learner Competency Assessment (Phases 1–8)', 11, true, [6, 78, 59]);
  for (const [k, v] of Object.entries(finalAss.certification_competencies)) {
    addLine(`- ${k}: ${v}% (Evidence-weighted across Phases 1–8)`, 9);
  }

  const safeName = learnerName.replace(/[^a-z0-9]+/gi, '_');
  doc.save(`Northstar_Bank_AI_Native_Transformation_Capstone_${safeName}.pdf`);
}
