import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// GitHub Pages serves an index.html in each directory with HTTP 200; its
// application-wide 404.html alone would return 404 for these public URLs.
// Keep the existing SPA router and query string handling on every route.
for (const route of ["ai-receptionist", "ai-receptionist-boston", "ai-receptionist-demo"]) {
  mkdirSync("dist/" + route, { recursive: true });
  copyFileSync("dist/index.html", "dist/" + route + "/index.html");
}

// The widget route is deliberately not indexed. Keep Helmet's noindex
// directive in the client, and provide it in the first HTTP response as well.
const shell = readFileSync("dist/index.html", "utf8");
if (!shell.includes("</head>")) throw new Error("Unexpected Vite HTML shell");
mkdirSync("dist/chat", { recursive: true });
writeFileSync(
  "dist/chat/index.html",
  shell.replace("</head>", '<meta data-rh="true" name="robots" content="noindex, nofollow">\n</head>'),
  "utf8",
);
