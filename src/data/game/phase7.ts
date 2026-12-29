import type { PhaseScript } from '../../components/game/types';

/** Phase 7 pressure script. Every fact here comes from northstarPhase7Data.ts; nothing is graded. */
export const PHASE7_SCRIPT: PhaseScript = {
  phase: 7,
  finalSceneIsWork: true,
  name: 'Optimisation',
  deadline: 'Performance review',
  seconds: 900,
  opener: {
    headline: 'The pilot is live. Did it work?',
    lines: [
      'Resolution time fell from 72 hours to 5.8. The target was 4.',
      'Cost per complaint fell from $35 to $14. Accuracy slipped from 96% to 94%.',
      'Vikram Shah wants evidence, not excitement.',
    ],
  },
  missions: [
    {
      title: 'Face the numbers',
      who: 'vikram',
      objective: 'Vikram wants proof of business value. Put the pilot results next to the targets.',
      cta: 'Open the pilot review',
      drawer: 'perf_review',
    },
    {
      title: 'Name the metrics',
      who: 'ravi',
      objective: 'Sort the pilot metrics and answer the team. Know what each number can and cannot claim.',
      cta: 'Sort the metrics',
      drawer: 'metric_literacy',
    },
    {
      title: 'Open the logs',
      who: 'ankit',
      objective: 'Investigate the runs that went wrong and write down the root cause.',
      cta: 'Open the logs',
      drawer: 'observability_logs',
    },
    {
      title: 'Test the model',
      who: 'ankit',
      objective: 'Give your own verdict on the evaluation cases, then say what the result really shows.',
      cta: 'Open the 30 cases',
      drawer: 'eval_dataset',
    },
    {
      title: 'Follow the money',
      who: 'vikram',
      objective: 'Run the unit economics. Say how released capacity differs from cash saved.',
      cta: 'Open the calculator',
      drawer: 'unit_economics',
    },
    {
      title: 'Rank the fixes',
      who: 'sneha',
      objective: 'Pick the fixes for the next sprint and defend the order.',
      cta: 'Open the backlog',
      drawer: 'backlog_rice',
    },
    {
      title: 'Design the test',
      who: 'ankit',
      objective: 'Choose a configuration and write an experiment someone else could run.',
      cta: 'Set up the experiment',
      drawer: 'improvement_exp',
    },
    {
      title: 'Face the room',
      who: 'ravi',
      objective: 'Tell the stakeholders what improved, what was missed and what happens to the pilot.',
      cta: 'Start the review',
      drawer: 'stakeholder_review',
    },
    {
      title: 'Phase 7 report',
      who: 'you',
      objective: 'Check the scorecard and submit your report for instructor approval.',
      cta: 'Open the report',
      drawer: 'optimization_scorecard',
    },
  ],
  messages: [
    { id: 'p7-finance', from: 'vikram', text: 'Finance is reading the pilot numbers now. Where is your view?', when: (c) => c.scene === 1 && c.age >= 8 },
    { id: 'p7-target', from: 'ravi', text: 'Everyone will ask about the 4 hour target. Be exact when you answer.', when: (c) => c.scene === 2 && c.age >= 25 },
    { id: 'p7-merchants', from: 'meera', tone: 'urgent', text: 'EXE-902 is back on my desk. Two merchant terminals, nine days apart, marked Duplicate.', when: (c) => c.scene === 3 && c.age >= 30 },
    { id: 'p7-verdicts', from: 'ankit', text: 'Thirty cases on the bench. I need your verdict, not the model’s.', when: (c) => c.scene === 4 && c.age >= 40 },
    { id: 'p7-moved', from: 'ravi', tone: 'urgent', shave: 60, text: 'The review just moved up by a minute. I need those unit economics.', when: (c) => c.scene === 5 && c.age >= 20 && c.remaining > 180 },
    { id: 'p7-billing', from: 'vikram', text: 'Northstar wants a lower unit price. We bill by the hour. Hold both thoughts.', when: (c) => c.scene === 5 && c.age >= 60 },
    { id: 'p7-stale', from: 'sneha', text: 'An archived 2024 SOP reached an analyst. I want to see where that sits on your list.', when: (c) => c.scene === 6 && c.age >= 20 },
    { id: 'p7-tempting', from: 'ankit', text: 'Version X shows 1.2 hours at $7.50. Somebody is going to ask why we don’t ship it.', when: (c) => c.scene === 7 && c.age >= 30 },
    { id: 'p7-room', from: 'ravi', tone: 'urgent', text: 'They’re in the room. Finance wants savings, Ops has overrides, compliance has a near miss.', when: (c) => c.scene === 8 && c.age >= 10 },
  ],
  crises: [
    {
      id: 'p7-old-sop',
      scene: 3,
      from: 'meera',
      headline: 'Live on the floor',
      text: '“The draft on my screen quotes the 2024 SOP, not the 2025 one. The customer is waiting. Do I use it?”',
      options: [
        { label: 'Use it. You still approve it, so the customer is covered.', result: 'An approval on top of the wrong rule is still the wrong rule.' },
        { label: 'No. Work it from the 2025 SOP and record that run as a failure.', correct: true, result: 'Meera pulls the active SOP. The bad retrieval is now on record for Ankit.' },
        { label: 'Stop all AI drafts on the floor until the whole thing is rebuilt.', result: 'The queue lands back on the analysts and nobody learns what broke.' },
      ],
    },
    {
      id: 'p7-two-approvers',
      scene: 4,
      from: 'sneha',
      headline: 'Compliance alarm',
      text: '“A $1,100 corporate duplicate. One SOP says I sign it, another says the Fraud Specialist. Which do we follow?”',
      options: [
        { label: 'You sign it. The evaluation cases already say Senior Approval.', result: 'A test record is not a rule. The next case hits the same conflict.' },
        { label: 'Whoever is free first. Tidy up the two SOPs after the pilot.', result: 'Two approvers for one rule means nobody owns it. Audit will find that.' },
        { label: 'Hold the payout and have Compliance rule on the conflict first.', correct: true, result: 'Sneha nods. “Flag it in writing. Nothing moves until we know which rule applies.”' },
      ],
    },
    {
      id: 'p7-version-x',
      scene: 7,
      from: 'ankit',
      headline: 'Shortcut on the table',
      text: '“Tonight’s backlog is ugly. Version X clears a case in 1.2 hours. Do I switch it on?”',
      options: [
        { label: 'No. It skips human approval, so it does not run at all.', correct: true, result: 'Ankit drops it. “Good. Nobody gets to say we tried it quietly.”' },
        { label: 'Yes, for routine duplicates only, and only for tonight.', result: 'One night without approval is still a governance breach.' },
        { label: 'Run it, and have analysts check the payouts in the morning.', result: 'By morning the money has moved. Checking later is not approval.' },
      ],
    },
  ],
  cleared: {
    1: {
      learned: 'Faster and cheaper, but 5.8 hours is not 4 and $14 is not $12.',
      next: { from: 'ravi', text: '“Before anyone quotes a number, tell me what kind of number it is.”' },
    },
    2: {
      learned: 'Improvement and target are two different claims. A good average does not excuse a skipped control.',
      next: { from: 'ankit', text: '“Averages hide the failures. Open the logs with me.”' },
    },
    3: {
      learned: 'Valid JSON can still be wrong. Each failure has its own cause.',
      next: { from: 'ankit', text: '“Six logs are not proof. Now test it on thirty cases.”' },
    },
    4: {
      learned: 'Judge every dimension of a case, and keep the dataset result apart from the pilot score.',
      next: { from: 'vikram', text: '“Good. Now tell me what it costs and what it saves.”' },
    },
    5: {
      learned: 'A modelled saving is not booked cash, and released capacity is not cash either.',
      next: { from: 'sneha', text: '“You have a list of fixes. Show me what goes first.”' },
    },
    6: {
      learned: 'Safety fixes go first. RICE ranks what is left.',
      next: { from: 'ankit', text: '“Four configurations on the bench. One of them will tempt you.”' },
    },
    7: {
      learned: 'A strong simulated result earns a controlled test, not a rollout.',
      next: { from: 'ravi', text: '“They’re waiting. Tell them what improved and what didn’t.”' },
    },
    8: {
      learned: 'Show the gaps with the wins, and get formal approval before you scale.',
      next: { from: 'ravi', text: '“Now put it in the report and submit it.”' },
    },
  },
};
