import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const shell = readFileSync("dist/index.html", "utf8");
if (!shell.includes("</head>") || !/<title>[^<]*<\/title>/.test(shell)) {
  throw new Error("Unexpected Vite HTML shell");
}
// Like the static blog archive metadata, this is shared JSON intentionally:
// both Vite/TypeScript and the plain Node 20-compatible postbuild use it
// directly, with no TypeScript loader, duplicate copy, or extra dependency.
const bostonSeo = JSON.parse(readFileSync(new URL("../src/data/ai-receptionist-boston-seo.json", import.meta.url), "utf8"));
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

// Mark only the Boston metadata so the SPA can replace it on load and during
// navigation. The unmodified shell remains available for the other routes.
const marker = 'data-static-receptionist-seo="true"';
const bostonHead = [
  '<link ' + marker + ' rel="canonical" href="' + escapeHtml(bostonSeo.canonical) + '">',
  ...bostonSeo.meta.map(({ attribute, key, content }) => {
    if (!["name", "property"].includes(attribute)) throw new Error("Unexpected meta attribute");
    return '<meta ' + marker + ' ' + attribute + '="' + escapeHtml(key) + '" content="' + escapeHtml(content) + '">';
  }),
].join("\n");
const bostonShell = shell
  .replace(/<title>[^<]*<\/title>/, () => '<title ' + marker + '>' + escapeHtml(bostonSeo.title) + '</title>')
  .replace("</head>", () => bostonHead + "\n</head>");

// GitHub Pages serves an index.html in each directory with HTTP 200; its
// application-wide 404.html alone would return 404 for these public URLs.
for (const route of ["ai-receptionist", "ai-receptionist-boston", "ai-receptionist-demo"]) {
  mkdirSync("dist/" + route, { recursive: true });
  writeFileSync("dist/" + route + "/index.html", route === "ai-receptionist-boston" ? bostonShell : shell, "utf8");
}

// The widget route is deliberately not indexed. Keep Helmet's noindex
// directive in the client, and provide it in the first HTTP response as well.
mkdirSync("dist/chat", { recursive: true });
writeFileSync(
  "dist/chat/index.html",
  shell.replace("</head>", '<meta data-rh="true" name="robots" content="noindex, nofollow">\n</head>'),
  "utf8",
);

// The remaining public SPA pages also need real GitHub Pages entrypoints.
await import("./generate-public-entrypoints.mjs");
