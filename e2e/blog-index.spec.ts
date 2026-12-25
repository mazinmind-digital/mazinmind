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
