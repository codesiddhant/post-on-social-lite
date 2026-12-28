// The page where the person pastes the login of their own account. It lives on this computer only (127.0.0.1), for a quarter of an hour, under an address nobody can guess, so the login never
// has to pass through a chat, a command line or somebody's server.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import http from "node:http";
import { esc } from "./phone.js";

const STEPS = {
  instagram: ["Open <a href=\"https://developers.facebook.com/apps\" target=\"_blank\" rel=\"noreferrer\">your Meta app</a>, then Instagram, <b>API setup with Instagram login</b>.", "Under <b>Generate access tokens</b> add your account and press <b>Generate token</b>. Allow basic access and content publishing.", "Copy the long line and paste it here."],
  threads: ["Open <a href=\"https://developers.facebook.com/apps\" target=\"_blank\" rel=\"noreferrer\">your Meta app</a>, then <b>Access the Threads API</b>, <b>Settings</b>.", "In the <b>User Token Generator</b> press <b>Generate access token</b> beside your profile.", "Copy the long line and paste it here."],
};
const NAME = { instagram: "Instagram", threads: "Threads" };

const page = (where, action, { said = "", good = false } = {}) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Connect ${NAME[where]}</title><style>
:root { color-scheme: dark; } * { box-sizing: border-box; } body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: radial-gradient(900px 600px at 50% -10%, #2a130a, transparent), #0b090c; color: #f4f0ec; font: 400 17px/1.6 -apple-system, "Segoe UI", Roboto, system-ui, sans-serif; padding: 24px; }
main { width: min(560px, 100%); } h1 { font-size: 40px; letter-spacing: -.03em; line-height: 1.05; margin: 0 0 20px; } ol { padding-left: 22px; margin: 0 0 24px; color: #d8d0d2; } li { margin: 8px 0; } a { color: #ff9b73; } label { display: block; font-weight: 600; margin-bottom: 8px; }
input { width: 100%; font: inherit; padding: 14px 16px; border-radius: 14px; border: 1px solid #453d49; background: #161318; color: inherit; } button { margin-top: 14px; width: 100%; min-height: 54px; border: 0; border-radius: 99px; background: #ff5a1f; color: #160600; font: inherit; font-weight: 700; cursor: pointer; } .said { padding: 14px 16px; border-radius: 14px; background: #2a1512; color: #ffb4a0; margin: 0 0 18px; } .good { background: #10271a; color: #9ee8bd; } small { display: block; margin-top: 18px; color: #9b929a; }
</style></head><body><main><h1>${good ? "Connected." : `Connect ${NAME[where]}`}</h1>${said ? `<p class="said${good ? " good" : ""}">${esc(said)}</p>` : ""}${good ? "" : `<ol>${STEPS[where].map((s) => `<li>${s}</li>`).join("")}</ol>
<form method="post" action="${action}"><label for="t">The access token</label><input id="t" name="token" type="password" autocomplete="off" spellcheck="false" required autofocus><button>Connect</button></form><small>It stays on this computer, in a file only you can read. This page closes by itself.</small>`}</main></body></html>`;

function show(url) {
  if (process.env.PL_NO_BROWSER) return;
  const [cmd, args] = process.platform === "darwin" ? ["open", [url]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : ["xdg-open", [url]];
  spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

/** Waits until a login that works was pasted. `use(token)` answers with the name of the account or throws a sentence. */
export function ask(where, use, tell) {
  const key = crypto.randomBytes(18).toString("base64url");
  return new Promise((ok, no) => {
    const server = http.createServer((req, res) => {
      const say = (code, html) => { res.writeHead(code, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" }); res.end(html); };
      const host = /^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.host || ""), mine = req.url === `/${key}`;
      if (!host || !mine) return say(404, "Nothing here.");
      if (req.method === "GET") return say(200, page(where, `/${key}`));
      if (req.method !== "POST" || (req.headers.origin && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(req.headers.origin))) return say(405, "No.");
      let body = ""; req.on("data", (d) => { body += d; if (body.length > 20_000) req.destroy(); });
      req.on("end", async () => {
        const token = (new URLSearchParams(body).get("token") || "").trim();
        try { const name = await use(token); say(200, page(where, "", { said: `${NAME[where]} @${name} is connected. You can close this page and go back to your agent.`, good: true })); end(); ok(name); }
        catch (e) { say(200, page(where, `/${key}`, { said: e.message })); }
      });
    });
    const timer = setTimeout(() => { end(); no(new Error("Nobody pasted a login in 15 minutes. Start again when you are ready.")); }, 15 * 60_000);
    const end = () => { clearTimeout(timer); server.close(); setTimeout(() => server.closeAllConnections?.(), 500).unref(); };
    server.listen(0, "127.0.0.1", () => { const url = `http://127.0.0.1:${server.address().port}/${key}`; tell(url); show(url); });
  });
}
