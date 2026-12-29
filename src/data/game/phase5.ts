import type { PhaseScript } from '../../components/game/types';

/**
 * Phase 5 pressure script. Story only: it gates and scores nothing, and it must not
 * give away an answer to a question the learner has not reached yet.
 */
export const PHASE5_SCRIPT: PhaseScript = {
  phase: 5,
  finalSceneIsWork: true,
  name: 'Build & test',
  deadline: 'Client demo',
  seconds: 1200,
  opener: {
    headline: 'The plan is signed. Now make it run.',
    lines: [
      'NS-1001 is waiting: “I was charged $100 twice for the same transaction.”',
      'You and Ankit have to build the first AI workflow in n8n.',
      'Northstar Bank expects a working demonstration.',
    ],
  },
  missions: [
    { title: 'Execution kickoff', who: 'ravi', objective: 'Ankit wants to change the approved flow. Make the call before anyone builds.', cta: 'Meet Ravi', drawer: 'exec_kickoff' },
    { title: 'Set up n8n', who: 'ankit', objective: 'Check the n8n lab is ready, then get the trigger and field mapping right.', cta: 'Open the lab', drawer: 'n8n_env' },
    { title: 'Complaint intake', who: 'ankit', objective: 'Build the intake for NS-1001 and decide what happens to bad input.', cta: 'Build the intake', drawer: 'intake_build' },
    { title: 'Model and output', who: 'ankit', objective: 'Pick the classifier model and pin down what it must return.', cta: 'Choose the model', drawer: 'llm_structured' },
    { title: 'Business systems', who: 'ankit', objective: 'Connect the synthetic records and the bank’s SOPs.', cta: 'Connect the data', drawer: 'business_systems' },
    { title: 'Branching logic', who: 'ankit', objective: 'Give routine, missing-info, fraud and failure cases their own paths.', cta: 'Set the branches', drawer: 'conditional_branching' },
    { title: 'Human approval', who: 'meera', objective: 'Decide where a person must sign off before anything happens.', cta: 'Meet Meera', drawer: 'hitl_governance' },
    { title: 'Testing lab', who: 'ankit', objective: 'Run TC01 to TC08 and log what breaks.', cta: 'Open the testing lab', drawer: 'testing_lab' },
    { title: 'API delay', who: 'ravi', objective: 'The bank’s API approval has slipped and Finance is asking about cost. Re-plan.', cta: 'Face the problem', drawer: 'mid_project_challenge' },
    { title: 'UAT and demo', who: 'anjali', objective: 'Submit the UAT package: workflow JSON, evidence and updated plan.', cta: 'Open UAT', drawer: 'uat_demo' },
  ],
  messages: [
    { id: 'p5-client-hello', from: 'anjali', text: 'I hear the plan is approved. I want to see it work, not read about it.', when: (c) => c.scene === 1 && c.elapsed >= 8 },
    { id: 'p5-lab-open', from: 'ankit', text: 'Lab is booked. Run through the readiness list and let’s wire the trigger.', when: (c) => c.scene === 2 && c.age >= 30 },
    { id: 'p5-ns1002', from: 'meera', tone: 'urgent', text: 'NS-1002 just landed: a double charge, no reference attached. Will your intake cope?', when: (c) => c.scene === 3 && c.age >= 20 },
    { id: 'p5-model-bill', from: 'vikram', text: 'Finance is watching the model bill. Have a reason for whatever you pick.', when: (c) => c.scene === 4 && c.age >= 25 },
    { id: 'p5-demo-moved', from: 'ravi', tone: 'urgent', shave: 60, text: 'Northstar pulled the demo forward by a minute. Keep building.', when: (c) => c.scene === 5 && c.age >= 14 && c.remaining > 180 },
    { id: 'p5-queue-fraud', from: 'meera', tone: 'urgent', text: 'NS-1003 is in the queue: $1,200 overseas, not authorised. Show me where your switch sends it.', when: (c) => c.scene === 6 && c.age >= 10 },
    { id: 'p5-sla', from: 'anjali', text: 'Remember the SLA while you design those approvals.', when: (c) => c.scene === 7 && c.age >= 15 },
    { id: 'p5-compliance', from: 'sneha', text: 'Compliance will go through your test log line by line.', when: (c) => c.scene === 8 && c.age >= 30 },
    { id: 'p5-api-slip', from: 'ravi', tone: 'urgent', text: 'Bank API approval has slipped. The demo date has not.', when: (c) => c.scene === 9 && c.age >= 6 },
    { id: 'p5-cost', from: 'vikram', text: 'And I still need a monthly figure for the AI running cost.', when: (c) => c.scene === 9 && c.age >= 40 },
  ],
  crises: [
    {
      id: 'p5-key',
      scene: 3,
      from: 'ankit',
      headline: 'Demo shortcut',
      text: '“I’ll paste the provider key into the workflow JSON so the team can just import it. OK?”',
      options: [
        { label: 'Yes, and we strip it out before the demo.', result: 'The key travels with every export. Stripping it later undoes nothing.' },
        { label: 'No. Keep it in n8n’s credential store and share a redacted export.', correct: true, result: 'Ankit nods. “Credential store it is.”' },
        { label: 'Send it to the team separately and ask them to delete it.', result: 'A request to delete cannot undo a disclosure.' },
      ],
    },
    {
      id: 'p5-real-data',
      scene: 5,
      from: 'ankit',
      headline: 'Thin test data',
      text: '“The synthetic set is small. Can I pull a few real customer complaints into the lab before the demo?”',
      options: [
        { label: 'Only if you remove the names first.', result: 'Masked or not, it is still real customer data, and this lab does not allow it.' },
        { label: 'Yes, just for testing. We delete it afterwards.', result: 'Real customer data is now in a lab. Deleting it does not undo that.' },
        { label: 'No. Stay on the synthetic data and say so in the demo.', correct: true, result: 'Ankit agrees. “Synthetic only, and labelled.”' },
      ],
    },
    {
      id: 'p5-credit',
      scene: 8,
      from: 'meera',
      headline: 'Customer on the line',
      text: '“NS-1003, the $1,200 overseas charge. She wants the money back now. Can I just credit her?”',
      options: [
        { label: 'No. Get the Fraud Specialist on it now and tell her what happens next.', correct: true, result: 'She knows where she stands, and a specialist makes the call.' },
        { label: 'Yes, credit her now. We can reverse it later.', result: 'Money moved with no specialist. SOP-FRD-901 says never auto-approve.' },
        { label: 'Let the workflow credit her if the model is confident.', result: 'Confidence is not approval authority.' },
      ],
    },
  ],
  cleared: {
    1: { learned: 'You kept the build tied to what was approved.', next: { from: 'ankit', text: 'Come to the AI Lab. n8n is waiting and nothing is wired yet.' } },
    2: { learned: 'You have an n8n lab you can build in.', next: { from: 'ankit', text: 'First complaint: NS-1001. Build me the intake.' } },
    3: { learned: 'Complaints are now checked before anything else touches them.', next: { from: 'ankit', text: 'Intake works. Now pick the model, and tell me why.' } },
    4: { learned: 'You have a model, a reason for it and a fixed output shape.', next: { from: 'ankit', text: 'Now give it records to check. Start with TXN-1001.' } },
    5: { learned: 'A complaint is now a claim to check against records and policy.', next: { from: 'meera', text: 'Not every complaint is routine. Where do the others go?' } },
    6: { learned: 'Routine, missing info, fraud and failure each have their own path.', next: { from: 'meera', text: 'The branches are in. Now show me who signs off.' } },
    7: { learned: 'You have set where a person decides.', next: { from: 'ankit', text: 'Testing lab is open. Eight cases. Let’s try to break it.' } },
    8: { learned: 'You know how a test is passed, failed and closed.', next: { from: 'ravi', text: 'Stop what you’re doing. Northstar’s API approval is delayed.' } },
    9: { learned: 'You have put the delay on paper, with a plan around it.', next: { from: 'ravi', text: 'Package it for UAT. Workflow JSON, evidence, updated plan.' } },
  },
};
