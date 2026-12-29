import type { PhaseScript } from '../../components/game/types';

/**
 * Phase 3 game script. Story only: nothing here touches scores, trust or gates.
 * Facts and figures come from data/northstarPhase3Data.ts.
 */
export const PHASE3_SCRIPT: PhaseScript = {
  phase: 3,
  name: 'Feasibility',
  deadline: 'Feasibility review',
  seconds: 900,
  opener: {
    headline: 'The charter is signed. Now prove it can work.',
    lines: [
      'Northstar wants faster turnaround on complaints. The policy queue is a key delay.',
      'Nobody has confirmed access to the bank’s transaction API.',
      'The proposal has to land inside the 30-day renewal window.',
      'Ravi and Ankit are waiting for your recommendation. Promise only what you can test.',
    ],
  },
  missions: [
    { title: 'Charter handoff', who: 'ravi', objective: 'Confirm what the charter asks for, then tell Ravi your next step.', cta: 'Meet Ravi', drawer: 'ravi_charter_handoff' },
    { title: 'AI lab', who: 'ankit', objective: 'Get the fundamentals right with Ankit before you pick any solution.', cta: 'Enter the lab', drawer: 'ankit_concepts' },
    { title: 'Map the opportunities', who: 'ankit', objective: 'Decide what fits each of the four complaint stages.', cta: 'Open the matrix', drawer: 'opportunity_matrix' },
    { title: 'Pick the models', who: 'ankit', objective: 'Match each task to a model tier and check the cost.', cta: 'Open the calculator', drawer: 'model_economics' },
    { title: 'Design the flow', who: 'ankit', objective: 'Draw input, logic and output. Plan for the day something fails.', cta: 'Open the architecture lab', drawer: 'architecture_choice' },
    { title: 'Make the calls', who: 'ravi', objective: 'Weigh the constraints and decide what goes ahead.', cta: 'Face the decisions', drawer: 'feasibility_prioritization' },
    { title: 'Write the report', who: 'you', objective: 'Put your recommendation on paper in three blocks.', cta: 'Open the report', drawer: 'feasibility_report' },
    { title: 'Your scorecard', who: 'you', objective: 'Phase 3 is complete. See how you did.', cta: 'View scorecard', drawer: 'phase3_complete' },
  ],
  messages: [
    { id: 'p3-handoff', from: 'ravi', text: 'Charter approved. Northstar already wants to know what AI can really do.', when: (c) => c.scene === 1 && c.age >= 10 },
    { id: 'p3-billing', from: 'vikram', text: 'Remember we bill Time & Materials, $4.96M over 6 months. Fewer hours is my problem too.', when: (c) => c.scene === 2 && c.age >= 30 },
    { id: 'p3-window', from: 'ravi', text: 'The 30-day renewal window is running. I need choices, not theory.', when: (c) => c.scene === 3 && c.age >= 35 },
    { id: 'p3-tiers', from: 'ankit', text: 'Those model prices are illustrative. Test on our cases before you trust a tier.', when: (c) => c.scene === 4 && c.age >= 20 },
    { id: 'p3-moved', from: 'ravi', tone: 'urgent', shave: 60, text: 'The review just moved up by a minute. I need that architecture.', when: (c) => c.scene === 5 && c.age >= 15 && c.remaining > 180 },
    { id: 'p3-gaps', from: 'ankit', tone: 'urgent', text: 'Some complaint records are coming in incomplete. Your flow has to cope.', when: (c) => c.scene === 5 && c.age >= 50 },
    { id: 'p3-audit', from: 'sneha', text: 'Whatever you choose, every significant action must be auditable. I will check.', when: (c) => c.scene === 6 && c.age >= 12 },
    { id: 'p3-evidence', from: 'ankit', text: 'I will read your report against what we actually tested. Write only that.', when: (c) => c.scene === 7 && c.age >= 20 },
  ],
  crises: [
    {
      id: 'api-access',
      scene: 3,
      from: 'ravi',
      headline: 'Client on line 2',
      text: '“Northstar is asking right now. Do we have access to their transaction API or not?”',
      options: [
        { label: 'Not yet. It is an open dependency, and we will test it with approved access.', correct: true, result: 'Ravi passes it on. Northstar asks what you need from them.' },
        { label: 'Yes. Our lookup already works on the sample records.', result: 'Sample records are not bank access. Northstar’s team corrects you the same day.' },
        { label: 'Assume yes for now. We can sort the approval during the build.', result: 'You planned on access nobody granted. Ravi has to walk it back.' },
      ],
    },
    {
      id: 'one-number',
      scene: 5,
      from: 'vikram',
      headline: 'Margin alarm',
      text: '“I need one monthly cost for this solution. Can I just send the token estimate?”',
      options: [
        { label: 'Send it as token spend only, and list integration, hosting, review and upkeep as still to cost.', correct: true, result: 'Vikram nods. “A partial number I can defend.”' },
        { label: 'Yes, send the $19.80 default estimate as the monthly cost.', result: 'Finance now budgets for tokens only. The rest of the bill will be a surprise.' },
        { label: 'Move every step to Model C first, so the number is safely high.', result: 'You made it dearer and still left out everything except tokens.' },
      ],
    },
    {
      id: 'fraud-owner',
      scene: 7,
      from: 'sneha',
      headline: 'Compliance at your desk',
      text: '“Before you write it up. A suspected fraud case scores high confidence. Who decides it?”',
      options: [
        { label: 'A human fraud specialist. The system only prepares the evidence.', correct: true, result: '“Good. Put that in writing, exactly like that.”' },
        { label: 'The system, when the confidence is high and the rules agree.', result: '“Then I will not sign it. Two systems agreeing is not authority.”' },
        { label: 'The system for now, and we audit those cases afterwards.', result: '“An audit after the decision is not an approval.”' },
      ],
    },
  ],
  cleared: {
    1: {
      learned: 'You turned a signed charter into questions you can test.',
      next: { from: 'ankit', text: '“Come to the AI lab. Bring your doubts, not your conclusions.”' },
    },
    2: {
      learned: 'The model handles language. Records and permissions come from the bank.',
      next: { from: 'ankit', text: '“Now take the four stages and tell me what fits each one.”' },
    },
    3: {
      learned: 'Each stage gets its own answer, not one big AI.',
      next: { from: 'vikram', text: '“Nice matrix. Now tell me what it costs to run.”' },
    },
    4: {
      learned: 'Fit the model to the task, and count more than tokens.',
      next: { from: 'ankit', text: '“Models are parts. Show me how they connect, and what happens when one fails.”' },
    },
    5: {
      learned: 'A good flow fails safely. No record, no claim.',
      next: { from: 'ravi', text: '“Enough diagrams. I need decisions. My cabin, now.”' },
    },
    6: {
      learned: 'You kept the approvals and put the open dependencies on the table.',
      next: { from: 'ravi', text: '“Write it up. Three blocks. Ankit and I will read every line.”' },
    },
    7: {
      learned: 'Ravi and Ankit approved your recommendation, provisionally.',
      next: { from: 'ravi', text: '“Approved for Phase 4 planning. The instructor still has the final check.”' },
    },
  },
};
