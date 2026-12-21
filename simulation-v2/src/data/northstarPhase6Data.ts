export type Phase6McqOptionKey = 'A' | 'B' | 'C' | 'D';

export interface Phase6McqQuestion {
  id: string;
  scene: number;
  speaker: string;
  prompt: string;
  options: Record<Phase6McqOptionKey, string>;
  correct: Phase6McqOptionKey;
  points: number;
  correctFeedback: string;
  incorrectFeedback: string;
  certification:
    | 'AI-Native Project Management'
    | 'AI-Native Product Management'
    | 'AI Agents & Orchestration';
}

export interface Phase6DecisionQuestion {
  id: string;
  scene: number;
  speaker: string;
  prompt: string;
  options: Record<Phase6McqOptionKey, string>;
  correct: Phase6McqOptionKey;
  points: number;
  correctFeedback: string;
  incorrectFeedback: string;
}

export const PHASE6_ENVIRONMENTS = [
  {
    term: 'Development Environment',
    detail: 'Isolated n8n workspace where Ankit and the PM build and unit-test workflow nodes against synthetic data.',
  },
  {
    term: 'Testing / Staging Environment',
    detail: 'Controlled pre-pilot sandbox mirroring production rules where TC01–TC08 and UAT are executed safely.',
  },
  {
    term: 'Production Environment',
    detail: 'Live Northstar Bank × Sahyadri Tech operations serving real cardholders—never touched without readiness sign-off.',
  },
  {
    term: 'Deployment',
    detail: 'Controlled promotion of a validated, versioned workflow artifact from staging into a live operational scope.',
  },
  {
    term: 'Release Management',
    detail: 'Coordinating approvals, SOP updates, training, monitoring, and communication before exposing users to changes.',
  },
  {
    term: 'Rollback',
    detail: 'Immediate reversion to the manual SOP / prior stable version when stop conditions or safety triggers fire.',
  },
  {
    term: 'Pilot Rollout',
    detail: 'Bounded live trial (e.g., 10 authorized analysts, 500 routine duplicate complaints) with parallel human validation.',
  },
] as const;

export const PHASE6_DEPLOYMENT_OPTIONS = [
  {
    id: 'big_bang',
    label: '1. Big-Bang Deployment',
    summary: 'Cut over all 59 analysts and all complaint types on Day 1.',
    risk: 'High operational & compliance risk; any edge-case bug impacts 100% of Northstar volume immediately.',
    recommended: false,
  },
  {
    id: 'phased',
    label: '2. Phased Rollout',
    summary: 'Roll out by region or shift without parallel human baseline comparison.',
    risk: 'Moderate risk; harder to isolate AI accuracy vs baseline without parallel validation.',
    recommended: false,
  },
  {
    id: 'parallel',
    label: '3. Parallel Operation (Shadow Only)',
    summary: 'Run AI silently beside manual process with no analyst interaction.',
    risk: 'Tests model output, but does not validate analyst review UX or SOP adoption.',
    recommended: false,
  },
  {
    id: 'controlled_pilot',
    label: '4. Controlled Pilot with Parallel Human Validation',
    summary: '10 authorized analysts handle 500 eligible routine duplicate-transaction complaints over 2 weeks with mandatory human approval & baseline comparison.',
    risk: 'Lowest risk; proves accuracy, speed, cost, and adoption before scaling.',
    recommended: true,
  },
] as const;

export const PHASE6_READINESS_ITEMS = [
  { id: 'tech_ready', label: 'Technical readiness (n8n workflow versioned & error-handled)', critical: true },
  { id: 'verified_integrations', label: 'Verified integrations (Transaction API & Policy lookup tested)', critical: true },
  { id: 'data_permissions', label: 'Data permissions (masked synthetic/scoped access, least privilege)', critical: true },
  { id: 'security_approval', label: 'Security approval (Sneha Joshi / Compliance sign-off)', critical: true },
  { id: 'operational_sops', label: 'Operational SOPs updated for AI-assisted review', critical: true },
  { id: 'human_escalation', label: 'Human escalation processes (Fraud & Exception routing verified)', critical: true },
  { id: 'monitoring', label: 'Monitoring & audit trail dashboards active', critical: true },
  { id: 'support_resp', label: 'Support responsibilities (L1/L2 escalation owners assigned)', critical: false },
  { id: 'incident_response', label: 'Incident response playbook documented', critical: true },
  { id: 'rollback_proc', label: 'Rollback procedures tested (instant revert to manual SOP)', critical: true },
  { id: 'user_training', label: 'User training completed for all pilot analysts', critical: true },
  { id: 'uat_approval', label: 'UAT approval recorded in Phase 5', critical: true },
] as const;

export const PHASE6_PERSONAS = [
  {
    id: 'early_adopter',
    name: 'Aarav · Enthusiastic Early Adopter',
    role: 'Complaint Analyst (2 yrs)',
    concern: 'Eager to drop repetitive copy-paste work, but may over-trust AI drafts without checking transaction IDs.',
    neededAction: 'Reinforce mandatory evidence verification checklist so speed never bypasses accuracy.',
  },
  {
    id: 'skeptic',
    name: 'Kavya · Experienced Skeptical Analyst',
    role: 'Senior Complaint Analyst (7 yrs)',
    concern: 'Distrusts black-box AI after seeing generic chatbots fail on banking nuances.',
    neededAction: 'Involve her in reviewing edge-case outputs and logging AI errors directly into the feedback loop.',
  },
  {
    id: 'job_security',
    name: 'Rohan · Job Security Concerned Employee',
    role: 'Complaint Analyst (3 yrs)',
    concern: 'Fears Sahyadri Tech will cut headcount once AI handles routine duplicate complaints.',
    neededAction: 'Communicate clearly that analysts transition to higher-judgment reviewers, exception handlers, and rulebook owners—no automatic layoffs.',
  },
  {
    id: 'team_lead',
    name: 'Meera Iyer · Team Leader (Accountability)',
    role: 'Operations Team Lead (10 yrs)',
    concern: 'Worried team leads will be blamed if an AI draft misleads a customer or breaches compliance.',
    neededAction: 'Define explicit RACI accountability: AI assists, authorized human approves, and rollback authority rests with Operations.',
  },
] as const;

export const PHASE6_ASIS_VS_TOBE_ROLES = [
  {
    dimension: 'Complaint Intake & Reading',
    asis: 'Reads every complaint email/ticket manually from scratch.',
    tobe: 'Reviews AI-generated classification and extracted fields against source text.',
  },
  {
    dimension: 'Transaction & Policy Lookup',
    asis: 'Logs into core ledger & PDFs manually to copy transaction details and SOP rules.',
    tobe: 'Verifies AI-retrieved transaction evidence and policy citation side-by-side.',
  },
  {
    dimension: 'Decision & Response',
    asis: 'Interprets policies and drafts every customer response manually.',
    tobe: 'Approves AI recommendations within authorized limits; handles exceptions & fraud personally.',
  },
  {
    dimension: 'Quality & Governance',
    asis: 'Ad-hoc escalation when unsure.',
    tobe: 'Reports AI errors via defect log, enforces human oversight, and maintains full accountability.',
  },
] as const;

export const PHASE6_TRAINING_SCENARIO = {
  prompt:
    'During pilot training, an analyst notices the AI classified a complaint as "Duplicate Transaction" with 92% confidence, but the attached transaction ledger shows two different merchant names and timestamps 9 days apart. What should the AI-native analyst do?',
  options: {
    A: 'Approve immediately because model confidence is above 90%.',
    B: 'Delete the ticket so it does not hurt pilot SLA metrics.',
    C: 'Reject the AI classification, handle it as a non-duplicate/exception, log the AI error, and escalate per SOP.',
    D: 'Ask the customer to re-submit the complaint.',
  } as Record<Phase6McqOptionKey, string>,
  correct: 'C' as Phase6McqOptionKey,
};

export const PHASE6_MCQS: Phase6McqQuestion[] = [
  {
    id: 'p6_mcq1',
    scene: 1,
    speaker: 'Ravi Menon (Delivery Head)',
    prompt: 'What is the most appropriate next step after successful UAT?',
    options: {
      A: 'Deploy the solution to every user immediately.',
      B: 'Prepare a controlled rollout with operational readiness checks.',
      C: 'Remove existing human oversight.',
      D: 'Close the project.',
    },
    correct: 'B',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): Passing UAT validates staging behavior—enterprise rollout still requires operational readiness checks, training, rollback triggers, and a controlled pilot.',
    incorrectFeedback:
      'Not safe. Jumping straight to full deployment or removing human oversight exposes Northstar Bank to unmitigated operational and compliance risk.',
    certification: 'AI-Native Project Management',
  },
  {
    id: 'p6_mcq2',
    scene: 2,
    speaker: 'Ankit Rao (Technical Lead)',
    prompt: 'Why should Sahyadri Tech use a Controlled Pilot with parallel human validation instead of a Big-Bang cutover?',
    options: {
      A: 'Because big-bang cutovers are illegal in Pune.',
      B: 'So the team can skip writing operational SOPs.',
      C: 'To validate real-world accuracy, analyst adoption, and baseline comparison in a bounded scope with fast rollback.',
      D: 'To avoid measuring cost per complaint.',
    },
    correct: 'C',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): A controlled pilot bounds blast radius while proving accuracy, SLA gains, and human-review adoption against baseline.',
    incorrectFeedback:
      'Reconsider: controlled pilots exist specifically to limit blast radius and measure real operational performance before scaling.',
    certification: 'AI-Native Product Management',
  },
  {
    id: 'p6_mcq3',
    scene: 5,
    speaker: 'Meera Iyer (Operations Lead)',
    prompt: 'In the To-Be AI-native analyst role, who remains accountable for compliance and customer-facing decisions?',
    options: {
      A: 'The LLM vendor automatically absorbs all regulatory liability.',
      B: 'No one, because the workflow is automated.',
      C: 'Only the IT infrastructure team.',
      D: 'The authorized human analyst and operational leadership, supported by AI evidence and audit logs.',
    },
    correct: 'D',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): AI assists with classification and evidence retrieval; human analysts retain oversight and decision accountability.',
    incorrectFeedback:
      'Incorrect: AI models never hold regulatory accountability—authorized human reviewers and operational owners remain accountable.',
    certification: 'AI Agents & Orchestration',
  },
  {
    id: 'p6_mcq4',
    scene: 7,
    speaker: 'Imran Shaikh (Fraud & Risk)',
    prompt:
      'During the pilot, the AI retrieves an outdated policy and generates an incorrect recommendation, caught by human review before any financial action. What should you do?',
    options: {
      A: 'Ignore the issue because no transaction occurred.',
      B: 'Remove human oversight to improve efficiency.',
      C: 'Pause the affected path, investigate, correct the policy source and retest.',
      D: 'Deploy the workflow to more analysts.',
    },
    correct: 'C',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): Near-misses are critical governance signals—contain the affected path, fix the root policy source, and retest before resuming.',
    incorrectFeedback:
      'Dangerous choice: ignoring a near-miss or expanding rollout when an outdated policy is live guarantees future compliance failures.',
    certification: 'AI-Native Project Management',
  },
];

export const PHASE6_DECISIONS: Phase6DecisionQuestion[] = [
  {
    id: 'p6_dec1',
    scene: 4,
    speaker: 'Meera Iyer (Operations Floor)',
    prompt: 'Should Sahyadri Tech introduce AI without communicating how employee responsibilities will change?',
    options: {
      A: 'Yes—announce nothing and replace analysts quietly once the pilot runs.',
      B: 'No—clearly communicate role evolution, provide training, establish accountability, and gather feedback before expanding.',
      C: 'Only tell team leads and keep analysts guessing.',
      D: 'Mandate adoption without training or feedback channels.',
    },
    correct: 'B',
    points: 5,
    correctFeedback:
      'Sound leadership (+5 pts): Transparent communication, upskilling into reviewer/exception-owner roles, and feedback loops prevent resistance and shadow workarounds.',
    incorrectFeedback:
      'High change-management risk: uncommunicated AI rollouts trigger fear of layoffs, distrust, and silent non-adoption.',
  },
  {
    id: 'p6_dec2',
    scene: 7,
    speaker: 'Sneha Joshi (Compliance & Risk)',
    prompt:
      'After containing the outdated-policy incident in Scene 07, what operational posture should you take while Ankit updates and retests the policy lookup?',
    options: {
      A: 'Pause the affected policy-dependent path (or roll back to manual SOP for that path) while keeping unaffected verified controls monitored.',
      B: 'Keep the outdated path running in production to hit weekly volume targets.',
      C: 'Disable the audit log so the incident does not appear in reports.',
      D: 'Expand the pilot to all 59 analysts immediately.',
    },
    correct: 'A',
    points: 5,
    correctFeedback:
      'Correct (+5 pts): Targeted containment/rollback protects customers while preserving learnings and full auditability.',
    incorrectFeedback:
      'Incorrect: never leave a known defective policy path active or suppress audit records.',
  },
];
