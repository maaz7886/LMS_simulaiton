export type CompetencyId =
  | 'ai_fundamentals'
  | 'ai_agents_orchestration'
  | 'ai_native_project_mgmt'
  | 'ai_native_product_mgmt';

export interface CertificationTrack {
  id: CompetencyId;
  name: string;
  description: string;
  phase1Focus: string;
}

export const CERTIFICATIONS: CertificationTrack[] = [
  {
    id: 'ai_fundamentals',
    name: 'AI Fundamentals',
    description: 'Evaluating where structured data & repeatability support future automation.',
    phase1Focus: 'Identifying structured vs. judgment-heavy complaint steps (Scene 06).',
  },
  {
    id: 'ai_agents_orchestration',
    name: 'AI Agents & Orchestration',
    description: 'Designing human-in-the-loop boundaries and escalation rules.',
    phase1Focus: 'Mapping approval gates and fraud specialist escalation paths (Scenes 04–06).',
  },
  {
    id: 'ai_native_project_mgmt',
    name: 'AI-Native Project Management',
    description: 'Procurement, staff augmentation, hourly economics, and SOP governance.',
    phase1Focus: 'Supplier selection, commercial margin, SOPs, and as-is process mapping (Scenes 02–05).',
  },
  {
    id: 'ai_native_product_mgmt',
    name: 'AI-Native Product Management',
    description: 'Business model pressure, operational bottlenecks, and customer-centric discovery.',
    phase1Focus: 'Shadowing analysts, diagnosing waiting-time bottlenecks, and revenue pressure (Scenes 03–06).',
  },
];
