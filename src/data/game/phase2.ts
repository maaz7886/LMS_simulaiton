import type { PhaseScript } from '../../components/game/types';

/**
 * Phase 2 pressure script: who interrupts, when, and what each mission asks for.
 * Atmosphere only. Nothing here touches scores, gates or what gets saved.
 * Names and figures come from northstarPhase2Data.ts.
 */
export const PHASE2_SCRIPT: PhaseScript = {
  phase: 2,
  name: 'Initiation',
  deadline: 'Charter review',
  seconds: 1500,
  opener: {
    headline: '30 days to keep Northstar.',
    lines: [
      'Northstar Bank wants AI in its complaint handling: lower cost, faster answers, no slip on accuracy or compliance.',
      'A $4.96 million contract with Sahyadri Tech is coming up for renewal.',
      'Ravi has put you in charge. Your first deliverable is a project charter.',
    ],
  },
  missions: [
    { title: 'The ultimatum', who: 'ravi', objective: 'Read Northstar’s email, then tell Ravi what we can honestly commit to.', cta: 'Open the email', drawer: 'client_email' },
    { title: 'Your first deliverable', who: 'ravi', objective: 'Ravi wants to know you understand what a charter is for.', cta: 'Sit with Ravi', drawer: 'ravi_initiation' },
    { title: 'Six voices', who: 'anjali', objective: 'Hear all six stakeholders, then make their priorities fit together.', cta: 'Start the interviews', drawer: 'stakeholder_interview' },
    { title: 'Draw the line', who: 'sneha', objective: 'Settle the problem, the objectives and what stays out of scope.', cta: 'Make the calls', drawer: 'problem_statement' },
    { title: 'Prove it works', who: 'vikram', objective: 'Pick the measures, the risks and the milestones, then judge a draft charter.', cta: 'Open the scorecard', drawer: 'goals_scope_metrics' },
    { title: 'Write the charter', who: 'you', objective: 'Three blocks. Clear boundaries, named owners, people approving what matters.', cta: 'Open the charter', drawer: 'charter_builder' },
    { title: 'Phase 2 report', who: 'ravi', objective: 'See where you stand before feasibility starts.', cta: 'Open the report', drawer: 'phase2_complete' },
  ],
  messages: [
    { id: 'p2-commit', from: 'ravi', text: 'I have to tell leadership something today. What are we committing to?', when: (c) => c.scene === 1 && c.age >= 20 },
    { id: 'p2-credible', from: 'anjali', text: 'We look forward to your proposal. “Credible” is the word we chose.', when: (c) => c.scene === 1 && c.age >= 75 },
    { id: 'p2-delivery', from: 'ravi', text: 'Delivery wants to start already. I need to know where you stand. Be quick.', when: (c) => c.scene === 2 && c.age >= 25 },
    { id: 'p2-billing', from: 'vikram', text: 'We bill $28 an hour. Fewer hours means less revenue. Don’t forget me in there.', when: (c) => c.scene === 3 && c.age >= 30 },
    { id: 'p2-jobs', from: 'meera', tone: 'urgent', text: 'Word is out. My analysts are asking if AI takes their jobs. What do I tell them?', when: (c) => c.scene === 3 && c.age >= 120 },
    { id: 'p2-review-moved', from: 'ravi', tone: 'urgent', shave: 90, text: 'Northstar pulled the review forward. Lock the scope and keep moving.', when: (c) => c.scene === 4 && c.age >= 30 && c.remaining > 300 },
    { id: 'p2-loans', from: 'anjali', text: 'While we’re at it, could the same AI handle loan applications too?', when: (c) => c.scene === 4 && c.age >= 90 },
    { id: 'p2-finance-reads', from: 'vikram', text: 'I’ve seen pilots look great until finance reads them. I’ll be reading.', when: (c) => c.scene === 5 && c.age >= 35 },
    { id: 'p2-compliance-reads', from: 'sneha', text: 'Heads up before this goes to Ravi: compliance reads every line.', when: (c) => c.scene === 5 && c.age >= 110 },
    { id: 'p2-desk', from: 'ravi', text: 'I’ve cleared my desk for your charter. No wish lists.', when: (c) => c.scene === 6 && c.age >= 45 },
    { id: 'p2-client-asks', from: 'anjali', text: 'I hope this charter says more than “we will use AI”.', when: (c) => c.scene === 6 && c.age >= 150 && c.remaining > 60 },
    { id: 'p2-chase', from: 'ravi', tone: 'urgent', text: 'Where is the charter? Send me what you can defend.', when: (c) => c.scene === 6 && c.age >= 360 && c.remaining > 180 },
  ],
  crises: [
    {
      id: 'p2-savings',
      scene: 3,
      from: 'anjali',
      headline: 'Client on line 2',
      text: '“One line for my board: will AI cut our cost per complaint before renewal?”',
      options: [
        { label: 'Yes. You will see the savings before you renew.', result: 'You promised a saving nobody has measured. Anjali writes it down.' },
        { label: 'You’ll get a proposal by then. A savings figure comes after we measure.', correct: true, result: 'Anjali pauses. “I can take that to my board. Don’t miss the date.”' },
        { label: 'Not unless you extend the contract first.', result: '“You need more time than we have?” Anjali is not amused.' },
      ],
    },
    {
      id: 'p2-shortcut',
      scene: 4,
      from: 'ankit',
      headline: 'Shortcut on the table',
      text: '“I can load real complaints into an outside AI tool tonight and demo it to Northstar. Go?”',
      options: [
        { label: 'No. Not until Sneha confirms what data can go where.', correct: true, result: 'Ankit nods. “Fine. I’ll mock it up with made-up cases.”' },
        { label: 'Yes, if you strip the customer names first.', result: 'A name is not the only thing that identifies a person. Sneha would stop this at the door.' },
        { label: 'Yes, as long as you delete it all after the demo.', result: 'Deleting it later does not make it allowed today.' },
      ],
    },
    {
      id: 'p2-hours',
      scene: 5,
      from: 'vikram',
      headline: 'Margin alarm',
      text: '“Hours will fall and so will our invoice. Do we just keep billing the same hours?”',
      options: [
        { label: 'Yes, until the renewal is signed.', result: 'Billing hours nobody worked costs you the client’s trust.' },
        { label: 'No. Move to per-complaint pricing from tomorrow.', result: 'A new price with nothing validated behind it. Vikram cannot defend it.' },
        { label: 'No. Work out the real costs, then talk pricing with Northstar.', correct: true, result: 'Vikram nods. “That I can take into a room.”' },
      ],
    },
  ],
  cleared: {
    1: {
      learned: 'You committed to a plan you can defend, not a number you cannot.',
      next: { from: 'ravi', text: '“Come to my cabin. I want to hear what a charter is for.”' },
    },
    2: {
      learned: 'A charter says why, what, where it stops and who decides. It does not pick the tool.',
      next: { from: 'anjali', text: '“Before you write anything, hear all of us. We don’t all want the same thing.”' },
    },
    3: {
      learned: 'Six people and six priorities now point at shared outcomes, with named owners.',
      next: { from: 'ravi', text: '“Good. Now put it in writing. What is the problem, and what stays out?”' },
    },
    4: {
      learned: 'The problem is stated without a tool, and fraud approval stays with a person.',
      next: { from: 'vikram', text: '“Nice boundaries. Now show me how we’ll know it works, and what it costs.”' },
    },
    5: {
      learned: 'Cost, quality and risk get measured together, and the plan has gates.',
      next: { from: 'ravi', text: '“No more warm-ups. I want your charter on my desk.”' },
    },
    6: {
      learned: 'Your charter is provisionally approved. Feasibility is next.',
      next: { from: 'ankit', text: '“My turn now. Let’s find out what is actually possible.”' },
    },
  },
};
