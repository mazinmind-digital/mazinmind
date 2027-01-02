import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const emergencyPost = JSON.parse(readFileSync(new URL("../src/data/ai-emergency-communications.json", import.meta.url), "utf8"));

const eventReschedulingPost = JSON.parse(readFileSync(new URL("../src/data/ai-event-rescheduling.json", import.meta.url), "utf8"));
const translationPost = JSON.parse(readFileSync(new URL("../src/data/ai-translation-emergency-updates.json", import.meta.url), "utf8"));
const outageRecoveryPost = JSON.parse(readFileSync(new URL("../src/data/ai-power-outage-order-recovery.json", import.meta.url), "utf8"));
const landslideMappingPost = JSON.parse(readFileSync(new URL("../src/data/ai-landslide-mapping-disaster-response.json", import.meta.url), "utf8"));
const christmasWorkshopPost = JSON.parse(readFileSync(new URL("../src/data/santas-ai-workshop-christmas.json", import.meta.url), "utf8"));
const avengersDoomsdayPost = JSON.parse(readFileSync(new URL("../src/data/avengers-doomsday-ai-superpowers.json", import.meta.url), "utf8"));
const floodMonitoringPost = JSON.parse(readFileSync(new URL("../src/data/ai-flood-monitoring-data-quality.json", import.meta.url), "utf8"));
const winterStormDispatchPost = JSON.parse(readFileSync(new URL("../src/data/ai-winter-storm-dispatch.json", import.meta.url), "utf8"));
const staticPosts = [winterStormDispatchPost, floodMonitoringPost, emergencyPost, translationPost, outageRecoveryPost, landslideMappingPost, christmasWorkshopPost, avengersDoomsdayPost];
const base = "https://mazinmind.digital";
const missedCallsPost = JSON.parse(readFileSync(new URL("../src/data/boston-missed-calls-post.json", import.meta.url), "utf8"));
if (missedCallsPost.slug !== "ai-receptionist-boston-missed-calls" ||
    missedCallsPost.canonicalPath !== `/blog/${missedCallsPost.slug}/`) {
  throw new Error("Boston missed-calls canonical must match its public route");
}
const leadSeo = JSON.parse(readFileSync(new URL("../src/data/lead-follow-up-seo.json", import.meta.url), "utf8"));
const leadUrl = new URL(leadSeo.canonical);
const homeSeo = JSON.parse(readFileSync(new URL("../src/data/home-services-seo.json", import.meta.url), "utf8"));
const homeUrl = new URL(homeSeo.canonical);
// Fail the build if SEO data stops identifying the actual generated React route.
if (leadUrl.href !== `${base}/lead-follow-up-automation/`) {
  throw new Error("Lead follow-up canonical must match its public route");
}

if (homeUrl.href !== `${base}/home-services-automation/`) {
  throw new Error("Home services canonical must match its public route");
}

staticPosts.unshift(eventReschedulingPost);

const routes = [
  "/",
  "/ai-receptionist",
  "/ai-receptionist-demo",
  "/ai-receptionist-boston/",
  homeUrl.pathname,
  "/ai-automation-contractors",
  leadUrl.pathname,
  "/revenue-loss-assessment/",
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
  ...staticPosts.map((post) => post.canonicalPath),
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
  missedCallsPost.canonicalPath,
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

// Generate direct HTTP-200 articles without changing the SPA fallback.
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York",
});
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const renderText = (value) => value.split(/(https?:\/\/[^\s]+)/g).map((part) => {
  if (!/^https?:\/\//.test(part)) return escapeHtml(part);
  const rawHref = part.replace(/[),.;:!?]+$/, "");
  const isRevenueAudit = /^https:\/\/mazinmind\.digital\/revenue-loss-assessment\/?$/.test(rawHref);
  const href = isRevenueAudit ? base + "/revenue-loss-assessment/" : rawHref;
  return '<a class="text-primary underline break-all" href="' + escapeHtml(href) + '">' +
    escapeHtml(isRevenueAudit ? "Free Revenue Leak Audit" : href) + "</a>" + escapeHtml(part.slice(rawHref.length));
}).join("");
const paragraph = (value) => '<p class="my-4">' + renderText(value) + "</p>";
const html = readFileSync("dist/index.html", "utf8");
if (!html.includes('<div id="root"></div>') || !html.includes("</head>")) {
  throw new Error("Vite HTML shell did not match the article renderer");
}
for (const post of staticPosts) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || post.canonicalPath !== `/blog/${post.slug}/`) {
    throw new Error("Invalid static article path: " + post.slug);
  }
  const articlePath = "dist/blog/" + post.slug;
  const articleUrl = new URL(post.canonicalPath, base).href;
  const articleImage = new URL(post.image, base).href;
  const staticArticle = [
    '<main class="container max-w-3xl mx-auto px-5 py-12"><article>',
    '<a class="text-primary underline" href="/blog/">Back to blog</a>',
    '<h1 class="text-4xl font-bold my-5">' + escapeHtml(post.title) + "</h1>",
    '<p class="my-4">' + escapeHtml(post.author) + " · " + escapeHtml(dateFormatter.format(new Date(post.publishedAt))) + "</p>",
    '<figure><img width="1600" height="900" class="w-full h-auto rounded-lg" src="' +
      escapeHtml(post.image) + '" alt="' + escapeHtml(post.imageAlt) +
      '"><figcaption>' + escapeHtml(post.imageCaption ?? "Editorial illustration, not a depiction of the incident.") + '</figcaption></figure>',
    ...post.content.intro.map(paragraph),
    ...post.content.sections.map(({heading, paragraphs, bullets}) =>
      '<section class="my-8"><h2 class="text-2xl font-semibold">' + escapeHtml(heading) + "</h2>" +
      paragraphs.map(paragraph).join("") + (bullets.length
        ? '<ul class="list-disc pl-6">' + bullets.map(b => "<li>" + renderText(b) + "</li>").join("") + "</ul>"
        : "") + "</section>"),
    paragraph(post.content.conclusion),
    "</article></main>",
  ].join("\n");
  const title = post.seoTitle + " | Mazinmind.Digital";
  const meta = [
    '<link data-rh="true" rel="canonical" href="' + escapeHtml(articleUrl) + '">',
    ...[
      ["name", "description", post.excerpt],
      ["property", "og:type", "article"],
      ["property", "og:title", post.title],
      ["property", "og:description", post.excerpt],
      ["property", "og:url", articleUrl],
      ["property", "og:image", articleImage],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", post.title],
      ["name", "twitter:description", post.excerpt],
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
}

// Give the blog landing route its own HTTP-200 index. The fallback lists only
// articles that this same build generated as real, directly accessible pages.
// The SPA still renders the full, searchable archive once JavaScript loads.
const blogSeo = JSON.parse(readFileSync(new URL("../src/data/blog-index-seo.json", import.meta.url), "utf8"));
const blogMarker = 'data-static-blog-index="true"';
if (!/<title>[^<]*<\/title>/.test(html)) throw new Error("Missing Vite title");
const blogHead = [
  '<link ' + blogMarker + ' rel="canonical" href="' + escapeHtml(blogSeo.canonical) + '">',
  ...blogSeo.meta.map(({attribute, key, content}) => {
    if (!["name", "property"].includes(attribute)) throw new Error("Unexpected blog meta attribute");
    return '<meta ' + blogMarker + ' ' + attribute + '="' + escapeHtml(key) + '" content="' + escapeHtml(content) + '">';
  }),
].join("\n");
const recentArticles = [...staticPosts].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
const blogFallback = [
  '<main class="container max-w-3xl mx-auto px-5 py-12">',
  '<h1 class="text-4xl font-bold my-5">MazinMind Blog</h1>',
  '<p class="my-4">' + escapeHtml(blogSeo.meta.find(({key}) => key === "description").content) + '</p>',
  '<h2 class="text-2xl font-semibold my-5">Recent articles</h2>',
  '<ul class="space-y-6">',
  ...recentArticles.map((post) => '<li><article><h3 class="text-xl font-semibold"><a class="text-primary underline" href="' +
    escapeHtml(post.canonicalPath) + '">' + escapeHtml(post.title) + '</a></h3><p class="my-2">' + escapeHtml(post.excerpt) + '</p></article></li>'),
  '</ul><p class="my-4">Enable JavaScript for the full searchable archive.</p>',
  '<a class="text-primary underline" href="/">MazinMind Digital home</a></main>',
].join("\n");
mkdirSync("dist/blog", { recursive: true });
writeFileSync("dist/blog/index.html",
  html.replace(/<title>[^<]*<\/title>/, () => '<title ' + blogMarker + '>' + escapeHtml(blogSeo.title) + '</title>')
    .replace("</head>", () => blogHead + "\n</head>")
    .replace('<div id="root"></div>', () => '<div id="root">' + blogFallback + '</div>')
    .replace(/<noscript>[\s\S]*?<\/noscript>/, ""),
  "utf8");
