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
    expect(readFileSync(`dist/blog/${slug}/index.html`, "utf8")).toBe(shell);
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
    "avengers-doomsday-ai-superpowers"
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
