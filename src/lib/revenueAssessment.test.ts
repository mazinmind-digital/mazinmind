import { describe, expect, it } from "vitest";
import { calculateRevenueOpportunity } from "./revenueAssessment";

describe("calculateRevenueOpportunity", () => {
  it("creates transparent monthly and annual scenarios from supplied inputs", () => {
    const result = calculateRevenueOpportunity({
      monthlyLeads: 100,
      averageSaleValue: 500,
      conversionRate: 10,
      missedLeads: 10,
      responseTime: "same-day",
      followUp: "manual",
      repetitiveHours: 10,
      hourlyCost: 30,
    });

    expect(result.missedLeadOpportunity).toBe(500);
    expect(result.responseOpportunity).toBe(600);
    expect(result.followUpOpportunity).toBe(600);
    expect(result.operationsOpportunity).toBe(390);
    expect(result.monthlyOpportunity).toBe(2090);
    expect(result.annualOpportunity).toBe(25080);
    expect(result.lowScenario).toBe(15048);
    expect(result.highScenario).toBe(35112);
  });

  it("uses a larger response scenario when the reply waits until the next day", () => {
    const common = {
      monthlyLeads: 40,
      averageSaleValue: 1000,
      conversionRate: 20,
      missedLeads: 0,
      followUp: "consistent" as const,
      repetitiveHours: 0,
      hourlyCost: 0,
    };

    const withinHour = calculateRevenueOpportunity({ ...common, responseTime: "within-hour" });
    const nextDay = calculateRevenueOpportunity({ ...common, responseTime: "next-day" });

    expect(nextDay.responseOpportunity).toBeGreaterThan(withinHour.responseOpportunity);
  });
});
