import { describe, expect, it } from "vitest";
import { buildReceptionistLead, initialIntake } from "./receptionistIntake";
const valid = { ...initialIntake, firstName: " Alex ", lastName: " Sample ", email: "alex@example.com", company: "Example HVAC", phone: "6175550100", details: " Missed calls after hours ", consent: true };
describe("receptionist inquiry", () => {
  it("qualifies and labels the explicit human follow-up request", () => {
    const lead = buildReceptionistLead(valid);
    expect(lead.firstName).toBe("Alex");
    expect(lead.lastName).toBe("Sample");
    expect(lead.description).toContain("Source: MazinMind website receptionist");
    expect(lead.description).toContain("Missed calls after hours");
    expect(lead.description).toContain("not marketing or SMS consent");
    expect(lead.phone).toBe("6175550100");
  });
  it("requires consent and complete contact details", () => {
    expect(() => buildReceptionistLead({ ...valid, consent: false })).toThrow();
    expect(() => buildReceptionistLead({ ...valid, company: " " })).toThrow();
    expect(() => buildReceptionistLead({ ...valid, email: "not-an-email" })).toThrow();
    expect(() => buildReceptionistLead({ ...valid, details: " " })).toThrow();
    expect(() => buildReceptionistLead({ ...valid, interest: "unknown" })).toThrow();
  });
});
