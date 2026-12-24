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
    if (route !== "/ai-receptionist-boston/") {
      expect(readFileSync("dist" + route + "index.html", "utf8")).toBe(shell);
    }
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

test("Boston receptionist metadata agrees in static and rendered pages", async ({ page, request }) => {
  const { readFileSync } = await import("node:fs");
  const seo = JSON.parse(readFileSync("src/data/ai-receptionist-boston-seo.json", "utf8")) as {
    title: string;
    canonical: string;
    meta: { attribute: "name" | "property"; key: string; content: string }[];
  };
  const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const marker = 'data-static-receptionist-seo="true"';
  const response = await request.get("/ai-receptionist-boston/");
  expect(response.status()).toBe(200);
  const raw = await response.text();
  expect(raw).toContain('<title ' + marker + '>' + escapeHtml(seo.title) + '</title>');
  expect(raw).toContain('<link ' + marker + ' rel="canonical" href="' + seo.canonical + '">');
  for (const { attribute, key, content } of seo.meta) {
    expect(raw).toContain('<meta ' + marker + ' ' + attribute + '="' + key + '" content="' + escapeHtml(content) + '">');
  }
  expect(raw).not.toContain('<title>MazinMind Digital | AI Automation & Consulting</title>');
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("<loc>" + seo.canonical + "</loc>");
  const image = seo.meta.find(({ key }) => key === "og:image");
  expect(image).toBeDefined();
  expect((await request.get(new URL(image!.content).pathname)).ok()).toBe(true);

  await page.goto("/ai-receptionist-boston/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page).toHaveTitle(seo.title);
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(page.locator("head [data-static-receptionist-seo]")).toHaveCount(0);
  const canonical = page.locator('head link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute("href", seo.canonical);
  for (const { attribute, key, content } of seo.meta) {
    const meta = page.locator('head meta[' + attribute + '="' + key + '"]');
    await expect(meta).toHaveCount(1);
    await expect(meta).toHaveAttribute("content", content);
  }

  // A client-side navigation cannot retain the Boston SEO tags.
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await page.getByRole("link", { name: "Explore the Demo" }).click();
  await expect(page).toHaveTitle("AI Receptionist Demo | MazinMind Digital");
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(canonical).not.toHaveAttribute("href", seo.canonical);
});

test("receptionist wraps quick actions and long messages without horizontal scrolling", async ({ page }) => {
  const assertNoHorizontalScroll = async () => {
    const shell = page.locator(".mm-chat-shell:visible");
    await expect(shell).toBeVisible();
    const overflow = await shell.evaluate((element) => {
      const sections = [element, ...element.querySelectorAll(".mm-chat-modebar, .mm-chat-messages, .mm-chat-message, .mm-chat-bubble, .mm-chat-quick-actions, .mm-chat-suggestions, .mm-chat-form")];
      return sections.filter(node => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1).map(node => ({ className: node.className, scroll: node.scrollWidth, client: node.clientWidth }));
    });
    expect(overflow).toEqual([]);
    const actions = shell.locator(".mm-chat-quick-actions");
    await expect(actions).toHaveCSS("flex-wrap", "wrap");
    const fit = await actions.evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return Array.from(element.querySelectorAll("button")).every(button => {
        const rect = button.getBoundingClientRect();
        return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
      });
    });
    expect(fit).toBe(true);
  };

  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/chat/?site=mazinmind&mode=visitor");
    await assertNoHorizontalScroll();
    await page.getByRole("textbox", { name: "Chat message" }).fill("unbroken".repeat(35));
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("unbroken".repeat(35), { exact: true })).toBeVisible();
    await assertNoHorizontalScroll();
    await page.getByRole("tab", { name: "Install support" }).click();
    await page.getByRole("textbox", { name: "Chat message" }).fill("How do I install the chat?");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText(/<script src=/)).toBeVisible();
    await assertNoHorizontalScroll();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await page.getByRole("button", { name: "Open MazinMind chat" }).click();
  await assertNoHorizontalScroll();
});
