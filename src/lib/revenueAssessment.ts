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
  monthlyOpportunity: number;
  annualOpportunity: number;
  lowScenario: number;
  highScenario: number;
};

const responseRisk: Record<RevenueAssessmentInput["responseTime"], number> = {
  "within-15-minutes": 0.03,
  "within-hour": 0.07,
  "same-day": 0.12,
  "next-day": 0.2,
};

const followUpRisk: Record<RevenueAssessmentInput["followUp"], number> = {
  consistent: 0.02,
  partial: 0.06,
  manual: 0.12,
};

const wholeDollars = (value: number) => Math.max(0, Math.round(value));

export function calculateRevenueOpportunity(input: RevenueAssessmentInput): RevenueAssessmentResult {
  const conversion = Math.min(1, Math.max(0, input.conversionRate / 100));
  const missedLeadOpportunity = input.missedLeads * input.averageSaleValue * conversion;
  const qualifiedLeadValue = input.monthlyLeads * input.averageSaleValue * conversion;
  const responseOpportunity = qualifiedLeadValue * responseRisk[input.responseTime];
  const followUpOpportunity = qualifiedLeadValue * followUpRisk[input.followUp];
  const operationsOpportunity = input.repetitiveHours * input.hourlyCost * 4.33 * 0.3;
  const monthlyOpportunity = missedLeadOpportunity + responseOpportunity + followUpOpportunity + operationsOpportunity;
  const roundedMonthlyOpportunity = wholeDollars(monthlyOpportunity);
  const annualOpportunity = roundedMonthlyOpportunity * 12;

  return {
    missedLeadOpportunity: wholeDollars(missedLeadOpportunity),
    responseOpportunity: wholeDollars(responseOpportunity),
    followUpOpportunity: wholeDollars(followUpOpportunity),
    operationsOpportunity: wholeDollars(operationsOpportunity),
    monthlyOpportunity: roundedMonthlyOpportunity,
    annualOpportunity: wholeDollars(annualOpportunity),
    lowScenario: wholeDollars(annualOpportunity * 0.6),
    highScenario: wholeDollars(annualOpportunity * 1.4),
  };
}

export const formatCurrency = (value: number) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
}).format(value);
