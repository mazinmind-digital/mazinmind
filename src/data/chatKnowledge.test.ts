import { describe, expect, it } from "vitest";
import { getChatReply, getMazinMindReplyByTopic, getTenant } from "./chatKnowledge";

describe("tenant chat knowledge", () => {
  it("keeps MazinMind and James Corkery answers isolated", () => {
    const mazinmind = getChatReply("How does the AI receptionist work?", "visitor", "mazinmind");
    const james = getChatReply("What electrical services do you offer?", "visitor", "james-corkery");

    expect(mazinmind.answer).toMatch(/website demo is simulated/i);
    expect(mazinmind.answer).toMatch(/Zoho CRM/i);
    expect(james.answer).not.toMatch(/Revenue Leak Audit/i);
    expect(james.answer).toMatch(/knowledge pack has not been approved/i);
  });

  it("maps only approved model topic IDs to website answers", () => {
    expect(getMazinMindReplyByTopic("pricing")?.answer).toMatch(/pricing depends/i);
    expect(getMazinMindReplyByTopic("I booked your flight")).toBeNull();
    expect(getMazinMindReplyByTopic("unknown")).toBeNull();
  });

  it("links the revenue audit reply to the exact free tool", () => {
    expect(getMazinMindReplyByTopic("revenue-audit")?.links).toContainEqual({
      label: "Free Revenue Leak Audit",
      href: "/revenue-loss-assessment/",
    });
  });

  it("does not guess for an unconfigured customer tenant", () => {
    const tenant = getTenant("ice-cream-shop");
    const reply = getChatReply("What are your prices?", "visitor", "ice-cream-shop");

    expect(tenant.id).toBe("unconfigured");
    expect(reply.answer).toMatch(/not been configured/i);
  });

  it("keeps telephony out of the current visitor answer", () => {
    const reply = getChatReply("Do you answer calls after hours?", "visitor", "mazinmind");

    expect(reply.answer).toMatch(/telephony is intentionally out of scope/i);
  });
});
