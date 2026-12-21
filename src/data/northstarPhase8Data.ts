export const PHASE8_BENEFITS_OBJECTIVES = [
  {
    id: 'obj_tat',
    objective: 'Reduce safe complaint resolution time from 72 hours to <= 4 hours',
    baseline: '72 hours manual handling',
    pilotOrValidated: '5.8 hours in initial controlled pilot (3.6h projected in Version C experiment)',
  },
  {
    id: 'obj_cost',
    objective: 'Reduce cost per complaint from $35 (or $12 client price) to target threshold',
    baseline: '$35/complaint manual cost ($4.96M / 6-mo T&M contract)',
    pilotOrValidated: '$14/complaint in initial pilot ($10.90/complaint projected in Version C)',
  },
  {
    id: 'obj_fraud',
    objective: 'Maintain 0 wrong fraud decisions & 100% human approval compliance',
    baseline: '100% manual review',
    pilotOrValidated: '100% HITL compliance maintained; 0 unauthorized fraud payouts',
  },
  {
    id: 'obj_quality',
    objective: 'Maintain >= 96% resolution accuracy & >= 85% CSAT',
    baseline: '96% accuracy, 78% CSAT',
    pilotOrValidated: '94% accuracy, 84% CSAT in initial pilot — quality optimization queued before full scale',
  },
] as const;

export const PHASE8_ACCEPTANCE_ITEMS = [
  { id: 'acc_charter', deliverable: 'Approved Project Charter (Phase 2)', criteria: 'Scope, objectives, KPIs, and constraints signed off', owner: 'Ravi Menon & Anjali Mehta', mandatory: true },
  { id: 'acc_feasibility', deliverable: 'AI Feasibility & Solution Report (Phase 3)', criteria: 'Hybrid workflow + HITL recommended over autonomous agents', owner: 'Ankit Rao', mandatory: true },
  { id: 'acc_execplan', deliverable: 'Execution Plan, WBS, RACI & To-Be Map (Phase 4)', criteria: 'Connected architecture, SOP instructions, and risk register', owner: 'PM & Kavita Desai', mandatory: true },
  { id: 'acc_workflow', deliverable: 'Tested n8n Workflow & UAT Evidence (Phase 5)', criteria: 'Valid architecture, zero bypass, critical governance tests verified', owner: 'Ankit Rao & Sneha Joshi', mandatory: true },
  { id: 'acc_deploy', deliverable: 'Deployment, Readiness & Change Plan (Phase 6)', criteria: 'Operational readiness verified, analysts trained, rollback tested', owner: 'Meera Iyer', mandatory: true },
  { id: 'acc_perf', deliverable: 'Performance, Eval & Economics Report (Phase 7)', criteria: '30-case evaluation, unit economics, and safety backlog prioritized', owner: 'Vikram Shah', mandatory: true },
] as const;

export const PHASE8_HANDOVER_ITEMS = [
  { id: 'ho_docs', area: 'Workflow Documentation', sla: 'Updated on every n8n version release' },
  { id: 'ho_arch', area: 'Architecture & Data Flow', sla: 'Reviewed quarterly by Tech Lead' },
  { id: 'ho_sops', area: 'Operational SOPs', sla: 'Policy version check weekly' },
  { id: 'ho_config', area: 'Configuration & Prompts', sla: 'Change-controlled via staging' },
  { id: 'ho_integ', area: 'Approved Integrations', sla: '99.5% API availability monitoring' },
  { id: 'ho_creds', area: 'Credential Ownership (No Secrets Exposed)', sla: '90-day key rotation in vault' },
  { id: 'ho_mon', area: 'Monitoring & Drift Dashboards', sla: '15-min alert SLA on accuracy/latency' },
  { id: 'ho_inc', area: 'Incident Management Playbook', sla: 'P1 containment < 30 mins' },
  { id: 'ho_esc', area: 'Escalation Matrix (L1/L2/Fraud)', sla: 'Immediate Fraud Desk routing' },
  { id: 'ho_supp', area: 'Support Arrangements', sla: 'Business-hours L1 + on-call L2' },
  { id: 'ho_maint', area: 'Maintenance Responsibilities', sla: 'Monthly prompt & rulebook audit' },
  { id: 'ho_backlog', area: 'Future Optimization Backlog', sla: 'Bi-weekly sprint triage' },
] as const;

export const PHASE8_COMMERCIAL_MODELS = [
  {
    id: 'tm',
    name: '1. Time & Materials (Traditional)',
    clientValue: 'Low incentive for speed; client pays for hours regardless of AI efficiency.',
    vendorRevenue: '$4.96M / 6 mo (shrinks if hours drop without repricing)',
    operatingCost: 'High human labor share',
    margin: '~22% (compresses under client rate cuts)',
    risk: 'Low delivery risk for vendor, high renewal loss risk',
    alignment: 'Misaligned with AI productivity',
  },
  {
    id: 'fixed',
    name: '2. Fixed-Price Delivery',
    clientValue: 'Predictable spend for defined scope; clear SLA commitments.',
    vendorRevenue: 'Fixed milestone/monthly fee',
    operatingCost: 'Drops as AI automation matures',
    margin: 'Expands if accuracy holds; erodes if rework spikes',
    risk: 'Scope creep & exception volume risk sits with vendor',
    alignment: 'Moderate — requires strict change control',
  },
  {
    id: 'outcome',
    name: '3. Outcome-Based Pricing',
    clientValue: 'Pays per verified, compliant complaint resolved within SLA.',
    vendorRevenue: 'Scales with verified resolution volume',
    operatingCost: 'Low AI token + focused human review',
    margin: 'High upside when automation accuracy >= 96%',
    risk: 'High vendor risk if policy drift or low-quality inputs spike',
    alignment: 'Strongest outcome alignment if guardrails are clear',
  },
  {
    id: 'hybrid',
    name: '4. Hybrid Commercial Model (Base Platform + Per-Resolution)',
    clientValue: 'Guaranteed governance base + lower per-complaint unit price ($5–$10).',
    vendorRevenue: 'Predictable base retainer + per-resolution fee',
    operatingCost: 'Covered by base; variable upside on volume',
    margin: 'Balanced 26–32% sustainable margin',
    risk: 'Shared risk with clear exception/fraud carve-outs',
    alignment: 'Balanced alignment for regulated banking transitions',
  },
] as const;

export const PHASE8_EXEC_SLIDES = [
  '1. Business Problem',
  '2. Original Operating Model',
  '3. Project Objectives',
  '4. Proposed AI Solution',
  '5. Workflow Architecture',
  '6. Implementation Journey',
  '7. Testing & Governance',
  '8. Business Impact',
  '9. Outstanding Risks',
  '10. Future Roadmap',
] as const;

export const PHASE8_DEFENSE_QUESTIONS = [
  { id: 'def_why_ai', label: 'Why was AI selected for intake/classification instead of pure rules or full headcount?' },
  { id: 'def_human', label: 'Why did fraud, high-value approvals (>$500), and final responses remain human-led?' },
  { id: 'def_reliability', label: 'How was reliability validated across synthetic tests, UAT, and the 30-case evaluation?' },
  { id: 'def_value', label: 'How was business value calculated (separating capacity released from realized cash savings)?' },
  { id: 'def_next', label: 'What should happen next before scaling from 10 pilot analysts to all 59?' },
] as const;

export const PHASE8_CERTIFICATION_AREAS = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    skills: ['LLMs', 'Tokens & Context', 'Prompt Engineering', 'Context Engineering', 'Harness Engineering', 'Model Selection', 'AI Economics'],
  },
  {
    id: 'ai_agents',
    name: 'AI Agents & Orchestration',
    skills: ['Workflow Architecture', 'n8n Development', 'APIs & Integrations', 'Structured Output', 'Conditional Branching', 'Human-in-the-Loop', 'Testing', 'Error Handling'],
  },
  {
    id: 'ai_project_mgmt',
    name: 'AI-Native Project Management',
    skills: ['Project Initiation', 'Project Charter', 'Stakeholder Management', 'WBS', 'RACI', 'Risk Management', 'Execution Planning', 'Change Management', 'Deployment', 'Project Closure'],
  },
  {
    id: 'ai_product_mgmt',
    name: 'AI-Native Product Management',
    skills: ['Problem Discovery', 'Process Mapping', 'Solution Feasibility', 'Business Value', 'Product Requirements', 'Success Metrics', 'Prioritization', 'Evaluation', 'Continuous Improvement'],
  },
] as const;
