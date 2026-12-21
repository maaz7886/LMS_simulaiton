import { jsPDF } from 'jspdf';
import {
  PHASE3_CERTIFICATIONS,
  PHASE3_MODEL_TASKS,
  PHASE3_OPPORTUNITY_ACTIVITIES,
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
  const r = state.report;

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
  addLine('1. Phase 3 Scorecard Summary', 13, true, [6, 78, 59]);
  addLine(
    `Total Score: ${totals.total}/100 (${totals.band}) | MCQs: ${totals.mcqPoints}/25 | Opportunity Matrix: ${totals.matrixPoints}/30 | Decisions: ${totals.decisionPoints}/15 | Feasibility Report: ${totals.reportPoints}/30`
  );
  y += 6;

  addLine('2. AI Opportunity Assessment Matrix', 13, true, [6, 78, 59]);
  PHASE3_OPPORTUNITY_ACTIVITIES.forEach((act) => {
    const row = state.opportunityMatrix[act.id];
    addLine(
      `• ${act.activity}: Tech=[${row.technologies.join(', ') || 'None'}] | Human=${row.humanInvolvement || 'Not set'} | Feasibility=${row.feasibility}/5 | Value=${row.businessValue}/5`,
      9
    );
  });
  y += 6;

  addLine('3. Model Selection & Illustrative Cost Summary', 13, true, [6, 78, 59]);
  PHASE3_MODEL_TASKS.forEach((t) => {
    addLine(
      `• ${t.label}: ${state.modelSelections[t.id] || 'Not selected'} — ${state.modelJustifications[t.id] || 'No rationale provided'}`,
      9
    );
  });
  addLine(
    `Illustrative API Estimate (${state.costCalc.monthlyVolume.toLocaleString()} complaints/mo, ${state.costCalc.callsPerComplaint} calls/complaint): $${costs.costPerCall.toFixed(5)}/call | $${costs.costPerComplaint.toFixed(4)}/complaint | $${costs.monthlyApiCost.toFixed(2)}/month (API cost only; excludes integration, infra, & human review).`,
    9,
    true
  );
  y += 6;

  addLine(`4. AI Feasibility & Solution Recommendation Report (${r.approvalStatus})`, 13, true, [6, 78, 59]);
  const fields: [string, string][] = [
    ['Project Background', r.projectBackground],
    ['Charter Reference', r.charterReference],
    ['Existing Process Summary', r.existingProcessSummary],
    ['Identified Opportunities', r.identifiedOpportunities],
    ['Recommended Technology', r.recommendedTechnology],
    ['Conceptual Architecture', r.conceptualArchitecture],
    ['Model Selection Rationale', r.modelSelectionRationale],
    ['Estimated AI Operating Costs', r.estimatedOperatingCosts],
    ['High-Level Technical Requirements', r.technicalRequirements],
    ['Business Value Assessment', r.businessValueAssessment],
    ['Technical Dependencies', r.technicalDependencies],
    ['Risks & Mitigation Measures', r.risksAndMitigation],
    ['Human-in-the-Loop Requirements', r.humanInTheLoop],
    ['Assumptions Requiring Validation', r.assumptionsToValidate],
    ['Recommended Pilot Scope', r.recommendedPilotScope],
    ['Next Steps', r.nextSteps],
  ];
  fields.forEach(([k, v]) => addLine(`• ${k}: ${v?.trim() || 'Not provided'}`, 9));
  y += 6;

  addLine('5. Certification Competency Summary (4 Official Certifications)', 13, true, [6, 78, 59]);
  PHASE3_CERTIFICATIONS.forEach((c) => {
    addLine(`• ${c.name}: ${c.competencies}`, 9);
  });

  doc.save(`Northstar_Bank_Phase3_Feasibility_Report_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
