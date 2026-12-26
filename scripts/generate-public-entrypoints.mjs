import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Only known, public application routes currently advertised in the sitemap.
// GitHub Pages' SPA fallback responds 404 even when React renders the route.
// Materialize directory index files, just as the receptionist generator does.
// Preserve React route content and client-side Helmet metadata; this is an
// HTTP entrypoint repair, not a prerender or route-specific static SEO change.
const routes = [
  "home-services-automation",
  "ai-automation-contractors",
  "lead-follow-up-automation",
  "services",
  "services/ai-automation",
  "services/ai-marketing",
  "services/devops-cloud",
  "about",
  "contact",
  "faq",
  "art-gallery",
  "privacy",
  "terms"
];
const shell = readFileSync("dist/index.html", "utf8");
if (!shell.includes('<div id="root"></div>') || !shell.includes("</head>")) {
  throw new Error("Unexpected Vite HTML shell");
}
for (const route of routes) {
  const directory = `dist/${route}`;
  const path = `${directory}/index.html`;
  mkdirSync(directory, { recursive: true });
  // Never overwrite specialized generated pages. Re-running the generator
  // on the same build is safe; a conflict should fail loudly.
  if (existsSync(path)) {
    if (readFileSync(path, "utf8") !== shell) {
      throw new Error(`Conflicting generated public entrypoint: ${route}`);
    }
    continue;
  }
  writeFileSync(path, shell, { encoding: "utf8", flag: "wx" });
}
console.log(`Generated ${routes.length} direct public entrypoints`);
