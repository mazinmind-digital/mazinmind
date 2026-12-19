import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const emergencyPost = JSON.parse(readFileSync(new URL("../src/data/ai-emergency-communications.json", import.meta.url), "utf8"));

const base = "https://mazinmind.digital";

const routes = [
  "/",
  "/ai-receptionist",
  "/ai-receptionist-demo",
  "/ai-receptionist-boston",
  "/home-services-automation",
  "/ai-automation-contractors",
  "/lead-follow-up-automation",
  "/revenue-loss-assessment",
  "/services",
  "/services/ai-automation",
  "/services/ai-marketing",
  "/services/devops-cloud",
  "/about",
  "/contact",
  "/faq",
  "/art-gallery",
  "/privacy",
  "/terms",
  "/blog/",
  emergencyPost.canonicalPath,
  "/blog/how-ai-is-used-during-severe-weather-events-and-blizzards",
  "/blog/ai-automation-small-business-missed-leads/",
  "/blog/ai-voice-support-reduce-costs-improve-csat",
  "/blog/ai-implementation-benefits-roi-overhead-consulting",
  "/blog/how-ai-automation-cuts-ops-costs",
  "/blog/seo-in-the-age-of-ai-search",
  "/blog/from-idea-to-mvp-using-ai",
  "/blog/predictive-analytics-for-marketing",
  "/blog/building-trust-in-ai-adoption",
  "/blog/devops-foundations-for-ai-products",
  "/blog/content-systems-that-rank-and-convert",
  "/blog/ai-readiness-checklist-for-smbs",
  "/blog/ai-receptionist-boston-missed-calls",
  "/blog/ai-earthquake-prediction-disaster-recovery",
];

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes
    .map((r) => `  <url>\n    <loc>${base}${r}</loc>\n  </url>`)
    .join("\n") +
  `\n</urlset>\n`;

writeFileSync("dist/sitemap.xml", xml, "utf8");

const robots = `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;
writeFileSync("dist/robots.txt", robots, "utf8");

console.log("Generated dist/sitemap.xml and dist/robots.txt");

// Give the launch article its own HTTP-200 deep link and pre-rendered
// metadata/body on GitHub Pages, without changing the SPA fallback.
const articlePath = 'dist/blog/ai-emergency-communications-small-business';
const articleUrl = new URL(emergencyPost.canonicalPath, base).href;
const articleImage = new URL(emergencyPost.image, base).href;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const renderText = (value) => value.split(/(https?:\/\/[^\s]+)/g).map((part) => {
  if (!/^https?:\/\//.test(part)) return escapeHtml(part);
  const href = part.replace(/[),.;:!?]+$/, "");
  return '<a class="text-primary underline break-all" href="' + escapeHtml(href) + '">' +
    escapeHtml(href) + "</a>" + escapeHtml(part.slice(href.length));
}).join("");
const paragraph = (value) => '<p class="my-4">' + renderText(value) + "</p>";
const staticArticle = [
  '<main class="container max-w-3xl mx-auto px-5 py-12"><article>',
  '<a class="text-primary underline" href="/blog/">Back to blog</a>',
  '<h1 class="text-4xl font-bold my-5">' + escapeHtml(emergencyPost.title) + "</h1>",
  '<p class="my-4">' + escapeHtml(emergencyPost.author) + " · December 19, 2026</p>",
  '<figure><img width="1600" height="900" class="w-full h-auto rounded-lg" src="' +
    escapeHtml(emergencyPost.image) + '" alt="' + escapeHtml(emergencyPost.imageAlt) +
    '"><figcaption>Editorial illustration, not a depiction of the incident.</figcaption></figure>',
  ...emergencyPost.content.intro.map(paragraph),
  ...emergencyPost.content.sections.map(({heading, paragraphs, bullets}) =>
    '<section class="my-8"><h2 class="text-2xl font-semibold">' + escapeHtml(heading) + "</h2>" +
    paragraphs.map(paragraph).join("") + (bullets.length
      ? '<ul class="list-disc pl-6">' + bullets.map(b => "<li>" + renderText(b) + "</li>").join("") + "</ul>"
      : "") + "</section>"),
  paragraph(emergencyPost.content.conclusion),
  "</article></main>",
].join("\n");
const html = readFileSync("dist/index.html", "utf8");
if (!html.includes('<div id="root"></div>') || !html.includes("</head>")) {
  throw new Error("Vite HTML shell did not match the article renderer");
}
const title = emergencyPost.seoTitle + " | Mazinmind.Digital";
const meta = [
  '<link data-rh="true" rel="canonical" href="' + escapeHtml(articleUrl) + '">',
  ...[
    ["name", "description", emergencyPost.excerpt],
    ["property", "og:type", "article"],
    ["property", "og:title", emergencyPost.title],
    ["property", "og:description", emergencyPost.excerpt],
    ["property", "og:url", articleUrl],
    ["property", "og:image", articleImage],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", emergencyPost.title],
    ["name", "twitter:description", emergencyPost.excerpt],
    ["name", "twitter:image", articleImage],
  ].map(([attr, name, content]) => '<meta data-rh="true" ' + attr + '="' + name +
    '" content="' + escapeHtml(content) + '">'),
].join("\n");
mkdirSync(articlePath, { recursive: true });
writeFileSync(articlePath + "/index.html",
  html.replace(/<title>[^<]*<\/title>/, () => "<title>" + escapeHtml(title) + "</title>")
    .replace("</head>", () => meta + "\n</head>")
    .replace('<div id="root"></div>', () => '<div id="root">' + staticArticle + "</div>")
    .replace(/<noscript>[\s\S]*?<\/noscript>/, ""),
  "utf8");
