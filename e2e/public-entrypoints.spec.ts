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
