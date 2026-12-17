export type ExperienceTrack = 'Explore' | 'Grow' | 'Lead';

export type TeamNumber =
  | 'Team 1'
  | 'Team 2'
  | 'Team 3'
  | 'Team 4'
  | 'Team 5'
  | 'Team 6';

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type ConsequenceRating =
  | 'Optimal'
  | 'Partial Trade-off'
  | 'High-Risk Trap';

export type CertificationBadge =
  | 'AI Foundation'
  | 'AI-Native Product Mgmt'
  | 'AI-Native Project Mgmt'
  | 'AI Agents & Orchestration';

export interface StakeholderSnapshot {
  id: string;
  name: string;
  role: string;
  summary: string;
  tag: string;
}

export interface GateOption {
  key: OptionKey;
  label: string;
  rating: ConsequenceRating;
  whyItWorks: string;
  whatBreaksNext: string;
}

export interface SimulationGate {
  id: string;
  projectSlug: string;
  gateNumber: number;
  title: string;
  certificationBadge: CertificationBadge;
  scenario: string;
  options: GateOption[];
  optimalOption: OptionKey;
  isUnlocked: boolean;
  isLockedForDebrief: boolean;
  timerEndsAt: string | null;
  debriefSummary: string;
}

export interface PortfolioProject {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  status: 'ACTIVE' | 'COMING_SOON';
  valuation?: string;
  employees?: string;
  growth?: string;
  teamNote?: string;
  ceoMandate?: string;
  stakeholders: StakeholderSnapshot[];
}

export interface LearnerProfile {
  fullName: string;
  email: string;
  team: TeamNumber;
  track: ExperienceTrack;
}

export interface GateSubmission {
  id: string;
  projectSlug: string;
  gateId: string;
  gateNumber: number;
  learnerName: string;
  learnerEmail: string;
  team: TeamNumber;
  track: ExperienceTrack;
  selectedOption: OptionKey;
  rationale: string;
  submittedAt: string;
}
