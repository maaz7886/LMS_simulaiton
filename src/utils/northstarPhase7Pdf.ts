import { jsPDF } from 'jspdf';
import { PHASE7_PILOT_METRICS, PHASE7_SOP_RECONCILIATION_NOTE } from '../data/northstarPhase7Data';
import {
  NorthstarPhase7State,
  computePhase7Economics,
  computePhase7EvalMetrics,
  computePhase7Totals,
} from '../store/useNorthstarPhase7Store';

export function downloadNorthstarPhase7Pdf(
  learnerName: string,
  s: NorthstarPhase7State
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const totals = computePhase7Totals(s);
  const evalM = computePhase7EvalMetrics(s.evalAssessments);
  const econ = computePhase7Economics(s.econInputs);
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

  addLine('Northstar Bank — AI Performance & Business Impact Report', 15, true, [6, 78, 59]);
  addLine(`Prepared by: ${learnerName} (AI-Native PM, Sahyadri Tech)`, 10, false, [71, 85, 105]);
  addLine(`Mode: ${s.practiceMode ? 'Practice Mode' : 'Graded Mode'} · Phase 8 Approval: ${s.approvedForPhase8 ? 'Approved' : 'Pending'}`, 10, true, [15, 118, 110]);
  addLine(`Score: ${totals.total}/100 (Part 1 Metrics ${totals.metricLiteracyPoints}/20 · Part 2 Logs ${totals.perfObservabilityMcqPoints}/10 · Part 3 Eval ${totals.modelEvalMcqPoints}/10 · Part 4 Econ ${totals.unitEconMcqPoints}/10 · Part 5 Opt ${totals.optimizationMcqPoints}/10 · Q26 Eval/Logs ${totals.q26Points}/20 · Q27 Econ ${totals.q27Points}/10 · Q28 Backlog/Exp ${totals.q28Points}/10)`, 9, false, [51, 65, 85]);
  y += 8;

  addLine('1. Simulated Pilot Baseline vs Actual Results', 12, true, [6, 78, 59]);
  for (const m of PHASE7_PILOT_METRICS) {
    addLine(`- ${m.metric}: Before ${m.before} | Pilot ${m.pilot} | Target ${m.target} (${m.status})`, 9);
  }
  y += 6;

  addLine('2. AI Evaluation Dataset Results (30 Synthetic Cases)', 12, true, [6, 78, 59]);
  addLine(`Evaluated: ${evalM.evaluated}/${evalM.totalCases} | Matches: ${evalM.matches} | Mismatches: ${evalM.mismatches} | Measured Accuracy: ${evalM.accuracyPct}%`);
  addLine('Note: Simulated dataset evaluation is separate from externally verified live n8n executions.', 9);
  addLine(PHASE7_SOP_RECONCILIATION_NOTE, 8.5, true, [146, 64, 14]);
  y += 6;

  addLine('3. Unit Economics & Business Value (Illustrative)', 12, true, [6, 78, 59]);
  addLine(`Volume: ${s.econInputs.monthlyVolume}/mo | Total Cost/Complaint: $${econ.costPerComplaint.toFixed(2)} | Monthly Op Cost: $${econ.newMonthlyOpCost.toLocaleString()}`);
  addLine(`Monthly Savings: $${econ.monthlySavings.toLocaleString()} | Annualized: $${econ.annualizedSavings.toLocaleString()} | Payback: ${Number.isFinite(econ.paybackMonths) ? `${econ.paybackMonths.toFixed(1)} mo` : 'N/A'} | ROI: ${econ.roiPct.toFixed(1)}%`);
  addLine(`Capacity vs Realized Cash Note: ${s.econInputs.capacityVsCashNote || 'Not provided'}`);
  y += 6;

  addLine('4. Optimization Backlog, Experiment & Stakeholder Recommendation', 12, true, [6, 78, 59]);
  addLine(`Selected Backlog IDs: ${s.selectedBacklogIds.join(', ') || 'None'}`);
  addLine(`Experiment Config: ${s.selectedExperimentConfig || 'None'} | Hypothesis: ${s.experimentDesign.hypothesis || '—'}`);
  addLine(`Expansion Decision: ${s.stakeholderComm.expandPilotDecision || 'Pending'} | Recommendation: ${s.stakeholderComm.recommendedImprovements || '—'}`);

  const safeName = learnerName.replace(/[^a-z0-9]+/gi, '_');
  doc.save(`Northstar_Bank_AI_Performance_Business_Impact_Report_${safeName}.pdf`);
}
