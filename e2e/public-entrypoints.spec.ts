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
    "Convert More Leads"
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
    expect(readFileSync(`dist/${route}/index.html`, "utf8")).toBe(shell);
    expect(sitemap).toContain(`<loc>https://mazinmind.digital/${route}</loc>`);
  }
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
    await expect(page.getByRole("heading", { level: 1, name: new RegExp(heading, "i") })).toBeVisible();
  });
}
