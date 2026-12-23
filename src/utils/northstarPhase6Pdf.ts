import { jsPDF } from 'jspdf';
import { PHASE6_READINESS_ITEMS } from '../data/northstarPhase6Data';
import {
  NorthstarPhase6State,
  computePhase6Totals,
  computeReadinessSummary,
} from '../store/useNorthstarPhase6Store';

export function downloadNorthstarPhase6Pdf(
  learnerName: string,
  s: NorthstarPhase6State
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const totals = computePhase6Totals(s);
  const readiness = computeReadinessSummary(s.readinessStates);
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

  addLine('Northstar Bank — Deployment & Change Management Plan', 15, true, [6, 78, 59]);
  addLine(`Prepared by: ${learnerName} (AI-Native PM, Sahyadri Tech)`, 10, false, [71, 85, 105]);
  addLine(`Mode: ${s.practiceMode ? 'Practice Mode (Prior Phase Unapproved)' : 'Graded Mode'} · Outcome: ${s.phase6Outcome}`, 10, true, [15, 118, 110]);
  addLine(`Score: ${totals.total}/100 (Part 1 Deploy ${totals.deployJudgmentPoints}/20 · Part 2 Strategy ${totals.deployStrategyMcqPoints}/10 · Part 3 Readiness ${totals.readinessMcqPoints}/10 · Part 4 Change ${totals.changeTrainingMcqPoints}/10 · Part 5 Incident ${totals.incidentMcqPoints}/12 · Q25 Planner ${totals.q25Points}/20 · Q26 Change/Train ${totals.q26Points}/10 · Q27 Incident ${totals.q27Points}/8)`, 9, false, [51, 65, 85]);
  y += 8;

  addLine('1. Deployment Strategy', 12, true, [6, 78, 59]);
  addLine(`Selected Approach: ${s.selectedDeployOption || 'Not selected'}`, 10, true);
  addLine(`Justification: ${s.deployJustification || 'Not provided'}`);
  addLine(`Pilot Scope: ${s.deployStrategy.pilotScope || '—'} | Eligible: ${s.deployStrategy.eligibleCategories || '—'}`);
  addLine(`Analysts: ${s.deployStrategy.participatingAnalysts || '—'} | Duration: ${s.deployStrategy.pilotDuration || '—'}`);
  addLine(`Expansion Criteria: ${s.deployStrategy.expansionCriteria || '—'}`);
  addLine(`Stop Conditions: ${s.deployStrategy.stopConditions || '—'} | Rollback: ${s.deployStrategy.rollbackTriggers || '—'}`);
  y += 6;

  addLine(`2. Operational Readiness Review (${readiness.label})`, 12, true, [6, 78, 59]);
  for (const item of PHASE6_READINESS_ITEMS) {
    const st = s.readinessStates[item.id];
    addLine(`- ${item.label}: ${st?.status || 'Unassessed'}${st?.note ? ` (${st.note})` : ''}`, 9);
  }
  y += 6;

  addLine('3. Organizational Change Management & Training Plan', 12, true, [6, 78, 59]);
  addLine(`Stakeholder Concerns: ${s.changePlan.stakeholderConcerns || '—'}`);
  addLine(`Communication Strategy: ${s.changePlan.communicationStrategy || '—'}`);
  addLine(`Revised Responsibilities: ${s.changePlan.revisedResponsibilities || '—'}`);
  addLine(`Training Objectives: ${s.trainingPlan.learningObjectives || '—'} | Competency: ${s.trainingPlan.competencyAssessment || '—'}`);
  y += 6;

  addLine('4. Pilot Rollout & Incident Response Plan', 12, true, [6, 78, 59]);
  addLine(`Illustrative Pilot: ${s.pilotConfig.analystCount} analysts, ${s.pilotConfig.complaintVolume} complaints, ${s.pilotConfig.durationWeeks} weeks (Simulated run: ${s.simulatedPilotRun ? 'Completed' : 'Not Run'})`);
  addLine(`Incident Description: ${s.incidentReport.description || '—'} | Severity: ${s.incidentReport.severity || '—'} | Action: ${s.incidentReport.operationalAction || '—'}`);
  addLine(`Containment & Retest: ${s.incidentReport.immediateContainment || '—'} / ${s.incidentReport.retestRequirements || '—'}`);

  const safeName = learnerName.replace(/[^a-z0-9]+/gi, '_');
  doc.save(`Northstar_Bank_Deployment_Change_Management_Plan_${safeName}.pdf`);
}
