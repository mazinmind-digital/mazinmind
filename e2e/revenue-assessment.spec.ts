import { expect, test, type Page } from "@playwright/test";

/** No real Zoho leads or payments are created by these tests. */
async function completeAudit(page: Page, conversionRate = "10") {
  await page.goto("/revenue-loss-assessment");
  const cookieBanner = page.getByRole("heading", { name: /Cookie Preferences/i });
  if (await cookieBanner.isVisible()) {
    await page.getByRole("button", { name: /Decline Optional/i }).click();
  }
  await page.getByRole("button", { name: "Start the assessment" }).click();
  await page.getByLabel("Company name").fill("QA Solar");
  await page.getByLabel("Industry").fill("Solar contractors");
  await page.getByRole("button", { name: /Continue/ }).click();

  await page.getByLabel("New leads per month").fill("100");
  await page.getByLabel("Average sale or contract value").fill("500");
  await page.getByLabel("Lead-to-customer conversion rate").selectOption(conversionRate);
  await page.getByRole("button", { name: /Continue/ }).click();

  await page.getByLabel(/Missed calls or inquiries per month/).fill("10");
  await page.getByLabel("Typical first response").selectOption("same-day");
  await page.getByLabel("Follow-up process").selectOption("manual");
  await page.getByRole("button", { name: /Continue/ }).click();

  await page.getByLabel("Hours on repeatable work each week").fill("10");
  await page.getByLabel("Average loaded hourly cost").fill("30");
  await page.getByRole("button", { name: /Generate my scenario/ }).click();
}

test("audit estimates do not double count missed inquiries and do not treat staff hours as revenue", async ({ page }) => {
  await completeAudit(page);
  await expect(page.getByRole("heading", { name: /Revenue opportunity assessment/i })).toBeVisible();
  await expect(page.getByText("$10,908–$25,452")).toBeVisible();
  await expect(page.getByText(/Midpoint scenario:.*\$18,180/)).toBeVisible();
  await expect(page.getByText(/Potential time freed:/)).toContainText("3.0 hours per week");
  await expect(page.getByText(/not included in the revenue scenario/)).toBeVisible();
  await expect(page.getByText(/Model version: 2026-12-v2/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Print or save PDF/ })).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".audit-print-report")).toHaveCSS("visibility", "visible");
  await expect(page.locator(".audit-no-print").first()).toHaveCSS("display", "none");
});

test("conversion dropdown requires a choice, explains estimates, and preserves percentages", async ({ page }) => {
  await page.goto("/revenue-loss-assessment");
  const cookieBanner = page.getByRole("heading", { name: /Cookie Preferences/i });
  if (await cookieBanner.isVisible()) {
    await page.getByRole("button", { name: /Decline Optional/i }).click();
  }
  await page.getByRole("button", { name: "Start the assessment" }).click();
  await page.getByLabel("Company name").fill("QA");
  await page.getByLabel("Industry").fill("Services");
  await page.getByRole("button", { name: /Continue/ }).click();
  const rate = page.getByRole("combobox", { name: "Lead-to-customer conversion rate" });
  await expect(rate).toHaveValue("");
  await expect(rate).toHaveAccessibleDescription(/100 new inquiries.*10 customers = 10%/);
  await expect(rate.getByRole("option", { name: "0% (none)" })).toHaveAttribute("value", "0");
  await expect(rate.getByRole("option", { name: "100% (all)" })).toHaveAttribute("value", "100");
  await page.getByLabel("New leads per month").fill("100");
  await page.getByLabel("Average sale or contract value").fill("500");
  await page.getByRole("button", { name: /Continue/ }).click();
  await expect(page.getByRole("heading", { name: "Lead value" })).toBeVisible();
  await rate.selectOption("25");
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(rate).toHaveValue("25");
});

test("zero percent is a valid choice and produces no modeled sales", async ({ page }) => {
  await completeAudit(page, "0");
  await expect(page.getByRole("heading", { name: /Revenue opportunity assessment/i })).toBeVisible();
  await expect(page.getByText("$0–$0")).toBeVisible();
  await expect(page.getByText(/Missed inquiries:.*0% conversion = \$0/)).toBeVisible();
});

test("audit catches impossible missed inquiry counts without generating a misleading report", async ({ page }) => {
  await page.goto("/revenue-loss-assessment");
  const cookieBanner = page.getByRole("heading", { name: /Cookie Preferences/i });
  if (await cookieBanner.isVisible()) {
    await page.getByRole("button", { name: /Decline Optional/i }).click();
  }
  await page.getByRole("button", { name: "Start the assessment" }).click();
  await page.getByLabel("Company name").fill("Validation QA");
  await page.getByLabel("Industry").fill("Contractor");
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByLabel("New leads per month").fill("5");
  await page.getByLabel("Average sale or contract value").fill("100");
  await page.getByLabel("Lead-to-customer conversion rate").selectOption("10");
  await page.getByRole("button", { name: /Continue/ }).click();
  await page.getByLabel(/Missed calls or inquiries per month/).fill("6");
  await page.getByLabel("Typical first response").selectOption("next-day");
  await page.getByLabel("Follow-up process").selectOption("partial");
  await page.getByRole("button", { name: /Continue/ }).click();
  await expect(page.getByRole("alert")).toContainText(/missed inquiries cannot exceed monthly leads/i);
  await expect(page.getByRole("heading", { name: "Lead response" })).toBeVisible();
});

test("audit sends review data to mocked Zoho only after explicit consent", async ({ page }) => {
  let formPayload = "";
  await completeAudit(page);
  const sendButton = page.getByRole("button", { name: "Send assessment for review" });
  await page.getByLabel("Name", { exact: true }).fill("Test Prospect");
  await page.getByLabel("Email", { exact: true }).fill("audit-test@example.com");
  await expect(sendButton).toBeDisabled();
  const recipient = new URL("/zoho-form-success.html", page.url()).toString();
  await page.route("https://crm.zoho.com/crm/WebToLeadForm", async route => {
    formPayload = route.request().postData() ?? "";
    await route.fulfill({ status: 302, headers: { location: recipient }, body: "" });
  });
  await page.getByRole("checkbox").check();
  await expect(sendButton).toBeEnabled();
  await sendButton.click();
  await expect.poll(() => formPayload).toContain("audit-test%40example.com");
  expect(decodeURIComponent(formPayload.replace(/\+/g, " "))).toContain("Modeled monthly potential sales revenue");
  expect(decodeURIComponent(formPayload.replace(/\+/g, " "))).toContain("NOT marketing");
  await expect(page.getByRole("status")).toContainText("Request received");
});
