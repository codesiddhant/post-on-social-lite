// Meta takes no file, it fetches one from a public address. For the minute of the post this computer gives it one: a small server that knows only the files of this post, each under a name nobody
// can guess, and a tunnel to it. Afterwards both are gone. Files that are https links already need none of it.
//   1. Pinggy over ssh: ssh is part of macOS, Linux and Windows, so there is nothing to install and no account to make.
//   2. Cloudflare's quick tunnel, when `cloudflared` is there. Since the middle of December 2026 its new names need between half a minute and twenty minutes to appear
//      (github.com/cloudflare/cloudflared/issues/1835), so it is the second choice, and we ask the name servers of the zone themselves: a question asked too early is remembered as "unknown".
// Both services see the file on its way. It is a post, and public a minute later; nothing else ever goes that way.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import dns from "node:dns/promises";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { HOME } from "./home.mjs";

const TYPE = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".mov": "video/quicktime" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), SSH = () => process.env.PL_SSH || "ssh", CLOUDFLARED = () => process.env.PL_CLOUDFLARED || "cloudflared";

export const HOW_TO = "Instagram and Threads fetch the file from a public address, and none could be made from here.\n  - Is this computer online, and does its network let ssh out (port 443)? Try once more in a minute.\n  - Or install cloudflared (Mac: brew install cloudflared, Windows: winget install --id Cloudflare.cloudflared), and run the same line again.\n  - Or put the file on your own website and write its https address into \"files\".";

const there = (cmd, args) => new Promise((ok) => { const p = spawn(cmd, args, { stdio: "ignore" }); p.on("error", () => ok(false)); p.on("exit", () => ok(true)); });
export const ways = async () => ({ ssh: await there(SSH(), ["-V"]), cloudflared: await there(CLOUDFLARED(), ["--version"]) });

/** Starts a program and waits for an address in what it says. */
async function start(cmd, args, find, seconds) {
  const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }); let said = "", gone = false;
  p.on("error", () => { gone = true; }); p.on("exit", () => { gone = true; }); for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { said = (said + d).slice(-20_000); });
  for (let i = 0; i < seconds * 5; i++) { const a = find(said); if (a) return { base: a, stop: () => p.kill() }; if (gone) break; await sleep(200); }
  p.kill(); return null;
}

async function pinggy(port) {
  fs.mkdirSync(HOME, { recursive: true, mode: 0o700 });
  // its own list of known computers and no key of the person: the tunnel gets nothing it does not need
  const args = ["-F", "none", "-p", "443", "-o", "StrictHostKeyChecking=accept-new", "-o", `UserKnownHostsFile=${path.join(HOME, "known_hosts").replaceAll("\\", "/")}`, "-o", "PubkeyAuthentication=no", "-o", "ConnectTimeout=10", "-o", "ServerAliveInterval=20", "-o", "ExitOnForwardFailure=yes", `-R0:127.0.0.1:${port}`, "free.pinggy.io"];
  return start(SSH(), args, (s) => { const all = (s.match(/https:\/\/[a-z0-9.-]+/g) || []).filter((a) => /pinggy/.test(a) && !/\/\/(dashboard|www)\.|\/\/pinggy\.io/.test(a)); return all.find((a) => a.endsWith("pinggy-free.link")) || (all.length > 1 ? all[0] : ""); }, 20);
}

async function cloudflare(port, tell) {
  const t = await start(CLOUDFLARED(), ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${port}`], (s) => /https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(s)?.[0], 25); if (!t) return null;
  try {
    const own = new dns.Resolver({ timeout: 2000, tries: 1 }), host = new URL(t.base).hostname; own.setServers((await Promise.all((await dns.resolveNs("trycloudflare.com")).map((n) => dns.resolve4(n)))).flat());
    for (let i = 0; i < 360; i++) { if (await own.resolve4(host).then((a) => a.length, () => 0)) break; if (i === 15) tell("Cloudflare gave a name that the internet does not know yet. That can take some minutes these days. Waiting …"); await sleep(1000); }
    await sleep(1500);
  } catch { await sleep(20_000); }
  return t;
}

/** { base, link(file), close() }. `tell` gets a line for the person. */
export async function open(tell = () => {}) {
  const files = new Map();
  const server = http.createServer((req, res) => {
    const f = files.get(new URL(req.url, "http://x").pathname.slice(1));
    if (!f || !["GET", "HEAD"].includes(req.method)) { res.writeHead(404, { "X-Robots-Tag": "noindex" }); return res.end(); }
    if (f === "hello") { res.writeHead(200, { "X-Robots-Tag": "noindex" }); return res.end("hello"); }
    const size = fs.statSync(f).size, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ""), head = { "Content-Type": TYPE[path.extname(f).toLowerCase()] || "application/octet-stream", "Accept-Ranges": "bytes", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" };
    let from = 0, to = size - 1;
    if (m && (m[1] || m[2])) { if (m[1]) { from = Number(m[1]); if (m[2]) to = Math.min(to, Number(m[2])); } else from = Math.max(0, size - Number(m[2])); if (from > to) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); } head["Content-Range"] = `bytes ${from}-${to}/${size}`; }
    res.writeHead(head["Content-Range"] ? 206 : 200, { ...head, "Content-Length": to - from + 1 });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(f, { start: from, end: to }).on("error", () => res.destroy()).pipe(res);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const port = server.address().port, name = (ext = "") => crypto.randomBytes(24).toString("hex") + ext; let way = process.env.PL_ADDRESS ? { base: process.env.PL_ADDRESS.replace("PORT", port), stop() {} } : null;
  const shut = () => { way?.stop(); server.close(); server.closeAllConnections?.(); };
  if (!way) {
    tell("Making a public address for the file …");
    // an address counts when a small answer of ours really comes back through it, asked for the way Meta asks
    const works = async (w) => { const id = name(); files.set(id, "hello"); for (let i = 0; i < 5; i++) { if (await fetch(`${w.base}/${id}`, { headers: { "User-Agent": "facebookexternalhit/1.1" }, signal: AbortSignal.timeout(8000) }).then(async (r) => r.ok && (await r.text()) === "hello", () => false)) return true; await sleep(1500); } return false; };
    for (const make of [() => pinggy(port), () => cloudflare(port, tell)]) { const w = await make(); if (!w) continue; if (await works(w)) { way = w; break; } w.stop(); }
    if (!way) { shut(); throw new Error(HOW_TO); }
  }
  return { base: way.base, close: shut, link: async (f) => { if (f.address) return f.address; const id = name(path.extname(f.path).toLowerCase()); files.set(id, f.path); return `${way.base}/${id}`; } };
}
