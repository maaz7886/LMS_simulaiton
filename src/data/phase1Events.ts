import type { CastId } from '../components/phase1/ui';
import type { Phase1Scene } from '../store/useNorthstarPhase1Store';

/**
 * The game layer's script: who interrupts, when, and what is at stake.
 * Everything here is fiction inside the simulation. Edit freely.
 */

/** Seconds on the clock before the client review call starts. */
export const CALL_SECONDS = 480;

export interface TimedMessage {
  id: string;
  from: CastId;
  text: string;
  tone?: 'urgent';
  /** `age` is seconds spent in the current mission. */
  when: (c: { scene: Phase1Scene; age: number; elapsed: number; remaining: number }) => boolean;
  /** Seconds removed from the call countdown when this arrives. */
  shave?: number;
}

export const TIMED_MESSAGES: TimedMessage[] = [
  { id: 'client-hello', from: 'anjali', text: 'Looking forward to your view on AI at today’s review. My board is watching this one.', when: (c) => c.scene === 2 && c.elapsed >= 8 },
  { id: 'supplier-d', from: 'ravi', text: 'FYI, the $4.81M supplier is still calling Northstar. We won at $4.96M. Don’t give them a reason to switch.', when: (c) => c.scene === 2 && c.age >= 35 },
  { id: 'margin', from: 'vikram', text: 'Reminder: we bill by the hour. Every hour you remove is an hour we cannot invoice.', when: (c) => c.scene === 3 && c.age >= 25 },
  { id: 'queue-spike', from: 'meera', tone: 'urgent', text: 'Queue just jumped. A $1,200 unauthorized charge is sitting in it.', when: (c) => c.scene === 4 && c.age >= 6 },
  { id: 'escalation', from: 'meera', tone: 'urgent', text: 'Another customer has called twice about a delayed refund. Policy check is still waiting.', when: (c) => c.scene === 4 && c.age >= 45 },
  { id: 'call-moved', from: 'ravi', tone: 'urgent', shave: 60, text: 'Client pulled the call forward by a minute. I need that process map.', when: (c) => c.scene === 5 && c.age >= 14 && c.remaining > 180 },
  { id: 'client-joining', from: 'anjali', text: 'Joining shortly. I hope I’m not going to hear “just add AI”.', when: (c) => c.scene === 6 && c.age >= 12 && c.remaining > 60 },
  { id: 'three-min', from: 'ravi', tone: 'urgent', text: 'Three minutes to the call. Finish what you’re on.', when: (c) => c.remaining <= 180 && c.remaining > 60 },
  { id: 'one-min', from: 'ravi', tone: 'urgent', text: 'One minute. Northstar is in the waiting room.', when: (c) => c.remaining <= 60 && c.remaining > 0 },
  { id: 'overtime', from: 'anjali', tone: 'urgent', text: 'I’m on the call. Where is your assessment? Finish it, but we noticed.', when: (c) => c.remaining === 0 },
];

export interface Crisis {
  id: string;
  scene: Phase1Scene;
  from: CastId;
  headline: string;
  text: string;
  options: Array<{ label: string; correct?: boolean; result: string }>;
}

export const CRISIS_SECONDS = 20;

export const CRISES: Crisis[] = [
  {
    id: 'promise',
    scene: 3,
    from: 'anjali',
    headline: 'Client on line 2',
    text: '“Yes or no. Can AI take our 72 hours down to 4?”',
    options: [
      { label: 'For routine cases, yes. We could start with duplicates this quarter.', result: 'You promised a number for a queue you haven’t measured. Anjali writes it down.' },
      { label: 'Not until I know where the 72 hours go. Let me baseline it first.', correct: true, result: 'Anjali pauses. “Fair. Most vendors just say yes.”' },
      { label: 'Not with your approval rules as they stand. Relax those and we can.', result: '“So the problem is our controls?” Anjali is not amused.' },
    ],
  },
  {
    id: 'margin',
    scene: 4,
    from: 'vikram',
    headline: 'Margin alarm',
    text: '“Say we can cut the hours. Do we tell Northstar?”',
    options: [
      { label: 'Not yet. Keep the margin this contract and raise it at renewal.', result: 'Their auditors spot the idle hours first. There is no renewal talk.' },
      { label: 'Yes, today. They should hear it from us before anyone else.', result: 'An untested number is now a line in their budget.' },
      { label: 'Once a pilot proves it, with a new pricing model on the table.', correct: true, result: 'Vikram nods. “Then we sell the outcome, not the hours.”' },
    ],
  },
  {
    id: 'fraud',
    scene: 5,
    from: 'meera',
    headline: 'The queue is exploding',
    text: '“The $1,200 overseas charge. She’s called twice. Do I just credit her?”',
    options: [
      { label: 'No. Flag the fraud specialist now and tell her what happens next.', correct: true, result: 'Correct. She knows where she stands, and a specialist makes the call.' },
      { label: 'Yes, as a provisional credit. We can reverse it if it isn’t fraud.', result: 'Money moved without the specialist. That breaks SOP-FRD-901.' },
      { label: 'Hold it until her travel history is complete, then escalate.', result: 'Days lost on a live fraud risk.' },
    ],
  },
];

/** Shown when a mission is cleared; keyed by the mission just finished. */
export const CLIFFHANGERS: Record<number, { from: CastId; text: string }> = {
  2: { from: 'vikram', text: '“If you make them faster, we earn less. Come and look at the numbers.”' },
  3: { from: 'meera', text: '“The queue is backing up. Come now, or you’ll miss what’s really going on.”' },
  4: { from: 'ravi', text: '“Northstar wants to see the current process. On paper. Today.”' },
  5: { from: 'ravi', text: '“Your map is on my screen. I have four questions. Don’t bluff.”' },
};
