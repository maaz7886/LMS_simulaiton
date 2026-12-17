import { PortfolioProject, SimulationGate } from '@/types/situationRoom';

export const SITUATION_ROOM_ADMIN_PASSCODE =
  process.env.NEXT_PUBLIC_SITUATION_ROOM_ADMIN_PASSCODE || 'AIVALYTICS2026';

export const SEED_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'wispr-flow',
    name: 'Wispr Flow',
    tagline: 'Voice-first AI dictation & workflow acceleration',
    category: 'AI Productivity',
    status: 'ACTIVE',
    valuation: '~$2B valuation',
    employees: '~100 employees',
    growth: '150%+ quarterly growth',
    teamNote: 'Lean sales & marketing team',
    ceoMandate:
      'Our sales team spends too much time finding the right customers. Build something to help us sell more.',
    stakeholders: [
      {
        id: 'priya',
        name: 'Priya',
        role: 'Sales Rep',
        tag: 'Pipeline Velocity',
        summary: 'Hates manual CRM work, needs high-intent leads ready for outreach.',
      },
      {
        id: 'arjun',
        name: 'Arjun',
        role: 'Tech Lead',
        tag: 'Architecture & Cost',
        summary: '2 engineers, no-code/low-code only, watch token cost & latency.',
      },
      {
        id: 'maaz',
        name: 'Maaz',
        role: 'CEO & Security',
        tag: 'Governance & ROI',
        summary: '2x pipeline, zero raw data leaks, human approval before Fortune 500 outreach.',
      },
    ],
  },
  {
    slug: 'cursor',
    name: 'Cursor',
    tagline: 'AI-native code editor & multi-file agentic IDE',
    category: 'Developer Tools',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'lovable',
    name: 'Lovable',
    tagline: 'Prompt-to-production full-stack app builder',
    category: 'AI App Generation',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'zapier',
    name: 'Zapier',
    tagline: 'Cross-app workflow automation & AI orchestration',
    category: 'Automation',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'intercom-fin',
    name: 'Intercom Fin',
    tagline: 'Autonomous customer resolution & support AI',
    category: 'Customer Support AI',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'duolingo',
    name: 'Duolingo',
    tagline: 'Gamified AI language tutoring & retention engine',
    category: 'EdTech & Consumer',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'linear',
    name: 'Linear',
    tagline: 'High-velocity product planning & issue triage',
    category: 'Product Ops',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'shopify',
    name: 'Shopify',
    tagline: 'AI commerce storefront & merchant copilot',
    category: 'E-Commerce',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'perplexity',
    name: 'Perplexity',
    tagline: 'Real-time answer engine & cited research workflows',
    category: 'AI Search',
    status: 'COMING_SOON',
    stakeholders: [],
  },
  {
    slug: 'ai-fiesta',
    name: 'AI Fiesta',
    tagline: 'Multi-model orchestration & consumer AI workspace',
    category: 'Multi-Model AI',
    status: 'COMING_SOON',
    stakeholders: [],
  },
];

export const SEED_WISPR_FLOW_GATES: SimulationGate[] = [
  {
    id: 'wispr-flow-gate-1',
    projectSlug: 'wispr-flow',
    gateNumber: 1,
    title: 'Discovery & Prioritization',
    certificationBadge: 'AI-Native Product Mgmt',
    scenario:
      'Priya (Sales) has time for ONE call today across 3 accounts: Account A (5,000 employees, no recent news), Account B (120 employees, hiring 4 AI Ops roles this week + CTO posted about voice workflows), Account C (800 employees, downloaded a free PDF 14 months ago). Which account gets the call?',
    optimalOption: 'B',
    isUnlocked: true,
    isLockedForDebrief: false,
    timerEndsAt: null,
    debriefSummary:
      'B is optimal. A wastes rep time on cold enterprise inertia; C relies on stale 14-month-old intent; D violates the CEO’s human-in-the-loop rule.',
    options: [
      {
        key: 'A',
        label: 'Account A (biggest company = biggest deal)',
        rating: 'Partial Trade-off',
        whyItWorks:
          'Large enterprise logos carry high theoretical ACV if a buying committee already exists.',
        whatBreaksNext:
          'Wastes Priya’s single call slot on cold enterprise inertia with zero active trigger or champion.',
      },
      {
        key: 'B',
        label: 'Account B (fresh, high-intent buying signal)',
        rating: 'Optimal',
        whyItWorks:
          'Combines active hiring in AI Ops with public CTO pain around voice workflows—maximizing immediate conversion odds.',
        whatBreaksNext:
          'Nothing breaks; only requires verifying seat expansion potential after landing the initial team.',
      },
      {
        key: 'C',
        label: 'Account C (already in CRM)',
        rating: 'Partial Trade-off',
        whyItWorks:
          'Requires zero net-new enrichment since contact metadata is already stored in the CRM.',
        whatBreaksNext:
          'Relies on stale 14-month-old intent; prospects rarely remember a gated PDF download over a year later.',
      },
      {
        key: 'D',
        label: 'Let an AI agent email all three without calling.',
        rating: 'High-Risk Trap',
        whyItWorks:
          'Appears to maximize outreach volume with minimal manual effort from Priya.',
        whatBreaksNext:
          'Violates Maaz’s human-in-the-loop rule for outbound and risks burning the 5,000-employee brand with unreviewed AI copy.',
      },
    ],
  },
  {
    id: 'wispr-flow-gate-2',
    projectSlug: 'wispr-flow',
    gateNumber: 2,
    title: 'Model & Context Engineering',
    certificationBadge: 'AI Foundation',
    scenario:
      'You need to summarize 10,000 messy CRM & LinkedIn notes daily to score leads. Tech Lead Arjun warns you have a tight token budget and 5-second latency limit. What architecture do you choose?',
    optimalOption: 'B',
    isUnlocked: false,
    isLockedForDebrief: false,
    timerEndsAt: null,
    debriefSummary:
      'B balances quality, latency, and unit cost. A blows budget and hits timeouts; C triggers Sales rejection; D destroys reply rates.',
    options: [
      {
        key: 'A',
        label:
          'Stuff all raw company history into the largest frontier reasoning model for every lead',
        rating: 'High-Risk Trap',
        whyItWorks:
          'Simplest prompt setup with no pre-processing pipeline required.',
        whatBreaksNext:
          'Blows Arjun’s token budget immediately and exceeds the 5-second latency limit on batch/live scoring.',
      },
      {
        key: 'B',
        label:
          'Extract structured signals first, use a fast/low-cost model for scoring with a CO-STAR prompt, and escalate only top 10% leads to a deeper model',
        rating: 'Optimal',
        whyItWorks:
          'Tiered routing keeps 90% of volume cheap and sub-5s while reserving deep reasoning for high-leverage accounts.',
        whatBreaksNext:
          'Requires maintaining a clean signal-extraction schema—easily handled within Arjun’s 2-engineer no-code/low-code stack.',
      },
      {
        key: 'C',
        label: 'Ask reps to manually paste notes into ChatGPT',
        rating: 'High-Risk Trap',
        whyItWorks:
          'Zero engineering build cost upfront.',
        whatBreaksNext:
          'Triggers immediate Sales rejection from Priya (more manual CRM work) and risks leaking raw customer data.',
      },
      {
        key: 'D',
        label: 'Skip context and generate generic outreach.',
        rating: 'Partial Trade-off',
        whyItWorks:
          'Fastest latency and lowest token spend.',
        whatBreaksNext:
          'Destroys reply rates and fails the CEO’s 2x qualified pipeline mandate.',
      },
    ],
  },
  {
    id: 'wispr-flow-gate-3',
    projectSlug: 'wispr-flow',
    gateNumber: 3,
    title: 'Consequence & Scope Control',
    certificationBadge: 'AI-Native Project Mgmt',
    scenario:
      '10 minutes before the CEO sponsor review, Priya tests your prototype on 5 accounts and rejects the #1 recommendation because its supporting news was 18 months old. What do you change right now?',
    optimalOption: 'B',
    isUnlocked: false,
    isLockedForDebrief: false,
    timerEndsAt: null,
    debriefSummary:
      'B fixes the root trust issue within sprint scope. A kills momentum; C destroys user trust; D re-introduces manual work.',
    options: [
      {
        key: 'A',
        label: 'Delay launch by 3 weeks to rebuild the entire data pipeline',
        rating: 'Partial Trade-off',
        whyItWorks:
          'Eventually produces a cleaner upstream ingestion architecture.',
        whatBreaksNext:
          'Kills sprint momentum and misses the CEO sponsor review window over a localized filtering bug.',
      },
      {
        key: 'B',
        label:
          'Add a deterministic freshness filter (reject signals >90 days old) + show source dates in the UI, and ship the pilot on time',
        rating: 'Optimal',
        whyItWorks:
          'Solves the exact root cause deterministically in minutes and gives Priya verifiable proof of recency.',
        whatBreaksNext:
          'Nothing breaks; slightly narrows recall on quiet accounts, which is desirable for high-intent outreach.',
      },
      {
        key: 'C',
        label: "Hide the dates in the UI so reps don't notice",
        rating: 'High-Risk Trap',
        whyItWorks:
          'Cosmetically hides the embarrassment during the 10-minute demo.',
        whatBreaksNext:
          'Destroys user trust permanently the moment Priya or Maaz checks a live account.',
      },
      {
        key: 'D',
        label: 'Tell Priya to manually Google-check every AI recommendation.',
        rating: 'High-Risk Trap',
        whyItWorks:
          'Shifts verification burden off engineering.',
        whatBreaksNext:
          'Re-introduces the exact manual research work the tool was built to eliminate, guaranteeing abandonment.',
      },
    ],
  },
  {
    id: 'wispr-flow-gate-4',
    projectSlug: 'wispr-flow',
    gateNumber: 4,
    title: 'Autonomy & Safety Gate',
    certificationBadge: 'AI Agents & Orchestration',
    scenario:
      'Your V2 n8n workflow is scoring leads and drafting personalized outreach. Leadership asks: should the agent auto-send emails directly to Fortune 500 prospects?',
    optimalOption: 'C',
    isUnlocked: false,
    isLockedForDebrief: false,
    timerEndsAt: null,
    debriefSummary:
      'C enforces Human–Agent RACI, prevents brand/security disasters, and creates an override feedback loop to improve the agent.',
    options: [
      {
        key: 'A',
        label: 'Yes, 100% autonomous sending to maximize speed',
        rating: 'High-Risk Trap',
        whyItWorks:
          'Eliminates human queue time between draft generation and send.',
        whatBreaksNext:
          'Violates Maaz’s Fortune 500 security/approval rule and exposes the ~$2B brand to hallucinated enterprise outreach.',
      },
      {
        key: 'B',
        label: 'Auto-send only to Fortune 500s, manual for startups',
        rating: 'High-Risk Trap',
        whyItWorks:
          'Attempts a segmented rollout.',
        whatBreaksNext:
          'Backwards risk profile: puts the highest-stakes Fortune 500 accounts on unreviewed autopilot while gating low-risk startups.',
      },
      {
        key: 'C',
        label:
          'Route drafts to a Human Approval Gate (1-click Approve/Edit/Reject in the tool) for high-ACV accounts, logging every override',
        rating: 'Optimal',
        whyItWorks:
          'Enforces Human–Agent RACI, satisfies CEO security guardrails, and captures override logs to fine-tune future drafts.',
        whatBreaksNext:
          'Requires Priya to spend ~30 seconds reviewing top-tier drafts—high ROI for enterprise deal safety.',
      },
      {
        key: 'D',
        label: 'Turn off AI drafting completely.',
        rating: 'Partial Trade-off',
        whyItWorks:
          'Guarantees zero AI outreach errors.',
        whatBreaksNext:
          'Throws away the core productivity win and forces reps back to writing cold emails from scratch.',
      },
    ],
  },
];
