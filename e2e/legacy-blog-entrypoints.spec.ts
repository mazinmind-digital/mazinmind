import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

const articles = [
  [
    "how-ai-is-used-during-severe-weather-events-and-blizzards",
    "How AI Is Used During Severe Weather Events and Blizzards"
  ],
  [
    "ai-voice-support-reduce-costs-improve-csat",
    "AI Voice Support: Reduce Costs & Improve CSAT"
  ],
  [
    "ai-implementation-benefits-roi-overhead-consulting",
    "The Business Case for AI: Higher ROI, Lower Overhead, and Faster Production"
  ],
  [
    "how-ai-automation-cuts-ops-costs",
    "How AI Automation Can Cut Operating Costs Without Sacrificing Quality"
  ],
  [
    "seo-in-the-age-of-ai-search",
    "SEO in the Age of AI Search: What Businesses Need to Change Now"
  ],
  [
    "from-idea-to-mvp-using-ai",
    "From Idea to MVP Faster: Using AI in Product Discovery"
  ],
  [
    "predictive-analytics-for-marketing",
    "Predictive Analytics for Marketing Teams: A Practical Starter Guide"
  ],
  [
    "building-trust-in-ai-adoption",
    "Building Trust in AI Adoption Across Your Team"
  ],
  [
    "devops-foundations-for-ai-products",
    "DevOps Foundations for AI Products That Need to Scale"
  ],
  [
    "content-systems-that-rank-and-convert",
    "Content Systems That Rank and Convert"
  ],
  [
    "ai-readiness-checklist-for-smbs",
    "AI Readiness Checklist for Small and Mid-Sized Businesses"
  ],
  [
    "ai-receptionist-boston-missed-calls",
    "AI Receptionist for Boston Small Businesses: How to Stop Losing Leads From Missed Calls"
  ],
  [
    "ai-earthquake-prediction-disaster-recovery",
    "Can AI Predict Earthquakes? How Artificial Intelligence Is Transforming Disaster Forecasting and Recovery"
  ]
] as const;

test("every sitemap article has a real static entrypoint", async ({ page }) => {
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  const shell = readFileSync("dist/index.html", "utf8");
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, location]) => new URL(location))
    .filter((url) => url.origin === "https://mazinmind.digital" &&
      /^\/blog\/[a-z0-9-]+\/?$/.test(url.pathname));
  expect(paths.length).toBeGreaterThan(articles.length);
  for (const url of paths) {
    const pathname = url.pathname.replace(/\/$/, "");
    expect(existsSync(`dist${pathname}/index.html`), `Missing ${url.href}`).toBe(true);
  }
  for (const [slug] of articles) {
    expect(paths.some((url) => url.pathname.replace(/\/$/, "") === "/blog/" + slug)).toBe(true);
    if (slug !== "ai-receptionist-boston-missed-calls") {
      expect(readFileSync(`dist/blog/${slug}/index.html`, "utf8")).toBe(shell);
    }
  }
  // The old standalone article and newer static pages must not be replaced.
  expect(readFileSync("dist/blog/ai-automation-small-business-missed-leads/index.html", "utf8"))
    .toBe(readFileSync("public/blog/ai-automation-small-business-missed-leads/index.html", "utf8"));
  // Inspect each currently generated prerender in an inert document. Unlike a
  // comparison against the shell, this rejects unrelated HTML or commented-out
  // markup as well as missing article-specific titles and canonical links.
  const prerenderedSources = [
    "ai-event-rescheduling",
    "ai-emergency-communications",
    "ai-translation-emergency-updates",
    "ai-power-outage-order-recovery",
    "ai-landslide-mapping-disaster-response",
    "santas-ai-workshop-christmas",
    "avengers-doomsday-ai-superpowers",
    "ai-flood-monitoring-data-quality",
    "ai-winter-storm-dispatch"
  ];
  const parseArticle = (html: string) => page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, "text/html");
    const article = document.querySelector("#root > main > article");
    return {
      titles: Array.from(document.head.querySelectorAll(":scope > title"), (node) => node.textContent),
      canonicals: Array.from(document.head.querySelectorAll(':scope > link[rel="canonical"]'), (node) => node.getAttribute("href")),
      headings: Array.from(article?.querySelectorAll(":scope > h1") ?? [], (node) => node.textContent),
      sections: article?.querySelectorAll(":scope > section").length ?? 0,
    };
  }, html);
  for (const source of prerenderedSources) {
    const post = JSON.parse(readFileSync(`src/data/${source}.json`, "utf8")) as {
      slug: string;
      title: string;
      seoTitle: string;
      canonicalPath: string;
      content: { sections: unknown[] };
    };
    const raw = readFileSync(`dist${post.canonicalPath}index.html`, "utf8");
    expect(post.canonicalPath).toBe(`/blog/${post.slug}/`);
    expect(await parseArticle(raw), `Prerendered article ${post.slug}`).toEqual({
      titles: [post.seoTitle + " | Mazinmind.Digital"],
      canonicals: [new URL(post.canonicalPath, "https://mazinmind.digital").href],
      headings: [post.title],
      sections: post.content.sections.length,
    });
    expect(post.content.sections.length).toBeGreaterThan(0);
  }
  const unrelated = await parseArticle("<title>Unrelated</title><article><h1>Unrelated</h1></article>");
  expect(unrelated.headings).toEqual([]);
  const commented = await parseArticle('<div id="root"><!--<main><article><h1>Hidden</h1></article></main>--></div>');
  expect(commented.headings).toEqual([]);
  expect(readFileSync("dist/blog/index.html", "utf8")).toContain("data-static-blog-index");
  expect(existsSync("dist/blog/this-article-does-not-exist/index.html")).toBe(false);
});

for (const [slug, heading] of articles) {
  test(`direct legacy article /${slug}/ renders article content`, async ({ page }) => {
    const response = await page.goto(`/blog/${slug}/`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    expect(await response?.text()).toBe(readFileSync(`dist/blog/${slug}/index.html`, "utf8"));
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    const back = page.getByRole("link", { name: "Back to blog", exact: true });
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute("href", "/blog");
    await expect(page.locator("article").first()).toBeVisible();
  });
}

test("Boston missed-calls article has matching unique static and rendered SEO", async ({ page }) => {
  const post = JSON.parse(readFileSync("src/data/boston-missed-calls-post.json", "utf8")) as {
    title: string; seoTitle: string; excerpt: string; tags: string[]; canonicalPath: string; image: string;
  };
  const canonical = new URL(post.canonicalPath, "https://mazinmind.digital").href;
  const image = new URL(post.image, canonical).href;
  const title = post.seoTitle + " | Mazinmind.Digital";
  const expectedMeta = [
    ["name", "description", post.excerpt],
    ["name", "keywords", post.tags.join(", ")],
    ["property", "og:type", "article"],
    ["property", "og:title", post.title],
    ["property", "og:description", post.excerpt],
    ["property", "og:url", canonical],
    ["property", "og:image", image],
    ["property", "og:site_name", "MazinMind Digital"],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", post.title],
    ["name", "twitter:description", post.excerpt],
    ["name", "twitter:image", image],
  ];
  const raw = readFileSync(`dist${post.canonicalPath}index.html`, "utf8");
  const rawHead = await page.evaluate(({ raw, expectedMeta }) => {
    const doc = new DOMParser().parseFromString(raw, "text/html");
    return {
      titles: Array.from(doc.head.querySelectorAll("title"), (n) => n.textContent),
      canonicals: Array.from(doc.head.querySelectorAll('link[rel="canonical"]'), (n) => n.getAttribute("href")),
      metadata: expectedMeta.map(([attribute, key]) => Array.from(
        doc.head.querySelectorAll(`meta[${attribute}="${key}"]`), (n) => n.getAttribute("content"))),
      marked: doc.head.querySelectorAll("[data-static-boston-missed-calls-seo]").length,
    };
  }, { raw, expectedMeta });
  expect(rawHead).toEqual({
    titles: [title], canonicals: [canonical], metadata: expectedMeta.map(([, , content]) => [content]), marked: 14,
  });
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, value]) => value)
    .filter((value) => value.replace(/\/$/, "") === canonical.replace(/\/$/, ""))).toEqual([canonical]);
  const imageResponse = await page.request.get(post.image);
  expect(imageResponse.ok()).toBe(true);
  expect(imageResponse.headers()["content-type"]).toMatch(/^image\/webp/);
  await page.goto(post.canonicalPath);
  await expect(page.getByRole("heading", { level: 1, name: post.title, exact: true })).toBeVisible();
  const assertRendered = async () => {
    const cover = page.locator("main figure img");
    await expect(cover).toHaveCount(1);
    await expect(cover).toHaveAttribute("src", post.image);
    await expect(cover).toBeVisible();
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) =>
      img.complete && img.naturalWidth > 0 &&
      img.currentSrc === new URL(img.getAttribute("src") ?? "", document.baseURI).href
    )).toBe(true);
    await expect(page.locator("head title")).toHaveCount(1);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator("head [data-static-boston-missed-calls-seo]")).toHaveCount(0);
    for (const [attribute, key, content] of expectedMeta) {
      const meta = page.locator(`head meta[${attribute}="${key}"]`);
      await expect(meta).toHaveCount(1);
      await expect(meta).toHaveAttribute("content", content);
    }
    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
      nodes.map((n) => JSON.parse(n.textContent ?? "{}")));
    const articleSchema = schemas.filter((schema) => schema["@type"] === "Article");
    expect(articleSchema).toHaveLength(1);
    expect(articleSchema[0].url).toBe(canonical);
    expect(articleSchema[0].mainEntityOfPage["@id"]).toBe(canonical);
    const breadcrumbs = schemas.filter((schema) => schema["@type"] === "BreadcrumbList");
    expect(breadcrumbs).toHaveLength(1);
    expect(breadcrumbs[0].itemListElement.at(-1).item).toBe(canonical);
  };
  await assertRendered();
  const decline = page.getByRole("button", { name: /Decline Optional/i });
  if (await decline.isVisible()) await decline.click();
  await page.getByRole("link", { name: "Back to blog", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/?$/);
  await expect(page.locator("head [data-static-boston-missed-calls-seo]")).toHaveCount(0);
  await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute("content", "https://mazinmind.digital/blog/");
  const articleLink = page.getByRole("heading", { name: post.title, exact: true }).getByRole("link");
  await expect(articleLink).toHaveAttribute("href", post.canonicalPath);
  await articleLink.click();
  await expect(page).toHaveURL(new RegExp(post.canonicalPath + "$"));
  await assertRendered();
});
