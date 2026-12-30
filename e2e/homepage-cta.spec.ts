import { expect, test } from "@playwright/test";

test("homepage audit CTA opens the revenue loss assessment", async ({ page }) => {
  await page.goto("/");

  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();

  const links = page.getByRole("link", { name: "Free Revenue Leak Audit", exact: true });
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) await expect(link).toHaveAttribute("href", "/revenue-loss-assessment/");
  const heroCta = links.first();
  await expect(heroCta).toBeVisible();
  await heroCta.click();
  await expect(page).toHaveURL(/\/revenue-loss-assessment\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

const auditPath = "/revenue-loss-assessment/";
const auditName = "Free Revenue Leak Audit";

test("service landing pages link directly to the free audit", async ({ page }) => {
  for (const path of ["/ai-receptionist-boston", "/ai-receptionist-demo", "/home-services-automation/"]) {
    await page.goto(path);
    const decline = page.getByRole("button", { name: /Decline Optional/i });
    if (await decline.isVisible()) await decline.click();
    const link = page.getByRole("link", { name: auditName, exact: true });
    await expect(link).toHaveAttribute("href", auditPath);
    await link.click();
    await expect(page).toHaveURL(/\/revenue-loss-assessment\/$/);
  }

  for (const path of ["/ai-automation-contractors"]) {
    await page.goto(path);
    const button = page.getByRole("button", { name: auditName, exact: true });
    await expect(button).toBeVisible();
    await button.click();
    await expect(page).toHaveURL(/\/revenue-loss-assessment\/$/);
  }
});

test("editorial articles use the named canonical audit link", async ({ page }) => {
  for (const path of [
    "/blog/ai-emergency-communications-small-business/",
    "/blog/ai-power-outage-order-recovery/",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: auditName, exact: true })).toHaveAttribute(
      "href",
      "https://mazinmind.digital" + auditPath,
    );
  }
});
