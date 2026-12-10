import { expect, test } from "@playwright/test";

test("homepage audit CTA opens the revenue loss assessment", async ({ page }) => {
  await page.goto("/");

  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();

  const heroCta = page.getByRole("link", { name: /Start the free Revenue Loss Assessment/i });
  await expect(heroCta).toBeVisible();
  await heroCta.click();
  await expect(page).toHaveURL(/\/revenue-loss-assessment$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
