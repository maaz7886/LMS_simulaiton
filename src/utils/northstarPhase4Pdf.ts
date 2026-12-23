import { jsPDF } from 'jspdf';
import {
  PHASE4_ACCEPTANCE_AREAS,
  PHASE4_AUTONOMY_ACTIVITIES,
  PHASE4_CERTIFICATIONS,
  PHASE4_RACI_DELIVERABLES,
  PHASE4_RACI_ROLES,
} from '../data/northstarPhase4Data';
import {
  NorthstarPhase4State,
  computePhase4Totals,
  validateWorkflowGraph,
} from '../store/useNorthstarPhase4Store';

export function downloadNorthstarPhase4Pdf(state: NorthstarPhase4State, learnerName: string) {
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

  const addLine = (
    text: string,
    fontSize = 9.5,
    bold = false,
    color: [number, number, number] = [23, 33, 28]
  ) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxWidth);
    ensureSpace(lines.length * (fontSize + 3.5) + 5);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize + 3.5) + 3;
  };

  const totals = computePhase4Totals(state);
  const wf = validateWorkflowGraph(state.workflowNodes, state.workflowEdges);
  const p = state.executionPlan;

  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('Northstar Bank — Workflow Design & Execution Plan', margin, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`AIValytics AI-Native PM Program · Project 01 · Phase 4 | PM: ${learnerName}`, margin, 56);
  doc.text(`Sahyadri Tech (Pune) · Generated: ${new Date().toLocaleString()}`, margin, 72);

  y = 106;
  addLine('1. Phase 4 Scorecard Summary', 12.5, true, [6, 78, 59]);
  addLine(
    `Total: ${totals.total}/100 (${totals.band}) | Part 1 Planning/Eng (Q1–Q9): ${totals.planningEngineeringPoints}/20 | Part 2 To-Be/Resp (Q10–Q18): ${totals.toBeRespMcqPoints}/20 | Part 3 Decisions (Q19–Q24): ${totals.decisionsMcqPoints}/10 | Part 4 WBS/RACI/Sched (Q25–Q30): ${totals.wbsRaciMcqPoints}/12 | Practicals Q31–Q33*: ${totals.practicalPoints}/38 (Q31:${totals.q31Points}/10, Q32:${totals.q32Points}/8, Q33:${totals.q33Points}/20)`
  );
  y += 5;

  addLine('2. To-Be Process Map', 12.5, true, [6, 78, 59]);
  if (state.toBeStages.length === 0) addLine('No To-Be stages defined.');
  else {
    state.toBeStages.forEach((st, idx) => {
      addLine(
        `${idx + 1}. [${st.actorType} | ${st.pathType}] ${st.activity} | Owner: ${st.responsible} | Input: ${st.input} -> Output: ${st.output} | Exception: ${st.exceptionHandling} | Approval: ${st.humanApproval}`,
        9
      );
    });
  }
  y += 5;

  addLine('3. Human–AI Responsibility Matrix (Autonomy Levels)', 12.5, true, [6, 78, 59]);
  PHASE4_AUTONOMY_ACTIVITIES.forEach((a) => {
    addLine(`• ${a.label}: ${state.autonomyChoices[a.id] || 'Not assigned'}`, 9);
  });
  y += 5;

  addLine('4. Visual AI Workflow Blueprint', 12.5, true, [6, 78, 59]);
  addLine(`Nodes (${state.workflowNodes.length}): ${state.workflowNodes.map((n) => n.type).join(' -> ') || 'None'}`, 9);
  state.workflowEdges.forEach((e) => {
    const fromT = state.workflowNodes.find((n) => n.id === e.fromId)?.type ?? e.fromId;
    const toT = state.workflowNodes.find((n) => n.id === e.toId)?.type ?? e.toId;
    addLine(`  • ${fromT} --(${e.conditionLabel || 'next'})--> ${toT}`, 8.5);
  });
  addLine(`Validation: ${wf.valid ? 'PASSED' : 'Needs Review'} (${wf.score}/14 pts)`, 9, true);
  y += 5;

  addLine('5. AI Instructions, JSON Output & Safeguards', 12.5, true, [6, 78, 59]);
  addLine(`Role: ${state.aiInstruction.role || '—'} | Task: ${state.aiInstruction.task || '—'}`, 9);
  addLine(`Constraints: ${state.aiInstruction.constraints || '—'}`, 9);
  addLine(`Missing-Info Fallback: ${state.aiInstruction.missingInfoFallback || '—'}`, 9);
  y += 5;

  addLine('6. Work Breakdown Structure (WBS)', 12.5, true, [6, 78, 59]);
  if (state.wbsItems.length === 0) addLine('No WBS items.');
  else state.wbsItems.forEach((w) => addLine(`• [${w.category}] ${w.label}`, 9));
  y += 5;

  addLine('7. RACI Matrix', 12.5, true, [6, 78, 59]);
  PHASE4_RACI_DELIVERABLES.forEach((deliv) => {
    const row = state.raciMatrix[deliv] ?? {};
    const assignments = PHASE4_RACI_ROLES.map((r) => `${r}:${row[r] || '-'}`).join(' | ');
    addLine(`• ${deliv}: ${assignments}`, 8.5);
  });
  y += 5;

  addLine('8. Project Timeline & Dependencies', 12.5, true, [6, 78, 59]);
  if (state.timelineTasks.length === 0) addLine('No timeline tasks.');
  else {
    state.timelineTasks.forEach((t) => {
      addLine(
        `• Day ${t.startDay}–${t.startDay + t.durationDays}: ${t.title} (Owner: ${t.owner}${t.isMilestone ? ' · MILESTONE' : ''})`,
        9
      );
    });
  }
  y += 5;

  addLine('9. Risk Register & Acceptance Criteria', 12.5, true, [6, 78, 59]);
  state.riskRegister.forEach((rk) => {
    addLine(`• ${rk.risk} [P:${rk.probability || '-'} / I:${rk.impact || '-'}] Owner: ${rk.owner || '-'} | Mitigation: ${rk.mitigation}`, 8.5);
  });
  PHASE4_ACCEPTANCE_AREAS.forEach((ac) => {
    if (state.acceptanceCriteria[ac.id]) {
      addLine(`• Acceptance (${ac.label}): ${state.acceptanceCriteria[ac.id]}`, 8.5);
    }
  });
  y += 5;

  addLine(`10. Approved Project Execution Plan (${p.approvalStatus})`, 12.5, true, [6, 78, 59]);
  const planRows: [string, string][] = [
    ['Background', p.projectBackground],
    ['Charter Reference', p.charterReference],
    ['Feasibility Reference', p.feasibilityReference],
    ['Resource Allocation', p.resourceAllocation],
    ['Dependencies', p.dependencies],
    ['Testing Approach', p.testingApproach],
    ['Pilot Scope', p.pilotScope],
    ['Stakeholder Communication Plan', p.communicationPlan],
  ];
  planRows.forEach(([k, v]) => addLine(`• ${k}: ${v || '—'}`, 8.5));
  y += 5;

  addLine('11. Certification Competency Summary (4 Official Certifications)', 12.5, true, [6, 78, 59]);
  PHASE4_CERTIFICATIONS.forEach((c) => addLine(`• ${c.name}: ${c.competencies}`, 9));

  doc.save(`Northstar_Bank_Phase4_Execution_Plan_${learnerName.replace(/\s+/g, '_')}.pdf`);
}
