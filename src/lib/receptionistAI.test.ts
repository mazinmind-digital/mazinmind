import { describe, expect, it } from "vitest";
import { containsPrivateDetails } from "./receptionistAI";
describe("receptionist AI privacy guard", () => {
  it("keeps identifiable patterns out of the model route", () => {
    for (const message of ["Email alex@example.com", "617-555-0100", "my name is Alex", "password: test", "https://example.com"]) expect(containsPrivateDetails(message)).toBe(true);
    expect(containsPrivateDetails("Can you help with missed calls after hours?")).toBe(false);
  });
});
