/**
 * Centralized Project 01 (Sahyadri Tech × Northstar Bank) KPI baseline,
 * target gates, and tunable dialogue/decision effects.
 * Edit values here to tune balancing without touching store or dialogue logic.
 */

export interface NorthstarKpiBaseline {
  budget: number;
  daysRemaining: number;
  trust: number;
  morale: number;
  resolutionTimeHours: number;
  targetResolutionTimeHours: number;
  pricePerComplaint: number;
  targetPricePerComplaint: number;
  deliveryMargin: number;
  targetDeliveryMargin: number;
  wrongFraudDecisions: number;
}

export interface NorthstarKpiDelta {
  budgetDelta?: number;
  daysDelta?: number;
  trustDelta?: number;
  moraleDelta?: number;
  researchTimeDelta?: number;
  progressDelta?: number;
  marginDelta?: number;
  priceDelta?: number;
}

export const NORTHSTAR_KPI_START: NorthstarKpiBaseline = {
  budget: 150000,
  daysRemaining: 30,
  trust: 60,
  morale: 65,
  resolutionTimeHours: 72,
  targetResolutionTimeHours: 4,
  pricePerComplaint: 12,
  targetPricePerComplaint: 5,
  deliveryMargin: 22,
  targetDeliveryMargin: 25,
  wrongFraudDecisions: 0,
};

export const NORTHSTAR_GATES = {
  minTrustPct: 45,
  minMoralePct: 45,
  minBudgetUsd: 0, // must be strictly > 0
  minDaysRemaining: 0, // must be strictly > 0
  maxWrongFraudDecisions: 0, // must stay 0
  instructorDangerTrustPct: 50,
  instructorDangerMoralePct: 50,
  minBoardroomDefenseWords: 80,
  minPostMortemLines: 5,
  minResolutionTimeHours: 3,
  minPricePerComplaintUsd: 2,
} as const;

export const NORTHSTAR_EFFECTS = {
  // Phase 1
  p1ShadowMeera: { trustDelta: 6, moraleDelta: 6, progressDelta: 8 },
  p1SkipToAi: { daysDelta: -5, trustDelta: -10, moraleDelta: -8, progressDelta: 4 },
  p1ProcessProblem: { trustDelta: 6, moraleDelta: 8, researchTimeDelta: -12, progressDelta: 10 },
  p1PeopleProblem: { moraleDelta: -12, trustDelta: -4, progressDelta: 6 },

  // Phase 2
  p2AcceptUltimatum: { trustDelta: 4, progressDelta: 4 },
  p2ScopeNarrow: { researchTimeDelta: -6, progressDelta: 4 },
  p2ScopeMedium: { budgetDelta: -20000, daysDelta: -3, trustDelta: 6, researchTimeDelta: -14, progressDelta: 6 },
  p2ScopeWide: { budgetDelta: -60000, daysDelta: -10, trustDelta: -4, researchTimeDelta: -10, progressDelta: 4 },
  p2PricePerHour: { marginDelta: -6, priceDelta: -1, trustDelta: -6, progressDelta: 4 },
  p2PricePerComplaint: { marginDelta: 6, priceDelta: -7, trustDelta: 8, progressDelta: 6 },
  p2PriceHybrid: { marginDelta: 3, priceDelta: -6, trustDelta: 4, progressDelta: 5 },
  p2Chaos1DefendAi: { trustDelta: 5, moraleDelta: 5, marginDelta: 2, progressDelta: 6 },
  p2Chaos1AcceptRateCut: { marginDelta: -10, budgetDelta: -60000, daysDelta: -3, trustDelta: -6, progressDelta: 3 },

  // Phase 3
  p3ModelCheapest: { priceDelta: -3, researchTimeDelta: -28, progressDelta: 8 },
  p3ModelRightSized: { priceDelta: -1, trustDelta: 6, marginDelta: 2, researchTimeDelta: -30, progressDelta: 10 },
  p3ModelBiggest: { budgetDelta: -45000, priceDelta: 4, marginDelta: -4, trustDelta: -4, researchTimeDelta: -18, progressDelta: 6 },
  p3Chaos2AddFraudRule: { trustDelta: 6, progressDelta: 6 },
  p3Chaos2IgnoreRouting: { trustDelta: -15, progressDelta: 2 },

  // Phase 4
  p4Lock3StopRules: { trustDelta: 8, moraleDelta: 4, researchTimeDelta: -12, progressDelta: 10 },
  p4AutoApprove1000: { trustDelta: -15, moraleDelta: -6, progressDelta: 4 },
  p4Chaos3ReskillingPlan: { moraleDelta: 12, trustDelta: 4, progressDelta: 6 },
  p4Chaos3StaySilent: { moraleDelta: -20, trustDelta: -6, progressDelta: 2 },

  // Phase 5
  p5WireN8n: { trustDelta: 6, researchTimeDelta: -8, progressDelta: 8 },
  p5Chaos4DefendLimit: { trustDelta: 6, progressDelta: 4 },
  p5Chaos4CaveAutoAll: { trustDelta: -10, progressDelta: 2 },
  p5Chaos5TemplateMoney: { trustDelta: 4, progressDelta: 4 },
  p5Chaos5Freestyle: { trustDelta: -10, progressDelta: 2 },
  p5Chaos6SummarizeFirst: { researchTimeDelta: -5, progressDelta: 4 },
  p5Chaos6TruncateTail: { trustDelta: -6, progressDelta: 2 },
  p5Chaos7HumanApprovesMoney: { trustDelta: 6, researchTimeDelta: -2, progressDelta: 6 },
  p5Chaos7DirectPayout: { budgetDelta: -5000, trustDelta: -12, progressDelta: 2 },
} satisfies Record<string, NorthstarKpiDelta>;

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function countNonEmptyLines(text: string): number {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean).length;
}
