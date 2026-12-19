import { describe, expect, it } from "vitest";
import { ASSESSMENT_MODEL_VERSION, calculateRevenueOpportunity, type RevenueAssessmentInput } from "./revenueAssessment";

const example: RevenueAssessmentInput = {
  monthlyLeads: 100,
  averageSaleValue: 500,
  conversionRate: 10,
  missedLeads: 10,
  responseTime: "same-day",
  followUp: "manual",
  repetitiveHours: 10,
  hourlyCost: 30,
};

describe("calculateRevenueOpportunity", () => {
  it("keeps prospective sales and the value of freed capacity separate", () => {
    const result = calculateRevenueOpportunity(example);
    expect(result.modelVersion).toBe(ASSESSMENT_MODEL_VERSION);
    expect(result.contactedLeads).toBe(90);
    expect(result.missedLeadOpportunity).toBe(500);
    // 90 reached leads, not all 100; 10 missed calls counted only once.
    expect(result.responseOpportunity).toBe(540);
    // Response and follow-up are sequential, not overlapping fractions.
    expect(result.followUpOpportunity).toBe(475);
    expect(result.operationsOpportunity).toBe(390);
    expect(result.annualOperationsOpportunity).toBe(4680);
    expect(result.monthlyOpportunity).toBe(1515);
    expect(result.annualOpportunity).toBe(18180);
    expect(result.lowScenario).toBe(10908);
    expect(result.highScenario).toBe(25452);
  });

  it("never attributes response or follow-up opportunity to missed inquiries", () => {
    const result = calculateRevenueOpportunity({ ...example, missedLeads: 100 });
    expect(result.contactedLeads).toBe(0);
    expect(result.missedLeadOpportunity).toBe(5000);
    expect(result.responseOpportunity).toBe(0);
    expect(result.followUpOpportunity).toBe(0);
    expect(result.annualOpportunity).toBe(60000);
  });

  it("handles all-zero inputs and 0% conversion without phantom sales", () => {
    const result = calculateRevenueOpportunity({
      ...example, monthlyLeads: 0, missedLeads: 0, averageSaleValue: 0,
      conversionRate: 0, repetitiveHours: 0, hourlyCost: 0,
    });
    expect(result.annualOpportunity).toBe(0);
    expect(result.annualOperationsOpportunity).toBe(0);
    const noConversions = calculateRevenueOpportunity({ ...example, conversionRate: 0 });
    expect(noConversions.annualOpportunity).toBe(0);
    expect(noConversions.operationsOpportunity).toBeGreaterThan(0);
  });

  it("gives larger response scenario for next-day replies among contacted leads", () => {
    const withinHour = calculateRevenueOpportunity({ ...example, responseTime: "within-hour" });
    const nextDay = calculateRevenueOpportunity({ ...example, responseTime: "next-day" });
    expect(nextDay.responseOpportunity).toBeGreaterThan(withinHour.responseOpportunity);
  });

  it("rejects inconsistent, infinite, negative and invalid response inputs", () => {
    for (const input of [
      { monthlyLeads: -1 },
      { conversionRate: 101 },
      { conversionRate: NaN },
      { missedLeads: 101 },
      { repetitiveHours: 169 },
      { averageSaleValue: Infinity },
      { hourlyCost: -1 },
      { responseTime: "wrong" },
      { followUp: "wrong" },
    ]) {
      expect(() => calculateRevenueOpportunity({ ...example, ...input } as RevenueAssessmentInput)).toThrow();
    }
  });
});
