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

test("every sitemap article has a real static entrypoint", () => {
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
  expect(readFileSync("dist/blog/avengers-doomsday-ai-superpowers/index.html", "utf8")).not.toBe(shell);
  expect(readFileSync("dist/blog/index.html", "utf8")).toContain("data-static-blog-index");
  expect(existsSync("dist/blog/this-article-does-not-exist/index.html")).toBe(false);
});

for (const [slug, heading] of articles) {
  test(`direct legacy article /${slug}/ renders article content`, async ({ page }) => {
    const response = await page.goto(`/blog/${slug}/`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    expect(await response?.text()).toBe(readFileSync(`dist/blog/${slug}/index.html`, "utf8"));
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to blog", exact: true })).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
  });
}
