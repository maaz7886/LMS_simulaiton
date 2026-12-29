import type { PhaseScript } from '../../components/game/types';

/**
 * Phase 8 pressure layer: the closing boardroom review. Facts and figures come from
 * northstarPhase8Data. Atmosphere only: nothing here scores or gates anything.
 */
export const PHASE8_SCRIPT: PhaseScript = {
  phase: 8,
  finalSceneIsWork: true,
  name: 'Closure',
  deadline: 'Boardroom review',
  seconds: 900,
  opener: {
    headline: 'The board wants to know what it paid for.',
    lines: [
      'Northstar Bank’s 6-month, $4.96M contract has reached its closing review.',
      'A complaint took 72 hours. The pilot took 5.8. The target is 4 or less.',
      'Tell them what is true, hand it over properly, and close the project.',
    ],
  },
  missions: [
    { title: 'Face the room', who: 'ravi', objective: 'Ravi is opening the boardroom review. Hear what closure has to prove.', cta: 'Enter the boardroom', drawer: 'final_review' },
    { title: 'Count the benefits', who: 'anjali', objective: 'Rate four objectives against the pilot evidence and answer Anjali.', cta: 'Open the dashboard', drawer: 'benefits_realization' },
    { title: 'Get it accepted', who: 'sneha', objective: 'Set a sign-off status on six mandatory gates. No evidence, no acceptance.', cta: 'Open acceptance', drawer: 'project_acceptance' },
    { title: 'Hand over the keys', who: 'meera', objective: 'Give each operational area an owner and an artifact. No secrets.', cta: 'Start the handover', drawer: 'op_handover' },
    { title: 'Say what happened', who: 'ankit', objective: 'Write the retrospective: what worked, what broke and what is still unproven.', cta: 'Open retrospective', drawer: 'retrospective' },
    { title: 'Price what comes next', who: 'vikram', objective: 'Compare four commercial models and justify the one you would put forward.', cta: 'Open the models', drawer: 'commercial_review' },
    { title: 'Defend it to the board', who: 'anjali', objective: 'Build the ten slides and answer the board’s five questions.', cta: 'Build the deck', drawer: 'exec_presentation' },
    { title: 'Prove what you can do', who: 'ravi', objective: 'Check your evidence-backed competencies and answer Ravi.', cta: 'See the evidence', drawer: 'competency_dashboard' },
    { title: 'Close the project', who: 'ravi', objective: 'Read the final record, export it and submit the closure.', cta: 'Open the final record', drawer: 'final_completion' },
  ],
  messages: [
    { id: 'p8-board', from: 'anjali', text: 'Show my board what was delivered, not what was planned.', when: (c) => c.scene === 1 && c.age >= 8 },
    { id: 'p8-projection', from: 'anjali', tone: 'urgent', text: 'The board has heard “3.6 hours”. Has that happened, or is it a projection?', when: (c) => c.scene === 2 && c.age >= 12 },
    { id: 'p8-cost', from: 'vikram', text: 'Finance will ask about cost: $35 a complaint by hand, $14 in the pilot.', when: (c) => c.scene === 2 && c.age >= 50 },
    { id: 'p8-gates', from: 'sneha', text: 'All six gates are mandatory. One left without a status holds the whole closure.', when: (c) => c.scene === 3 && c.age >= 35 },
    { id: 'p8-owners', from: 'meera', tone: 'urgent', text: 'Releases, SOP changes, incidents. Who picks each one up after you go?', when: (c) => c.scene === 4 && c.age >= 10 },
    { id: 'p8-sla', from: 'ankit', text: 'Every area in that list has a service level. An SLA with no owner is a wish.', when: (c) => c.scene === 4 && c.age >= 60 },
    { id: 'p8-retro', from: 'meera', text: 'My team will live with the next version. Give us a retrospective we can learn from.', when: (c) => c.scene === 5 && c.age >= 40 },
    { id: 'p8-margin', from: 'vikram', tone: 'urgent', text: 'The contract is $4.96M, time and materials. Fewer hours, smaller bill. What do we offer?', when: (c) => c.scene === 6 && c.age >= 8 },
    { id: 'p8-moved', from: 'ravi', tone: 'urgent', shave: 60, text: 'The board moved up by a minute. I need your slides and your answers.', when: (c) => c.scene === 7 && c.age >= 15 && c.remaining > 180 },
    { id: 'p8-all59', from: 'anjali', text: 'Someone on my board is going to ask about all 59 analysts.', when: (c) => c.scene === 7 && c.age >= 75 },
    { id: 'p8-record', from: 'ravi', text: 'Nearly there. A few questions from me, then we put it on record.', when: (c) => c.scene === 8 && c.age >= 10 },
  ],
  crises: [
    {
      id: 'p8-target-claim',
      scene: 3,
      from: 'anjali',
      headline: 'Client on line 2',
      text: '“Before the board sits: can I announce that we hit the 4-hour target?”',
      options: [
        { label: 'Yes. Version C projects 3.6 hours, so we are there.', result: 'A projection is now a board announcement. The pilot measured 5.8 hours.' },
        { label: 'Not yet. The pilot measured 5.8 hours, and 3.6 is still a projection.', correct: true, result: 'Anjali changes her opening line. She would rather hear it from you than from her auditors.' },
        { label: 'Better to claim no improvement until the target is met.', result: 'You just threw away a real gain from 72 hours to 5.8.' },
      ],
    },
    {
      id: 'p8-secret',
      scene: 5,
      from: 'ankit',
      headline: 'Access blocked',
      text: '“The client’s new engineer is stuck. Can you paste the API secret into the team chat?”',
      options: [
        { label: 'No. Send them to the vault owner to get access properly.', correct: true, result: 'Access is granted and the secret never leaves the vault.' },
        { label: 'Yes, and delete the message once they have copied it.', result: 'Deleting a message does not un-share a secret. It has to be rotated now.' },
        { label: 'Put it in the handover pack behind a password.', result: 'The handover pack now carries a live secret to everyone who receives it.' },
      ],
    },
    {
      id: 'p8-cash',
      scene: 7,
      from: 'vikram',
      headline: 'One money line',
      text: '“The chair wants one number. Can we call the released analyst hours cash saved?”',
      options: [
        { label: 'Yes. Hours released are money saved.', result: 'The first question is which cost actually fell. You have no answer.' },
        { label: 'Leave business value out of the deck altogether.', result: 'A closure deck with no business value reads as if there was none.' },
        { label: 'Call it capacity released. It is cash only when a cost falls.', correct: true, result: 'Vikram nods. “That one I can defend.”' },
      ],
    },
  ],
  cleared: {
    1: { learned: 'Closure has to show what was achieved and whether the project is ready to end.', next: { from: 'anjali', text: '“Start with the benefits. What did we actually get?”' } },
    2: { learned: 'A pilot result, a projection and a target are three different things.', next: { from: 'sneha', text: '“Benefits are in. Now I need the sign-offs, with evidence behind each.”' } },
    3: { learned: 'Acceptance is gate by gate. What is not proven stays open, with a name on it.', next: { from: 'meera', text: '“You leave after the review. My floor doesn’t. Who owns what?”' } },
    4: { learned: 'Named owners and service levels are what keep a system running after you leave.', next: { from: 'ankit', text: '“Before anyone celebrates: what did we get wrong?”' } },
    5: { learned: 'A retrospective earns its place when it says what went wrong and what is unproven.', next: { from: 'vikram', text: '“Now the awkward one. Fewer hours means a smaller bill for us. Sit down.”' } },
    6: { learned: 'Price has to follow how the work is done now, with the risk shared in writing.', next: { from: 'ravi', text: '“The board is seated. Slides and answers. Don’t bluff.”' } },
    7: { learned: 'A claim survives the boardroom when you can point at the evidence behind it.', next: { from: 'ravi', text: '“Good. Before we close, show me what you can actually do.”' } },
    8: { learned: 'Competence is what your evidence shows. Provisional marks are not verified marks.', next: { from: 'ravi', text: '“Last step. Put it on record and submit the closure.”' } },
  },
};
