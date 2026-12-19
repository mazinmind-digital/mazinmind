/**
 * Directional opportunity model, not an audit of sales records.
 *
 * Revenue opportunities and the *value of potential staff capacity* are separate:
 * freed labor hours do not automatically become cash savings. Response and
 * follow-up apply only to inquiries not already counted as missed. Response
 * and follow-up percentages are hypothetical scenario assumptions, NOT
 * researched industry benchmarks or guaranteed recoveries.
 */
export const ASSESSMENT_MODEL_VERSION = "2026-12-v2";

export type RevenueAssessmentInput = {
  monthlyLeads: number;
  averageSaleValue: number;
  conversionRate: number;
  missedLeads: number;
  responseTime: "within-15-minutes" | "within-hour" | "same-day" | "next-day";
  followUp: "consistent" | "partial" | "manual";
  repetitiveHours: number;
  hourlyCost: number;
};

export type RevenueAssessmentResult = {
  missedLeadOpportunity: number;
  responseOpportunity: number;
  followUpOpportunity: number;
  operationsOpportunity: number;
  /** Potential sales revenue, not gross profit or recovered cash. */
  monthlyOpportunity: number;
  annualOpportunity: number;
  /** Heuristic sensitivity band of sales revenue opportunity only. */
  lowScenario: number;
  highScenario: number;
  /** Value of potential staff capacity; not necessarily a cash saving. */
  annualOperationsOpportunity: number;
  contactedLeads: number;
  modelVersion: string;
};

export const responseRisk: Record<RevenueAssessmentInput["responseTime"], number> = {
  "within-15-minutes": 0.03,
  "within-hour": 0.07,
  "same-day": 0.12,
  "next-day": 0.2,
};

export const followUpRisk: Record<RevenueAssessmentInput["followUp"], number> = {
  consistent: 0.02,
  partial: 0.06,
  manual: 0.12,
};

const wholeDollars = (value: number) => Math.max(0, Math.round(value));

function checkNumber(value: number, label: string, max: number) {
  if (!Number.isFinite(value) || value < 0 || value > max) {
    throw new RangeError(label + " must be a finite, nonnegative number within its permitted range.");
  }
}

export function calculateRevenueOpportunity(input: RevenueAssessmentInput): RevenueAssessmentResult {
  checkNumber(input.monthlyLeads, "Monthly leads", 1_000_000);
  checkNumber(input.averageSaleValue, "Average sale", 1_000_000_000);
  checkNumber(input.conversionRate, "Conversion rate", 100);
  checkNumber(input.missedLeads, "Missed inquiries", 1_000_000);
  checkNumber(input.repetitiveHours, "Weekly hours", 168);
  checkNumber(input.hourlyCost, "Loaded hourly cost", 10_000);
  if (input.missedLeads > input.monthlyLeads) {
    throw new RangeError("Missed inquiries cannot exceed monthly inquiries.");
  }
  if (!(input.responseTime in responseRisk) || !(input.followUp in followUpRisk)) {
    throw new RangeError("Response time and follow-up selection are required.");
  }

  const conversion = input.conversionRate / 100;
  const contactedLeads = input.monthlyLeads - input.missedLeads;
  const missedLeadOpportunity = wholeDollars(input.missedLeads * input.averageSaleValue * conversion);
  const contactedValue = contactedLeads * input.averageSaleValue * conversion;
  const responseOpportunity = wholeDollars(contactedValue * responseRisk[input.responseTime]);
  // Sequential risks avoid counting a prospective sale in both categories.
  const followUpOpportunity = wholeDollars(
    contactedValue * (1 - responseRisk[input.responseTime]) * followUpRisk[input.followUp]
  );
  const operationsOpportunity = wholeDollars(input.repetitiveHours * input.hourlyCost * 4.33 * 0.3);
  const monthlyOpportunity = missedLeadOpportunity + responseOpportunity + followUpOpportunity;
  const annualOpportunity = monthlyOpportunity * 12;

  return {
    missedLeadOpportunity,
    responseOpportunity,
    followUpOpportunity,
    operationsOpportunity,
    monthlyOpportunity,
    annualOpportunity,
    lowScenario: wholeDollars(annualOpportunity * 0.6),
    highScenario: wholeDollars(annualOpportunity * 1.4),
    annualOperationsOpportunity: operationsOpportunity * 12,
    contactedLeads,
    modelVersion: ASSESSMENT_MODEL_VERSION,
  };
}

export const formatCurrency = (value: number) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
}).format(value);
