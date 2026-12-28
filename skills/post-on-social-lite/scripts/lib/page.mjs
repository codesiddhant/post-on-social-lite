// The page `look` writes beside the post file: the post on a phone, and what there is to say about it. One file, opened from the disk, nothing loaded from the internet.
import fs from "node:fs";
import path from "node:path";
import { css, esc, grid, instagram, threads } from "./phone.js";
import { stops } from "./rules.js";

const MARK = { stop: "Stop", look: "Look", good: "Good" };
export const list = (findings) => ["stop", "look", "good"].map((l) => findings.filter((f) => f.level === l)).flat().map((f) => `<li class="${f.level}"><b>${MARK[f.level]}</b><div><p>${esc(f.text)}</p>${f.fix ? `<p class="fix">${esc(f.fix)}</p>` : ""}<small>${f.on}</small></div></li>`).join("");

export function write(post, findings, who) {
  const bad = stops(findings).length, reel = post.kind === "reel" && post.to.includes("instagram"), file = post.file.replace(/\.json$/i, "") + ".look.html";
  const say = bad ? `${bad} ${bad === 1 ? "thing" : "things"} Meta would refuse.` : "Ready. Nothing has been sent.";
  fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Look first: ${esc(path.basename(post.file))}</title><style>
:root { color-scheme: dark; --ink: #0b090c; --paper: #f4f0ec; --quiet: #b3aab0; --line: rgba(244,240,236,.13); --orange: #ff5a1f; }
* { box-sizing: border-box; } body { margin: 0; background: radial-gradient(1200px 700px at 70% -10%, #2a130a, transparent), var(--ink); color: var(--paper); font: 400 16px/1.55 -apple-system, "Segoe UI", Roboto, system-ui, sans-serif; padding: clamp(20px, 4vw, 56px); }
h1 { font-size: clamp(30px, 4.4vw, 54px); letter-spacing: -.03em; line-height: 1.04; margin: 0 0 8px; } h2 { font-size: 15px; font-weight: 600; margin: 0 0 14px; color: var(--quiet); } header p { margin: 0 0 clamp(24px, 4vw, 48px); color: var(--quiet); font-size: 18px; } header p.bad { color: #ff9b73; }
main { display: flex; flex-wrap: wrap; gap: clamp(28px, 4vw, 60px); align-items: flex-start; } aside { flex: 1 1 320px; max-width: 560px; display: grid; gap: 34px; }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; } li { display: grid; grid-template-columns: 58px 1fr; gap: 12px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 16px; background: rgba(255,255,255,.03); } li p { margin: 0; overflow-wrap: anywhere; } li small { color: var(--quiet); } li b { font-weight: 700; } .stop b { color: #ff6b57; } .look b { color: #ffc24b; } .good b { color: #57d38c; } .fix { color: var(--quiet); font-size: 14px; }
.sw { display: inline-flex; align-items: center; gap: 10px; margin-top: 18px; cursor: pointer; } .sw input { width: 20px; height: 20px; accent-color: var(--orange); } footer { margin-top: 60px; color: var(--quiet); font-size: 14px; max-width: 60em; } a { color: inherit; }
${css}</style></head><body><header><h1>Look at it first.</h1><p${bad ? ' class="bad"' : ""}>${say}</p></header><main>
${post.to.includes("instagram") && post.files.length ? `<section><h2>Instagram</h2><div id="ig">${instagram(post, who)}</div>${reel ? '<label class="sw"><input type="checkbox" onchange="document.getElementById(\'ig\').classList.toggle(\'show-covered\', this.checked)"> Show what buttons and caption cover</label>' : ""}</section>` : ""}
${post.to.includes("threads") ? `<section><h2>Threads</h2>${threads(post, who)}</section>` : ""}
<aside><div><h2>What there is to say</h2><ul>${list(findings)}</ul></div>${post.to.includes("instagram") && post.files.length ? `<div><h2>In your profile grid</h2>${grid(post, who)}</div>` : ""}</aside></main>
<footer>Drawn by <a href="https://github.com/codesiddhant/post-on-social-lite">Post on Social Lite</a>. The real apps may look a little different. Planned for 7 PM, on five platforms, with the link sent in a DM: that is <a href="https://www.siddhantgour.com/store/post-on-social?utm_source=post-on-social-lite&amp;utm_medium=preview">Post on Social</a>.</footer></body></html>`);
  return file;
}
