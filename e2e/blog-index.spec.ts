import { expect, test } from "@playwright/test";

test("blog landing has a static entry and searchable archive", async ({ page, request }) => {
  const { readFileSync } = await import("node:fs");
  const seo = JSON.parse(readFileSync("src/data/blog-index-seo.json", "utf8")) as {
    title: string;
    canonical: string;
    meta: { attribute: "name" | "property"; key: string; content: string }[];
  };
  const staticIndex = readFileSync("dist/blog/index.html", "utf8");
  const response = await request.get("/blog/");
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe(staticIndex);
  expect(staticIndex).toContain('data-static-blog-index="true" rel="canonical" href="' + seo.canonical + '"');
  expect(staticIndex).toContain(seo.title);
  expect(staticIndex).toContain('href="/blog/santas-ai-workshop-christmas/"');
  expect(staticIndex).toContain('href="/blog/ai-landslide-mapping-disaster-response/"');
  expect((await request.get("/blog/santas-ai-workshop-christmas/")).status()).toBe(200);

  await page.goto("/blog/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/MAZINMIND BLOG/i);
  await expect(page).toHaveTitle(seo.title);
  await expect(page.locator("head [data-static-blog-index]")).toHaveCount(0);
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", seo.canonical);
  for (const { attribute, key, content } of seo.meta) {
    const tag = page.locator('head meta[' + attribute + '="' + key + '"]');
    await expect(tag).toHaveCount(1);
    await expect(tag).toHaveAttribute("content", content);
  }
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await page.getByRole("textbox", { name: "Search blog posts" }).fill("Santa");
  await expect(page.getByRole("heading", { name: "What If Santa Ran His Workshop with AI?" })).toBeVisible();
  await page.getByRole("heading", { name: "What If Santa Ran His Workshop with AI?" }).getByRole("link").click();
  await expect(page).toHaveURL(/\/blog\/santas-ai-workshop-christmas\/?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What If Santa Ran His Workshop with AI?");
  await expect(page.locator("head [data-static-blog-index]")).toHaveCount(0);
  await expect(page.locator('head link[rel="canonical"]')).not.toHaveAttribute("href", seo.canonical);
});

test("new flood article uses its canonical URL and exposes questions as content", async ({ page, request }) => {
  const path = "/blog/ai-flood-monitoring-data-quality/";
  const canonical = "https://mazinmind.digital" + path;
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("Can AI flood monitoring replace official warnings?");
  expect(html).toContain("What happens when a flood sensor goes offline?");
  expect(html).toContain('rel="canonical" href="' + canonical + '"');
  await page.goto("/blog/");
  const archiveScripts = page.locator('head script[type="application/ld+json"][data-blog-archive-schema]');
  await expect(archiveScripts).toHaveCount(3);
  const schemas = await archiveScripts.allTextContents();
  const parsed = schemas.map((s) => JSON.parse(s));
  const item = parsed.find((s) => s["@type"] === "ItemList").itemListElement.find((i: { name: string }) => i.name === "AI Flood Monitoring: When the Sensor Goes Silent");
  expect(item.url).toBe(canonical);
  const posting = parsed.find((s) => s["@graph"])["@graph"].find((i: { headline: string }) => i.headline === item.name);
  expect(posting.url).toBe(canonical);
  expect(posting.mainEntityOfPage).toBe(canonical);
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  const article = page.getByRole("heading", { name: item.name }).getByRole("link");
  await expect(article).toHaveAttribute("href", path);
  await article.click();
  await expect(page).toHaveURL(new RegExp(path + "$"));
  await expect(archiveScripts).toHaveCount(0);
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.getByText(/Can AI flood monitoring replace official warnings\?/)).toBeVisible();
});

test("winter dispatch article has a canonical entry, visible FAQ and audit link", async ({ page, request }) => {
  const path = "/blog/ai-winter-storm-dispatch/";
  const canonical = "https://mazinmind.digital" + path;
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('rel="canonical" href="' + canonical + '"');
  expect(html).toContain("Can AI dispatch override an official road closure?");
  expect(html).toContain("What if the road status is unavailable?");
  expect(html).toContain('href="https://mazinmind.digital/revenue-loss-assessment/"');
  expect(html).toContain(">Free Revenue Leak Audit</a>");
  const coverResponse = await request.get("/images/blog/ai-winter-storm-dispatch.webp");
  expect(coverResponse.status()).toBe(200);
  expect(coverResponse.headers()["content-type"]).toMatch(/^image\/webp(?:;|$)/i);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("<loc>" + canonical + "</loc>");
  await page.goto("/blog/");
  const article = page.getByRole("heading", { name: "AI Winter Storm Dispatch: When a Road Closure Must Win" }).getByRole("link");
  await expect(article).toHaveAttribute("href", path);
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await article.click();
  await expect(page).toHaveURL(new RegExp(path + "$"));
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.getByText(/Can AI dispatch override an official road closure\?/)).toBeVisible();
  const cover = page.getByRole("img", { name: "Neon graffiti illustration of an abstract snowy mountain highway blocked by a barrier, with cyan network lines and the MazinMind robot logo.", exact: true });
  await expect(cover).toBeVisible();
  await expect(cover).toHaveAttribute("src", "/images/blog/ai-winter-storm-dispatch.webp");
  await expect.poll(() => cover.evaluate((element) => {
    const image = element as HTMLImageElement;
    return [image.complete, image.naturalWidth, image.naturalHeight];
  })).toEqual([true, 1600, 900]);
  await expect(page.getByRole("link", { name: "Free Revenue Leak Audit" }).last()).toHaveAttribute("href", "https://mazinmind.digital/revenue-loss-assessment/");
});


test("event rescheduling article has canonical metadata, visible FAQ and verified cover", async ({ page, request }) => {
  const path = "/blog/ai-event-rescheduling/";
  const canonical = "https://mazinmind.digital" + path;
  const response = await request.get(path);
  expect(response.status()).toBe(200);
  const raw = await response.text();
  expect(raw).toContain('rel="canonical" href="' + canonical + '"');
  expect(raw).toContain("Can AI decide whether an event should be postponed?");
  expect(raw).toContain(">Free Revenue Leak Audit</a>");
  const cover = await request.get("/images/blog/ai-event-rescheduling.webp");
  expect(cover.status()).toBe(200);
  expect(cover.headers()["content-type"]).toMatch(/^image\/webp(?:;|$)/i);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].filter(([, url]) => url === canonical)).toHaveLength(1);
  await page.goto("/blog/");
  const article = page.getByRole("heading", { name: "AI Event Rescheduling: One Change, Many Systems", exact: true }).getByRole("link");
  await expect(article).toHaveAttribute("href", path);
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await article.click();
  await expect(page).toHaveURL(new RegExp(path + "$"));
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.getByText(/Can AI decide whether an event should be postponed\?/)).toBeVisible();
  const img = page.getByRole("img", { name: "Neon graffiti-style illustration of an empty event plaza and a glowing calendar connecting tickets, staff and vendor records, with the MazinMind robot logo.", exact: true });
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute("src", "/images/blog/ai-event-rescheduling.webp");
  await expect.poll(() => img.evaluate((element) => {
    const image = element as HTMLImageElement;
    return [image.complete, image.naturalWidth, image.naturalHeight,
      image.currentSrc === new URL("/images/blog/ai-event-rescheduling.webp", document.baseURI).href];
  })).toEqual([true, 1600, 900, true]);
  await expect(page.getByRole("link", { name: "Free Revenue Leak Audit" }).last()).toHaveAttribute("href", "https://mazinmind.digital/revenue-loss-assessment/");
});
