import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

const routes = [
  [
    "home-services-automation",
    "Turn missed calls into booked work"
  ],
  [
    "ai-automation-contractors",
    "Respond Faster, Recover Missed Leads"
  ],
  [
    "lead-follow-up-automation",
    "Build a Better Lead Follow-Up Workflow"
  ],
  [
    "services",
    "OUR SERVICES"
  ],
  [
    "services/ai-automation",
    "AI Automation for Small Businesses"
  ],
  [
    "services/ai-marketing",
    "AI MARKETING AUTOMATION"
  ],
  [
    "services/devops-cloud",
    "DevOps automation CONSULTING"
  ],
  [
    "about",
    "ABOUT MAZINMIND"
  ],
  [
    "contact",
    "CONTACT US"
  ],
  [
    "faq",
    "FREQUENTLY ASKED QUESTIONS"
  ],
  [
    "art-gallery",
    "ART GALLERY"
  ],
  [
    "privacy",
    "PRIVACY POLICY"
  ],
  [
    "terms",
    "TERMS OF SERVICE"
  ]
] as const;

test("all advertised non-blog public entry files are generated without replacing specialized entries", () => {
  const shell = readFileSync("dist/index.html", "utf8");
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  for (const [route] of routes) {
    const entry = readFileSync(`dist/${route}/index.html`, "utf8");
    if (route === "lead-follow-up-automation" || route === "home-services-automation") {
      expect(entry).toContain(route === "lead-follow-up-automation" ? "data-static-lead-follow-up-seo" : "data-static-home-services-seo");
      const specializedUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map(([, location]) => new URL(location))
        .filter((url) => url.pathname.replace(/\/+$/, "") === `/${route}`);
      expect(specializedUrls.map((url) => url.href)).toEqual([`https://mazinmind.digital/${route}/`]);
    } else {
      expect(entry).toBe(shell);
      expect(sitemap).toContain(`<loc>https://mazinmind.digital/${route}</loc>`);
    }
  }
  // Check the sitemap in the opposite direction too: every non-blog URL
  // (including the already-supported audit and receptionist routes) must
  // have a real index file. Legacy article generation is separate.
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
  expect(urls.length).toBeGreaterThan(routes.length);
  for (const [, location] of urls) {
    const url = new URL(location);
    expect(url.origin).toBe("https://mazinmind.digital");
    if (url.pathname.startsWith("/blog/") && url.pathname !== "/blog/") continue;
    const directory = url.pathname.replace(/^\/+|\/+$/g, "");
    const file = directory ? `dist/${directory}/index.html` : "dist/index.html";
    expect(existsSync(file), `Missing static entrypoint for ${location}`).toBe(true);
  }
  expect(readFileSync("dist/revenue-loss-assessment/index.html", "utf8")).toBe(shell);
  expect(existsSync("dist/this-route-does-not-exist/index.html")).toBe(false);
  expect(readFileSync("dist/chat/index.html", "utf8")).toContain("noindex, nofollow");
  expect(readFileSync("dist/ai-receptionist-boston/index.html", "utf8")).toContain("data-static-receptionist-seo");
  expect(readFileSync("dist/blog/index.html", "utf8")).toContain("data-static-blog-index");
});

for (const [route, heading] of routes) {
  test(`direct /${route}/ renders its actual public page`, async ({ page }) => {
    // Check the real generated file in addition to the Vite preview response;
    // the preview server alone can mask missing static entrypoints.
    const response = await page.goto(`/${route}/`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    expect(await response?.text()).toBe(readFileSync(`dist/${route}/index.html`, "utf8"));
    const name = new RegExp(heading, "i");
    if (route === "privacy" || route === "terms") {
      // The existing legal page intentionally opens an accessible dialog on
      // direct entry. Verify the real document, not its aria-hidden backdrop.
      const dialog = page.getByRole("dialog", { name });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("heading", {
        name: route === "privacy" ? "1. Information We Collect" : "1. Acceptance of Terms",
      })).toBeVisible();
    } else {
      await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    }
  });
}

test("lead follow-up metadata and audit links agree with the public route", async ({ page, request }) => {
  const seo = JSON.parse(readFileSync("src/data/lead-follow-up-seo.json", "utf8")) as {
    title: string;
    canonical: string;
    meta: { attribute: "name" | "property"; key: string; content: string }[];
  };
  const response = await request.get("/lead-follow-up-automation/");
  expect(response.status()).toBe(200);
  const raw = await response.text();
  expect(raw).toBe(readFileSync("dist/lead-follow-up-automation/index.html", "utf8"));
  const parsed = await page.evaluate(({ raw, meta }) => {
    const head = new DOMParser().parseFromString(raw, "text/html").head;
    const active = Array.from(head.children);
    const marker = "data-static-lead-follow-up-seo";
    const tags = (matches: (tag: Element) => boolean, attribute?: string) => active
      .filter(matches)
      .map(tag => ({
        value: attribute ? tag.getAttribute(attribute) : tag.textContent,
        marker: tag.getAttribute(marker),
      }));
    return {
      title: tags(tag => tag.localName === "title"),
      canonical: tags(tag => tag.localName === "link" && tag.getAttribute("rel") === "canonical", "href"),
      meta: meta.map(({ attribute, key }) =>
        tags(tag => tag.localName === "meta" && tag.getAttribute(attribute) === key, "content")),
    };
  }, { raw, meta: seo.meta });
  expect(parsed).toEqual({
    title: [{ value: seo.title, marker: "true" }],
    canonical: [{ value: seo.canonical, marker: "true" }],
    meta: seo.meta.map(({ content }) => [{ value: content, marker: "true" }]),
  });
  expect((await request.get(new URL(seo.meta.find(({ key }) => key === "og:image")!.content).pathname)).ok()).toBe(true);

  await page.goto("/lead-follow-up-automation/");
  await expect(page.getByRole("heading", { level: 1, name: /Build a Better Lead Follow-Up Workflow/ })).toBeVisible();
  await expect(page).toHaveTitle(seo.title);
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(page.locator("head [data-static-lead-follow-up-seo]")).toHaveCount(0);
  const canonical = page.locator('head link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute("href", seo.canonical);
  // React may render JSON-LD in the body; test the actual structured data,
  // independently of placement, while still requiring exactly one breadcrumb.
  await expect.poll(() => page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || "{}"))
      .filter((schema) => schema["@type"] === "BreadcrumbList")
      .map((schema) => schema.itemListElement[schema.itemListElement.length - 1]?.item)
  )).toEqual([seo.canonical]);
  for (const { attribute, key, content } of seo.meta) {
    const meta = page.locator('head meta[' + attribute + '="' + key + '"]');
    await expect(meta).toHaveCount(1);
    await expect(meta).toHaveAttribute("content", content);
  }
  const links = page.locator("main").getByRole("link", { name: "Free Revenue Leak Audit", exact: true });
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", "/revenue-loss-assessment/");
    await expect(link).toBeVisible();
  }
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await links.first().click();
  await expect(page).toHaveURL(/\/revenue-loss-assessment\/$/);
  await expect(page).not.toHaveTitle(seo.title);
  await expect(canonical).not.toHaveAttribute("href", seo.canonical);
  await expect(page.locator("head title")).toHaveCount(1);
  await page.goBack();
  await expect(page).toHaveTitle(seo.title);
  await expect(canonical).toHaveAttribute("href", seo.canonical);
});


test("home services static metadata, breadcrumb and CTA destinations match runtime", async ({ page, request }) => {
  const seo = JSON.parse(readFileSync("src/data/home-services-seo.json", "utf8")) as {
    title: string;
    canonical: string;
    meta: { attribute: "name" | "property"; key: string; content: string }[];
  };
  const response = await request.get("/home-services-automation/");
  expect(response.status()).toBe(200);
  const raw = await response.text();
  expect(raw).toBe(readFileSync("dist/home-services-automation/index.html", "utf8"));
  const parsed = await page.evaluate(({ raw, meta }) => {
    const head = new DOMParser().parseFromString(raw, "text/html").head;
    const active = Array.from(head.children);
    const tags = (matches: (tag: Element) => boolean, attribute?: string) => active
      .filter(matches)
      .map(tag => ({
        value: attribute ? tag.getAttribute(attribute) : tag.textContent,
        marker: tag.getAttribute("data-static-home-services-seo"),
      }));
    return {
      title: tags(tag => tag.localName === "title"),
      canonical: tags(tag => tag.localName === "link" && tag.getAttribute("rel") === "canonical", "href"),
      meta: meta.map(({ attribute, key }) =>
        tags(tag => tag.localName === "meta" && tag.getAttribute(attribute) === key, "content")),
    };
  }, { raw, meta: seo.meta });
  expect(parsed).toEqual({
    title: [{ value: seo.title, marker: "true" }],
    canonical: [{ value: seo.canonical, marker: "true" }],
    meta: seo.meta.map(({ content }) => [{ value: content, marker: "true" }]),
  });
  const image = await request.get(new URL(seo.meta.find(({ key }) => key === "og:image")!.content).pathname);
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toMatch(/^image\/webp(?:;|$)/i);
  expect(await image.body()).toEqual(readFileSync("dist/images/blog/lead-automation-graffiti.webp"));

  await page.goto("/home-services-automation/");
  await expect(page.getByRole("heading", { level: 1, name: /Turn missed calls into booked work/ })).toBeVisible();
  await expect(page).toHaveTitle(seo.title);
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(page.locator("head [data-static-home-services-seo]")).toHaveCount(0);
  const canonical = page.locator('head link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute("href", seo.canonical);
  await expect.poll(() => page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.map((script) => JSON.parse(script.textContent || "{}"))
      .filter((schema) => schema["@type"] === "BreadcrumbList")
      .map((schema) => schema.itemListElement[schema.itemListElement.length - 1]?.item)
  )).toEqual([seo.canonical]);
  for (const { attribute, key, content } of seo.meta) {
    const meta = page.locator('head meta[' + attribute + '="' + key + '"]');
    await expect(meta).toHaveCount(1);
    await expect(meta).toHaveAttribute("content", content);
  }
  const audit = page.locator("main").getByRole("link", { name: "Free Revenue Leak Audit", exact: true });
  const demo = page.locator("main").getByRole("link", { name: "Explore the Demo", exact: true });
  await expect(audit).toBeVisible();
  await expect(audit).toHaveAttribute("href", "/revenue-loss-assessment/");
  await expect(demo).toBeVisible();
  await expect(demo).toHaveAttribute("href", "/ai-receptionist-demo");
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await audit.click();
  await expect(page).toHaveURL(/\/revenue-loss-assessment\/$/);
  await expect(page).not.toHaveTitle(seo.title);
  await expect(canonical).not.toHaveAttribute("href", seo.canonical);
  await page.goBack();
  await expect(page).toHaveTitle(seo.title);
  await expect(canonical).toHaveAttribute("href", seo.canonical);
  await demo.click();
  await expect(page).toHaveURL(/\/ai-receptionist-demo\/?$/);
  await expect(page).not.toHaveTitle(seo.title);
  await expect(canonical).not.toHaveAttribute("href", seo.canonical);
});
