// Minimal static server for local development.
//   npm run dev     serves site/ (edits show on reload)
//   npm start       builds, then serves dist/ exactly as GitHub Pages will
import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { renderTex } from "./tex.mjs";
import { searchScript } from "./search-index.mjs";

const root = join(import.meta.dirname, "..", process.argv[2] === "dist" ? "dist" : "site");
const port = Number(process.env.PORT) || 8000;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json", ".zip": "application/zip", ".woff2": "font/woff2" };

createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "");
  if (path === "" || path.endsWith("/")) path += "index.html";
  const file = join(root, normalize(path));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  // the search index exists only in dist/; for site/ it is made on request
  const index = root.endsWith("site") && path.match(/^js\/search-(tr|en)\.js$/);
  if (index) { res.writeHead(200, { "content-type": types[".js"], "cache-control": "no-cache" }).end(searchScript(root, index[1])); return; }
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404, { "content-type": "text/plain" }).end("404 Not Found"); return; }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" });
  // site/ holds formulas as TeX; typeset them as the build does (dist/ is already typeset)
  if (file.endsWith(".html") && root.endsWith("site")) res.end(renderTex(readFileSync(file, "utf8"), path));
  else createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Serving ${root} at http://localhost:${port}/`));
