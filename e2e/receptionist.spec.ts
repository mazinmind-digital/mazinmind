import { expect, test } from "@playwright/test";

test("website receptionist routes a consented inquiry through the existing Zoho form", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await page.getByRole("button", { name: "Open MazinMind chat" }).click();
  await expect(page.getByText("MazinMind Receptionist", { exact: true })).toBeVisible();
  await page.getByRole("textbox", { name: "Chat message" }).fill("How does the AI receptionist work?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/live website receptionist can accept/i)).toBeVisible();
  await page.getByRole("tab", { name: "Request follow-up" }).click();
  await expect(page.getByRole("button", { name: "Send inquiry" })).toBeDisabled();
  await page.getByLabel("First name", { exact: true }).fill("Alex");
  await page.getByLabel("Last name", { exact: true }).fill("Test");
  await page.getByLabel("Email", { exact: true }).fill("receptionist-test@example.com");
  await page.getByLabel("Company", { exact: true }).fill("MazinMind QA");
  await page.getByLabel("What should we know?").fill("Synthetic test for missed calls");
  await page.getByRole("checkbox").check();
  let posted = "";
  let count = 0;
  await page.route("https://crm.zoho.com/crm/WebToLeadForm", async route => {
    posted = route.request().postData() ?? "";
    count += 1;
    await route.fulfill({ status: 302, headers: { location: new URL("/zoho-form-success.html", baseURL ?? "http://127.0.0.1:4173").href } });
  });
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByRole("heading", { name: "Inquiry received" })).toBeVisible();
  expect(count).toBe(1);
  expect(new URLSearchParams(posted).get("Email")).toBe("receptionist-test@example.com");
  expect(new URLSearchParams(posted).get("Description")).toContain("MazinMind website receptionist");
  expect(new URLSearchParams(posted).get("Description")).toContain("Synthetic test for missed calls");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("external tenants cannot use the MazinMind CRM intake", async ({ page }) => {
  await page.goto("/chat?mode=intake&site=james-corkery");
  await expect(page.getByRole("tab", { name: "Request follow-up" })).toHaveCount(0);
  await expect(page.getByText(/James Corkery Electrician Chat/)).toBeVisible();
});
