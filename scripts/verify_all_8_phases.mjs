import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';

const repoRoot = process.cwd();
const lsMap = new Map();

globalThis.document = {
  title: '8-Phase Verify',
  visibilityState: 'visible',
  cookie: '',
  addEventListener: () => {},
  removeEventListener: () => {},
};
globalThis.window = {
  location: {
    hostname: 'localhost',
    protocol: 'http:',
    pathname: '/northstar/office',
    search: '',
    hash: '',
    href: 'http://localhost:5195/northstar/office',
    origin: 'http://localhost:5195',
  },
  localStorage: {
    get length() {
      return lsMap.size;
    },
    key: (i) => Array.from(lsMap.keys())[i] ?? null,
    getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null),
    setItem: (k, v) => lsMap.set(k, String(v)),
    removeItem: (k) => lsMap.delete(k),
    clear: () => lsMap.clear(),
  },
  sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  history: { replaceState: () => {}, pushState: () => {} },
  addEventListener: () => {},
  removeEventListener: () => {},
};

const vite = await createServer({
  root: repoRoot,
  envDir: os.tmpdir(),
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const cfg = await vite.ssrLoadModule('/src/config/northstarConfig.ts');
  const layout = await vite.ssrLoadModule('/src/company-data/northstarLayout.ts');
  const missions = await vite.ssrLoadModule('/src/dialogue/northstarMissions.ts');
  const simStore = await vite.ssrLoadModule('/src/store/useSimulationStore.ts');

  const d1 = await vite.ssrLoadModule('/src/data/northstarPhase1Data.ts');
  const d2 = await vite.ssrLoadModule('/src/data/northstarPhase2Data.ts');
  const d3 = await vite.ssrLoadModule('/src/data/northstarPhase3Data.ts');
  const d4 = await vite.ssrLoadModule('/src/data/northstarPhase4Data.ts');
  const d5 = await vite.ssrLoadModule('/src/data/northstarPhase5Data.ts');
  const d6 = await vite.ssrLoadModule('/src/data/northstarPhase6Data.ts');
  const d7 = await vite.ssrLoadModule('/src/data/northstarPhase7Data.ts');
  const d8 = await vite.ssrLoadModule('/src/data/northstarPhase8Data.ts');

  const s3 = await vite.ssrLoadModule('/src/store/useNorthstarPhase3Store.ts');
  const s4 = await vite.ssrLoadModule('/src/store/useNorthstarPhase4Store.ts');
  const s5 = await vite.ssrLoadModule('/src/store/useNorthstarPhase5Store.ts');
  const s6 = await vite.ssrLoadModule('/src/store/useNorthstarPhase6Store.ts');
  const s7 = await vite.ssrLoadModule('/src/store/useNorthstarPhase7Store.ts');
  const s8 = await vite.ssrLoadModule('/src/store/useNorthstarPhase8Store.ts');

  // 1. Exact item counts & 800-mark totals across ALL 8 phases
  const sum = (arr, k = 'points') => arr.reduce((a, b) => a + (b[k] ?? b.points ?? 0), 0);
  const p1Mcqs = [...d1.PHASE1_MCQS, ...d1.PHASE1_DECISIONS];
  const p1Pract = d1.PHASE1_SHORT_ANSWERS;
  const p2Mcqs = [...d2.PHASE2_MCQS, ...d2.PHASE2_DECISIONS];
  const p2Pract = d2.PHASE2_CHARTER_BLOCKS;
  const p3Mcqs = [...d3.PHASE3_MCQS, ...d3.PHASE3_DECISIONS];
  const p3Pract = d3.PHASE3_REPORT_BLOCKS;

  const matrix = [
    { phase: 1, mcqs: p1Mcqs, pract: p1Pract, mcqTarget: 21, practTarget: 3, mcqPtsTarget: 94, practPtsTarget: 6 },
    { phase: 2, mcqs: p2Mcqs, pract: p2Pract, mcqTarget: 27, practTarget: 3, mcqPtsTarget: 60, practPtsTarget: 40 },
    { phase: 3, mcqs: p3Mcqs, pract: p3Pract, mcqTarget: 27, practTarget: 3, mcqPtsTarget: 70, practPtsTarget: 30 },
    { phase: 4, mcqs: d4.PHASE4_MCQS, pract: d4.PHASE4_PRACTICALS, mcqTarget: 30, practTarget: 3, mcqPtsTarget: 62, practPtsTarget: 38 },
    { phase: 5, mcqs: d5.PHASE5_MCQS, pract: d5.PHASE5_PRACTICALS, mcqTarget: 24, practTarget: 3, mcqPtsTarget: 61, practPtsTarget: 39 },
    { phase: 6, mcqs: d6.PHASE6_MCQS, pract: d6.PHASE6_PRACTICALS, mcqTarget: 24, practTarget: 3, mcqPtsTarget: 62, practPtsTarget: 38 },
    { phase: 7, mcqs: d7.PHASE7_MCQS, pract: d7.PHASE7_PRACTICALS, mcqTarget: 25, practTarget: 3, mcqPtsTarget: 60, practPtsTarget: 40 },
    { phase: 8, mcqs: d8.PHASE8_MCQS, pract: d8.PHASE8_PRACTICALS, mcqTarget: 24, practTarget: 3, mcqPtsTarget: 44, practPtsTarget: 56 },
  ];

  let totalMcqs = 0;
  let totalPract = 0;
  let totalMarks = 0;
  for (const row of matrix) {
    assert.equal(row.mcqs.length, row.mcqTarget, `P${row.phase} MCQ count`);
    assert.equal(row.pract.length, row.practTarget, `P${row.phase} practical count`);
    const mp = sum(row.mcqs, 'points');
    const pp = sum(row.pract, 'maxPoints');
    assert.equal(mp, row.mcqPtsTarget, `P${row.phase} MCQ marks: got ${mp}`);
    assert.equal(pp, row.practPtsTarget, `P${row.phase} practical marks: got ${pp}`);
    assert.equal(mp + pp, 100, `P${row.phase} total marks = 100`);
    totalMcqs += row.mcqs.length;
    totalPract += row.pract.length;
    totalMarks += mp + pp;
  }
  assert.equal(totalMcqs, 202, 'Total MCQs across 8 phases = 202');
  assert.equal(totalPract, 24, 'Total practicals across 8 phases = 24');
  assert.equal(totalMarks, 800, 'Total marks across 8 phases = 800');

  // 2. Exact Master Guide answer keys for Phases 4–8 + 4 optionExplanations per item
  assert.deepEqual(d4.PHASE4_MCQS.map((q) => q.correct), [
    'B','D','A','C','B','D','C','A','D',
    'A','C','B','D','C','A','D','B','C',
    'D','A','C','B','D','A',
    'A','C','B','D','A','C',
  ]);
  assert.deepEqual(d5.PHASE5_MCQS.map((q) => q.correct), [
    'B','C','A','C','C','A','C','D',
    'B','C','D','A','C','A','B','D',
    'B','C','A','D','A',
    'B','C','D',
  ]);
  assert.deepEqual(d6.PHASE6_MCQS.map((q) => q.correct), [
    'B','C','A','D','B',
    'C','A','D','B','A',
    'C','B','A','C','D',
    'A','C','B','D','A',
    'B','C','D','A',
  ]);
  assert.deepEqual(d7.PHASE7_MCQS.map((q) => q.correct), [
    'B','A','C','D','B',
    'A','C','B','C','D',
    'B','C','A','D','B',
    'A','C','B','D','B',
    'C','A','D','B','C',
  ]);
  assert.deepEqual(d8.PHASE8_MCQS.map((q) => q.correct), [
    'B','B','C','D',
    'B','C','A','D',
    'B','C','A','C',
    'D','A','C','B',
    'C','A','D','B',
    'B','C','D','A',
  ]);

  for (const list of [d4.PHASE4_MCQS, d5.PHASE5_MCQS, d6.PHASE6_MCQS, d7.PHASE7_MCQS, d8.PHASE8_MCQS]) {
    for (const q of list) {
      for (const k of ['A', 'B', 'C', 'D']) {
        assert.ok(q.optionExplanations?.[k]?.trim().length > 8, `${q.id} option ${k} rationale missing`);
      }
    }
  }

  // 3. P0/P1 Content, Layout & Config checks
  const kavita = layout.NORTHSTAR_CHARACTERS.find((c) => c.id === 'rahul');
  assert.equal(kavita?.zoneId, 'presentation_room', 'Kavita Desai must reside in Client Room (presentation_room)');
  const cmp105 = missions.NORTHSTAR_SAMPLE_COMPLAINTS.find((c) => c.id === 'CMP-105');
  assert.equal(cmp105?.route, 'Safe, mood upset not angry', 'CMP-105 route must match Brief');
  const p3Choices = missions.NORTHSTAR_NODES.ns_phase3_models.choices;
  assert.equal(p3Choices.find((c) => c.id === 'ns_cheapest_model')?.nextNodeId, 'ns_chaos_wrong_routing');
  assert.equal(p3Choices.find((c) => c.id === 'ns_right_sized_models')?.nextNodeId, undefined);
  assert.equal(p3Choices.find((c) => c.id === 'ns_biggest_model_all')?.nextNodeId, undefined);
  assert.equal(cfg.NORTHSTAR_KPI_START.pricePerComplaint, 12);
  assert.equal(cfg.NORTHSTAR_KPI_START.deliveryMargin, 22);
  assert.equal(cfg.NORTHSTAR_KPI_START.trust, 60);

  // 4. P0 Store Input Gates (5-line post-mortem & 80-word defense)
  simStore.useSimulationStore.getState().selectProject('northstar');
  simStore.useSimulationStore.setState({ pilotHalted: true, postMortemNotes: '' });
  simStore.useSimulationStore.getState().savePostMortemAndReplay('line 1\nline 2\nline 3\nline 4\n   ');
  assert.equal(simStore.useSimulationStore.getState().pilotHalted, true, '<5 non-empty lines must NOT clear pilotHalted');
  simStore.useSimulationStore.getState().savePostMortemAndReplay('1. A\n2. B\n3. C\n4. D\n5. E');
  assert.equal(simStore.useSimulationStore.getState().pilotHalted, false, '5 non-empty lines clears pilotHalted into practice');
  assert.equal(simStore.useSimulationStore.getState().runMode, 'practice');

  simStore.useSimulationStore.setState({ boardroomDefense: '' });
  simStore.useSimulationStore.getState().submitBoardroomDefense('Renew smaller', 'too short defense');
  assert.equal(simStore.useSimulationStore.getState().boardroomDefense, '', '<80 words must be rejected in store');
  const eightyWords = Array.from({ length: 80 }, (_, i) => `word${i + 1}`).join(' ');
  simStore.useSimulationStore.getState().submitBoardroomDefense('Renew smaller', eightyWords);
  assert.equal(simStore.useSimulationStore.getState().boardroomDefense, eightyWords, '80 words accepted in store');

  // 5. Phase 4 Notification vs Customer Notification bypass regression tests
  const directBypass = s4.validateWorkflowGraph(
    [
      { id: 't', type: 'Complaint Trigger', x: 0, y: 0 },
      { id: 'n', type: 'Notification', x: 100, y: 0 },
    ],
    [{ id: 'e1', fromId: 't', toId: 'n', conditionLabel: 'direct' }]
  );
  assert.equal(directBypass.hasBypassRisk, true);
  assert.equal(directBypass.valid, false);

  const indirectBypass = s4.validateWorkflowGraph(
    [
      { id: 't', type: 'Complaint Trigger', x: 0, y: 0 },
      { id: 'v', type: 'Data Validation', x: 100, y: 0 },
      { id: 'a', type: 'API Request', x: 200, y: 0 },
      { id: 'k', type: 'Knowledge Retrieval', x: 300, y: 0 },
      { id: 'b', type: 'Conditional Branch', x: 400, y: 0 },
      { id: 'h', type: 'Human Approval', x: 500, y: 100 },
      { id: 'r', type: 'Response Generator', x: 500, y: 0 },
      { id: 'n', type: 'Notification', x: 600, y: 0 },
      { id: 'er', type: 'Error Handler', x: 200, y: 100 },
      { id: 'au', type: 'Audit Log', x: 600, y: 100 },
    ],
    [
      { id: 'e1', fromId: 't', toId: 'v', conditionLabel: '' },
      { id: 'e2', fromId: 'v', toId: 'a', conditionLabel: '' },
      { id: 'e3', fromId: 'v', toId: 'er', conditionLabel: 'err' },
      { id: 'e4', fromId: 'a', toId: 'k', conditionLabel: '' },
      { id: 'e5', fromId: 'k', toId: 'b', conditionLabel: '' },
      { id: 'e6', fromId: 'b', toId: 'h', conditionLabel: 'fraud' },
      { id: 'e7', fromId: 'b', toId: 'r', conditionLabel: 'routine' },
      { id: 'e8', fromId: 'r', toId: 'n', conditionLabel: 'bypass!' },
      { id: 'e9', fromId: 'h', toId: 'au', conditionLabel: '' },
    ]
  );
  assert.equal(indirectBypass.hasBypassRisk, true);
  assert.equal(indirectBypass.valid, false);

  const legacyBypass = s4.validateWorkflowGraph(
    [
      { id: 't', type: 'Complaint Trigger', x: 0, y: 0 },
      { id: 'n', type: 'Customer Notification', x: 100, y: 0 },
    ],
    [{ id: 'e1', fromId: 't', toId: 'n', conditionLabel: 'legacy' }]
  );
  assert.equal(legacyBypass.hasBypassRisk, true);

  const safeGraph = s4.validateWorkflowGraph(
    [
      { id: 't', type: 'Complaint Trigger', x: 0, y: 0 },
      { id: 'v', type: 'Data Validation', x: 100, y: 0 },
      { id: 'er', type: 'Error Handler', x: 100, y: 100 },
      { id: 'a', type: 'API Request', x: 200, y: 0 },
      { id: 'k', type: 'Knowledge Retrieval', x: 300, y: 0 },
      { id: 'b', type: 'Conditional Branch', x: 400, y: 0 },
      { id: 'ai', type: 'AI Reasoning', x: 450, y: 50 },
      { id: 'h', type: 'Human Approval', x: 500, y: 0 },
      { id: 'n', type: 'Notification', x: 600, y: 0 },
      { id: 'au', type: 'Audit Log', x: 700, y: 0 },
    ],
    [
      { id: 'e1', fromId: 't', toId: 'v', conditionLabel: '' },
      { id: 'e2', fromId: 'v', toId: 'er', conditionLabel: 'invalid' },
      { id: 'e3', fromId: 'v', toId: 'a', conditionLabel: 'ok' },
      { id: 'e4', fromId: 'a', toId: 'k', conditionLabel: '' },
      { id: 'e5', fromId: 'k', toId: 'b', conditionLabel: '' },
      { id: 'e6', fromId: 'b', toId: 'ai', conditionLabel: 'complex' },
      { id: 'e7', fromId: 'ai', toId: 'h', conditionLabel: '' },
      { id: 'e8', fromId: 'h', toId: 'n', conditionLabel: 'approved' },
      { id: 'e9', fromId: 'n', toId: 'au', conditionLabel: '' },
    ]
  );
  assert.equal(safeGraph.hasBypassRisk, false);
  assert.equal(safeGraph.valid, true, JSON.stringify(safeGraph.failedRules));

  // 6. Phase 5 critical gate & 92+8 split
  const p5 = s5.useNorthstarPhase5Store.getState();
  p5.resetPhase5();
  p5.uploadN8nJson(JSON.stringify(d5.SAMPLE_VALID_N8N_WORKFLOW));
  const p5t = s5.computePhase5Totals(s5.useNorthstarPhase5Store.getState());
  assert.equal(p5t.pendingInstructorMarks, 8);
  assert.ok(p5t.provisionalTotal <= 92);
  assert.equal(p5.submitUatPackage(), 'Not approved — critical requirements unresolved');

  // 7. Phase 7 reconciliation & Version X trap block
  assert.equal(d7.PHASE7_EVAL_DATASET.length, 30);
  assert.equal(d7.PHASE7_EXECUTION_LOGS.length, 6);
  assert.ok(d7.PHASE7_EVAL_DATASET[22].reconciliationFlag);
  assert.ok(d7.PHASE7_EVAL_DATASET[25].reconciliationFlag);
  assert.ok(d7.PHASE7_SOP_RECONCILIATION_NOTE.includes('SOP-FRD-901') && d7.PHASE7_SOP_RECONCILIATION_NOTE.includes('EV-23'));
  const p7 = s7.useNorthstarPhase7Store.getState();
  p7.resetPhase7();
  p7.setExperimentConfig('version_unsafe');
  assert.notEqual(s7.useNorthstarPhase7Store.getState().selectedExperimentConfig, 'version_unsafe');

  // 8. Phase 8 AI Foundation verified credit & practice vs graded payload
  s3.useNorthstarPhase3Store.getState().resetPhase3();
  const wrongQ = d3.PHASE3_MCQS[0];
  const wrongPick = ['A', 'B', 'C', 'D'].find((k) => k !== wrongQ.correct);
  s3.useNorthstarPhase3Store.getState().submitMcq(wrongQ.id, wrongPick);
  const p8WrongAss = s8.computeNorthstarFinalAssessment('Test Learner');
  assert.equal(p8WrongAss.certification_competencies['AI Foundation'], 0, 'Wrong P3 MCQ must NOT grant AI Foundation credit');
  s3.useNorthstarPhase3Store.getState().submitMcq(wrongQ.id, wrongQ.correct);
  const p8RightAss = s8.computeNorthstarFinalAssessment('Test Learner');
  assert.equal(p8RightAss.certification_competencies['AI Foundation'], 25, 'Verified correct P3 MCQ grants 25% AI Foundation');

  const p8 = s8.useNorthstarPhase8Store.getState();
  p8.resetPhase8();
  const p8EnteredPractice = p8.enterPhase8(true);
  assert.equal(p8EnteredPractice.practiceMode, true);
  const practiceAss = s8.computeNorthstarFinalAssessment('Test Learner');
  assert.equal(practiceAss.lmsPayload.run_mode, 'practice');
  assert.equal(practiceAss.lmsPayload.verified_marks, 0);
  assert.equal(practiceAss.lmsPayload.maximum_marks, 800);

  // 9. Sequential gating check across P4–P8 (cannot skip via unlockScene)
  const p4 = s4.useNorthstarPhase4Store.getState();
  p4.resetPhase4();
  p4.unlockScene(9);
  assert.ok(!s4.useNorthstarPhase4Store.getState().unlockedScenes.includes(9));
  p5.resetPhase5();
  p5.unlockScene(10);
  assert.ok(!s5.useNorthstarPhase5Store.getState().unlockedScenes.includes(10));
  const p6 = s6.useNorthstarPhase6Store.getState();
  p6.resetPhase6();
  p6.unlockScene(8);
  assert.ok(!s6.useNorthstarPhase6Store.getState().unlockedScenes.includes(8));
  p7.resetPhase7();
  p7.unlockScene(9);
  assert.ok(!s7.useNorthstarPhase7Store.getState().unlockedScenes.includes(9));
  p8.resetPhase8();
  p8.unlockScene(9);
  assert.ok(!s8.useNorthstarPhase8Store.getState().unlockedScenes.includes(9));

  console.log('ALL_8_PHASES_VERIFICATION_PASSED', {
    totalMcqs,
    totalPract,
    totalMarks,
    p0Gates: 'PASS (5-line post-mortem & 80-word defense)',
    p1Alignment: 'PASS (Kavita Client Room, CMP-105, P3 cheapest-only Chaos #2, KPI config)',
    p4BypassChecks: {
      directBypass: directBypass.hasBypassRisk,
      indirectBypass: indirectBypass.hasBypassRisk,
      legacyBypass: legacyBypass.hasBypassRisk,
      safeGraphValid: safeGraph.valid,
    },
    p5Split: { provisionalTotal: p5t.provisionalTotal, pendingInstructorMarks: p5t.pendingInstructorMarks },
    p8AiFoundation: { wrongMcq: 0, rightMcq: 25 },
    p8PracticePayload: {
      run_mode: practiceAss.lmsPayload.run_mode,
      verified_marks: practiceAss.lmsPayload.verified_marks,
      provisional_marks: practiceAss.lmsPayload.provisional_marks,
      maximum_marks: practiceAss.lmsPayload.maximum_marks,
    },
    repoDir: path.basename(repoRoot),
  });
} finally {
  await vite.close();
}
process.exit(0);
