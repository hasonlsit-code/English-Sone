// Usage: node docs/design/render/render.mjs <scene> [--view wide] [--layers back,cast,front|flat] [--w 1600] [--h 900] [--spp 300] [--out dir]
// Bundles the scene code, opens it in headless Chrome, and saves linear float layers for grade.py.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../../..");
const [scene, ...rest] = process.argv.slice(2);
const opt = { view: "wide", layers: "back,cast,front", w: "1600", h: "900", spp: "300", out: path.join(tmpdir(), "places") };
for (let i = 0; i < rest.length; i += 2) opt[rest[i].slice(2)] = rest[i + 1];
mkdirSync(opt.out, { recursive: true });

const bundle = await build({
  entryPoints: [path.join(here, "page.js")],
  bundle: true,
  write: false,
  format: "esm",
  alias: { "@": path.join(repo, "src") },
  nodePaths: [path.join(repo, "node_modules")],
});
const js = bundle.outputFiles[0].contents;
const chromePath =
  process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
// Kept between runs: compiling the tracer shader takes most of a minute, the cached copy is instant.
const profile = path.join(tmpdir(), `places-chrome-${process.env.SLOT ?? 0}`);
let chrome;

process.on("SIGTERM", () => (chrome?.kill(), process.exit(1)));

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "POST") {
    const parts = [];
    req.on("data", (d) => parts.push(d));
    req.on("end", () => {
      const body = Buffer.concat(parts);
      if (url.pathname === "/log") console.log(body.toString());
      if (url.pathname === "/save") writeFileSync(path.join(opt.out, url.searchParams.get("name")), body);
      res.end("ok");
      if (url.pathname === "/done") {
        chrome.kill();
        server.close();
        server.closeAllConnections();
        process.exit(body.toString() === "ok" ? 0 : 1);
      }
    });
    return;
  }
  if (url.pathname === "/") {
    res.setHeader("content-type", "text/html");
    return res.end("<!doctype html><body><script type=module src=/page.js></script>");
  }
  if (url.pathname === "/page.js") {
    res.setHeader("content-type", "text/javascript");
    return res.end(js);
  }
  if (url.pathname === "/valley.webp") return res.end(readFileSync(path.join(here, "valley.webp")));
  const file = path.join(repo, "public", path.normalize(url.pathname));
  if (existsSync(file)) return res.end(readFileSync(file));
  res.statusCode = 404;
  res.end();
});
server.listen(0, "127.0.0.1", () => {
  const q = new URLSearchParams({ scene, ...opt });
  chrome = spawn(chromePath, [
    "--headless=new",
    `--user-data-dir=${profile}`,
    "--force_high_performance_gpu",
    "--enable-gpu",
    "--ignore-gpu-blocklist",
    "--no-first-run",
    "--disable-background-timer-throttling",
    "--disable-extensions",
    `http://127.0.0.1:${server.address().port}/?${q}`,
  ]);
});
