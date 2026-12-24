import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { handleInquiryRequest } = require("../lib/inquiry.js");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT || 4173);

process.env.INQUIRY_DEV_ACCEPT = process.env.INQUIRY_DEV_ACCEPT || "1";

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const safe = path.normalize(clean).replace(/^(\.\.[/\\])+/, "");
  const candidates = [];
  if (safe === "/" || safe === "") candidates.push("index.html");
  else {
    candidates.push(safe.replace(/^\//, ""));
    candidates.push(path.join(safe.replace(/^\//, ""), "index.html"));
    if (!path.extname(safe)) candidates.push(safe.replace(/^\//, "") + ".html");
  }
  for (const rel of candidates) {
    const full = path.join(root, rel);
    if (!full.startsWith(root)) continue;
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 20000) req.destroy();
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

const server = http.createServer(async (req, res) => {
  const url = req.url || "/";
  if (url.split("?")[0] === "/api/inquiry") {
    const body = req.method === "POST" ? await readBody(req) : {};
    const result = await handleInquiryRequest(req.method, body, {
      ip: req.socket.remoteAddress || "local",
    });
    if (result.status === 200) {
      fs.appendFileSync(path.join(root, ".inquiry-log.jsonl"), JSON.stringify(body) + "\n");
    }
    return send(res, result.status, JSON.stringify(result.payload), {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
  }

  const file = resolveFile(url);
  if (!file) {
    const notFound = path.join(root, "404.html");
    return send(res, 404, fs.readFileSync(notFound), { "Content-Type": "text/html; charset=utf-8" });
  }
  const ext = path.extname(file);
  send(res, 200, fs.readFileSync(file), { "Content-Type": types[ext] || "application/octet-stream" });
});

server.listen(port, "0.0.0.0", () => {
  console.log("Basement Studio local server at http://127.0.0.1:" + port);
});
