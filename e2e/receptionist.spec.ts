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
  const intake = page.locator(".mm-receptionist-intake");
  await expect(page.getByRole("button", { name: "Send inquiry" })).toBeDisabled();
  await intake.getByLabel("First name", { exact: true }).fill("Alex");
  await intake.getByLabel("Last name", { exact: true }).fill("Test");
  await intake.getByLabel("Email", { exact: true }).fill("receptionist-test@example.com");
  await intake.getByLabel("Company", { exact: true }).fill("MazinMind QA");
  await intake.getByLabel("What should we know?").fill("Synthetic test for missed calls");
  await intake.getByRole("checkbox").check();
  let posted = "";
  let count = 0;
  await page.route("https://crm.zoho.com/crm/WebToLeadForm", async route => {
    posted = route.request().postData() ?? "";
    count += 1;
    await route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Mock Zoho</title>" });
  });
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect.poll(() => posted).toContain("receptionist-test%40example.com");
  // Model the provider redirect explicitly: cross-origin mocked redirects to loopback
  // can be blocked by browser private-network checks in CI.
  await page.locator("iframe[title=\"Zoho form submission\"]").evaluate((frame, url) => { (frame as HTMLIFrameElement).src = url; }, new URL("/zoho-form-success.html", baseURL ?? "http://127.0.0.1:4173").href);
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

test("static receptionist entry files exist and serve the approved standalone modes", async ({ page }) => {
  // Vite preview also serves SPA fallback responses, so verify the actual
  // production files exist independently before testing their routes.
  const { readFileSync } = await import("node:fs");
  const shell = readFileSync("dist/index.html", "utf8");
  for (const route of ["/ai-receptionist/", "/ai-receptionist-boston/", "/ai-receptionist-demo/"]) {
    expect(readFileSync("dist" + route + "index.html", "utf8")).toBe(shell);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }

  const chatShell = readFileSync("dist/chat/index.html", "utf8");
  expect(chatShell).toBe(shell.replace("</head>", '<meta data-rh="true" name="robots" content="noindex, nofollow">\n</head>'));
  const visitor = await page.goto("/chat/?mode=visitor&site=mazinmind");
  expect(visitor?.status()).toBe(200);
  await expect(page.getByText("MazinMind Receptionist", { exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Ask a question" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("textbox", { name: "Chat message" }).fill("How does the AI receptionist work?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/live website receptionist can accept/i)).toBeVisible();

  const intake = await page.goto("/chat/?mode=intake&site=mazinmind");
  expect(intake?.status()).toBe(200);
  await expect(page.getByRole("tab", { name: "Request follow-up" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("button", { name: "Send inquiry" })).toBeDisabled();

  const install = await page.goto("/chat/?mode=install&site=james-corkery");
  expect(install?.status()).toBe(200);
  await expect(page.getByRole("tab", { name: "Install support" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tab", { name: "Request follow-up" })).toHaveCount(0);

  const external = await page.goto("/chat/?mode=intake&site=james-corkery");
  expect(external?.status()).toBe(200);
  await expect(page.getByText(/James Corkery Electrician Chat/)).toBeVisible();
  await expect(page.getByRole("tab", { name: "Request follow-up" })).toHaveCount(0);
});
