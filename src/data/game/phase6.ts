import type { PhaseScript } from '../../components/game/types';

/**
 * Phase 6: Deployment & Change Management. Story and pressure only: nothing here
 * is scored or gates anything. Facts come from northstarPhase6Data.
 */
export const PHASE6_SCRIPT: PhaseScript = {
  phase: 6,
  finalSceneIsWork: true,
  name: 'Deployment',
  deadline: 'Pilot review',
  seconds: 900,
  opener: {
    headline: 'It passed testing. The floor hasn’t lived with it yet.',
    lines: [
      'The workflow has finished development and testing.',
      'All 59 analysts still handle complaints the old way.',
      'Bring it in without disrupting Northstar’s operations. The pilot review is on the clock.',
    ],
  },
  missions: [
    {
      title: 'Deployment kickoff',
      who: 'ravi',
      objective: 'Decide what has to happen between a passed test and a live release.',
      cta: 'Meet Ravi',
      drawer: 'deploy_kickoff',
    },
    {
      title: 'Choose the rollout',
      who: 'ankit',
      objective: 'Pick a deployment approach, then fill all nine entries of the strategy.',
      cta: 'Build the strategy',
      drawer: 'deploy_strategy',
    },
    {
      title: 'Readiness review',
      who: 'sneha',
      objective: 'Give all 12 readiness items a status and say what backs it up.',
      cta: 'Open the checklist',
      drawer: 'readiness_review',
    },
    {
      title: 'Bring the team along',
      who: 'meera',
      objective: 'The analysts are worried. Write the change plan in all seven parts.',
      cta: 'Talk to Meera',
      drawer: 'change_mgmt',
    },
    {
      title: 'Train the analysts',
      who: 'meera',
      objective: 'Move the analyst from the old role to the new one and plan the training.',
      cta: 'Open the training plan',
      drawer: 'training_sop',
    },
    {
      title: 'Plan the pilot',
      who: 'ankit',
      objective: 'Set the cohort, the rules and the stop conditions, then run the simulated pilot.',
      cta: 'Open the planner',
      drawer: 'pilot_planner',
    },
    {
      title: 'Incident and rollback',
      who: 'sneha',
      objective: 'The pilot used an outdated policy. Handle it and file the report.',
      cta: 'Open the incident',
      drawer: 'incident_response',
    },
    {
      title: 'Pilot authorization',
      who: 'ravi',
      objective: 'Submit the package and see whether the pilot is authorized.',
      cta: 'Open the scorecard',
      drawer: 'pilot_scorecard',
    },
  ],
  messages: [
    { id: 'p6-live-queue', from: 'ravi', text: 'Complaints keep coming while you plan. Northstar should not feel this change go wrong.', when: (c) => c.scene === 1 && c.age >= 10 },
    { id: 'p6-stop-plan', from: 'anjali', text: 'Show me how you would stop this, not only how you would start it.', when: (c) => c.scene === 2 && c.age >= 20 },
    { id: 'p6-measure', from: 'vikram', text: 'I want to see savings. I also want to see what you measured them against.', when: (c) => c.scene === 2 && c.age >= 75 },
    { id: 'p6-notes', from: 'sneha', text: 'I’ll be reading your readiness notes line by line.', when: (c) => c.scene === 3 && c.age >= 18 },
    { id: 'p6-rohan', from: 'meera', tone: 'urgent', text: 'Rohan just asked me if his job is safe. The whole table went quiet.', when: (c) => c.scene === 4 && c.age >= 8 },
    { id: 'p6-split', from: 'meera', text: 'Aarav wants to start today. Kavya is not convinced. You need both of them.', when: (c) => c.scene === 4 && c.age >= 55 },
    { id: 'p6-moved', from: 'ravi', tone: 'urgent', shave: 60, text: 'The pilot review just moved up a minute. Keep the training plan tight.', when: (c) => c.scene === 5 && c.age >= 14 && c.remaining > 180 },
    { id: 'p6-owners', from: 'anjali', text: 'For the pilot I need to know who reviews, who reports, and how often.', when: (c) => c.scene === 6 && c.age >= 12 },
    { id: 'p6-report', from: 'sneha', tone: 'urgent', text: 'I need that incident report with a named owner. Today.', when: (c) => c.scene === 7 && c.age >= 45 },
  ],
  // None of these repeats a question the learner has not reached yet.
  crises: [
    {
      id: 'p6-baseline',
      scene: 3,
      from: 'vikram',
      headline: 'Finance on the line',
      text: '“Some pilot cases will run slow. Can we leave them out of the average?”',
      options: [
        { label: 'Yes. Slow cases are just noise in a first pilot.', result: '“So the saving is whatever we choose to count?” Nobody will trust the next number either.' },
        { label: 'No. Every eligible case counts, and we say what was excluded and why.', correct: true, result: 'Vikram thinks it over. “A number I can defend. Fine.”' },
        { label: 'Leave them out, and compare with the old overall average.', result: 'A different case mix and trimmed results. The comparison falls apart at the first question.' },
      ],
    },
    {
      id: 'p6-kavya',
      scene: 5,
      from: 'meera',
      headline: 'At your desk, now',
      text: '“Kavya caught a wrong draft in practice. Now she wants out of the pilot. What do I tell her?”',
      options: [
        { label: 'It is mandatory, and that draft was a one-off.', result: 'Kavya stops arguing. She also stops reporting what she finds.' },
        { label: 'Let her sit out until the errors are gone.', result: 'You lose an experienced reviewer, and nobody can promise zero errors.' },
        { label: 'We log it, and we want her reviewing the edge cases with us.', correct: true, result: 'Meera nods. “She’ll do that. She likes being asked.”' },
      ],
    },
    {
      id: 'p6-client',
      scene: 7,
      from: 'anjali',
      headline: 'Client on line 2',
      text: '“I hear your AI used an old policy. Whose fault is that?”',
      options: [
        { label: 'The model vendor’s. We will take it up with them.', result: '“I hired you, not your vendor. Who on your side owns this?”' },
        { label: 'We have not traced the cause yet. No money moved, and you will hear it from us when we have.', correct: true, result: 'Anjali pauses. “Good. Send me what you find.”' },
        { label: 'The reviewer on that case should have spotted the source sooner.', result: 'The reviewer is the one who caught it. Anjali will find that out.' },
      ],
    },
  ],
  cleared: {
    1: {
      learned: 'A passed test is not a release. You set what has to be in place first.',
      next: { from: 'ankit', text: '“Good. Now decide how we roll it out, and how we get back.”' },
    },
    2: {
      learned: 'You chose how far the first release goes, and what would stop it.',
      next: { from: 'sneha', text: '“Before anyone touches it, I want the readiness list. All 12 lines.”' },
    },
    3: {
      learned: 'A critical check stays open until someone can prove it.',
      next: { from: 'meera', text: '“The checklist is not the hard part. My analysts are. Come to the floor.”' },
    },
    4: {
      learned: 'You gave each worry its own answer, without promising what you can’t.',
      next: { from: 'meera', text: '“Good words. Now show me how they will actually work.”' },
    },
    5: {
      learned: 'Model confidence is not proof. Your analysts now check the evidence.',
      next: { from: 'ankit', text: '“Training plan is in. Now bound the pilot before I switch anything on.”' },
    },
    6: {
      learned: 'Your pilot has limits, named owners and a way to stop.',
      next: { from: 'sneha', text: '“Call me. The pilot has just pulled an outdated policy.”' },
    },
    7: {
      learned: 'You contained the problem, wrote it down and gave it an owner.',
      next: { from: 'ravi', text: '“Package it up. Time to ask for pilot authorization.”' },
    },
  },
};
