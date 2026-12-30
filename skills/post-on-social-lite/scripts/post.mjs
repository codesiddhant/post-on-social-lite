#!/usr/bin/env node
// Post on Social Lite: looks at a post, shows it on a phone, and sends it to Instagram and Threads through Meta's official API. Node.js 18 or newer, nothing to install with npm.
//   (c) 2026 Siddhant Gour. Free to use, not for resale: see LICENSE.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import * as address from "./lib/address.mjs";
import { ask } from "./lib/door.mjs";
import { load, prepare, tools } from "./lib/files.mjs";
import { finger, HOME, logins, out, read, remember, safe, saveLogin, secret, sentBefore, VERSION } from "./lib/home.mjs";
import { findPost, MOST, send as sendLinks, waiting } from "./lib/links.mjs";
import { connect, renew, room, still, toInstagram, toThreads } from "./lib/meta.mjs";
import { write } from "./lib/page.mjs";
import { check, READ, stops } from "./lib/rules.js";

process.stdout.on("error", (e) => { if (e.code === "EPIPE") process.exit(0); throw e; });
const NAME = { instagram: "Instagram", threads: "Threads" };
const HELP = `Post on Social Lite ${VERSION}: post to Instagram and Threads from your coding agent.

  node post.mjs look FILE.json [--open]     what Meta would refuse, what is worth a look, and a page with the post on a phone
  node post.mjs post FILE.json              the same, and every step that would be taken. Nothing is sent
  node post.mjs post FILE.json --yes        sends it
  node post.mjs connect instagram|threads   opens a page on this computer where you paste your own login
  node post.mjs link WORD https://... [--post LINK_TO_THE_POST] [--text "Here it is:"] [--yes]
                                            the link in a DM to everybody who wrote WORD under your newest post. Without --yes: only who that is
  node post.mjs sent                        what went out in the last days, and whether it is still there
  node post.mjs accounts                    who is connected, and how many posts are left today
  node post.mjs forget instagram|threads    deletes the login from this computer
  node post.mjs doctor                      what is there and what is missing

A post file:
  { "to": ["instagram", "threads"], "files": ["reel.mp4"], "caption": "My grandmother flies a plane now.",
    "threads": { "text": "She is 82. Ask her about it.", "topic": "family" }, "alt": ["what the picture shows"], "cover": "cover.jpg", "madeWithAI": true }
Only "files" or a text for Threads is needed; the kind (photo, carousel, reel, text) comes from the files. Limits read on ${READ}.`;

// what the person or the agent types to call this tool from any folder
const ME = `node ${/\s/.test(process.argv[1]) ? `"${process.argv[1]}"` : process.argv[1]}`;
const MARK = { stop: "STOP", look: "LOOK", good: " ok " };
function print(findings) { for (const l of ["stop", "look", "good"]) for (const f of findings.filter((x) => x.level === l)) { out(`  ${MARK[l]}  ${f.on}: ${f.text}`); if (f.fix) out(`        ${f.fix}`); } }
const who = () => { const l = logins(), a = l.instagram || l.threads; return { name: a?.username || "yourname" }; };

async function look(file, { open }) {
  const post = await load(file), findings = check(post), page = write(post, findings, who()), bad = stops(findings).length;
  const l = logins(); out(`${post.kind === "text" ? "A text" : `A ${post.kind}`} for ${post.to.map((x) => `${NAME[x]}${l[x] ? ` @${l[x].username}` : ""}`).join(" and ")}\n`); print(findings);
  out(`\n${bad ? `Meta would refuse this: ${bad} ${bad === 1 ? "thing" : "things"} to repair.` : "Nothing in the way."} On a phone: ${page}`);
  if (open) spawn(process.platform === "darwin" ? "open" : process.platform === "win32" ? "explorer" : "xdg-open", [page], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  return { post, findings, bad };
}

async function send(file, { yes, again }) {
  const { post, bad } = await look(file, {});
  if (bad) { process.exitCode = 1; return; }
  const l = logins(), missing = post.to.filter((x) => !l[x]), local = [...post.files, ...(post.cover ? [post.cover] : [])].filter((f) => !f.address);
  if (!yes) {
    out("\nThis is what would happen. Nothing has been sent.");
    let n = 0;
    if (local.length) out(`  ${++n}. ${local.length === 1 ? "The file gets" : `${local.length} files get`} a public address for a minute, because Meta fetches from one.`);
    for (const x of post.to) out(`  ${++n}. ${NAME[x]}${l[x] ? ` @${l[x].username}` : ""}: ${post.kind === "carousel" ? `${post.files.length} slides, then the carousel` : post.kind === "text" ? "the text" : `the ${post.kind}`} is made ready, looked at until Meta has read it, and published once.`);
    for (const x of missing) out(`\nStill missing: ${ME} connect ${x}`);
    return out(`\nTo send it, after the person's yes: ${ME} post ${file} --yes`);
  }
  if (missing.length) throw new Error(`${missing.map((x) => NAME[x]).join(" and ")} is not connected yet: ${ME} connect ${missing[0]}`);
  const done = post.to.map((x) => ({ x, key: finger(post, x), old: sentBefore(finger(post, x)) })), twice = done.filter((d) => d.old);
  if (twice.length === done.length && !again) throw new Error(`This post went out already: ${twice.map((d) => `${NAME[d.x]} ${d.old.link || ""}`).join(", ")}. Post it again only if the person really wants it twice (--again).`);
  const ready = await prepare(post), tell = (s) => out(`  ${s}`); let host = null, failed = 0;
  try {
    out("");
    if (local.length) host = await address.open(tell);
    const link = async (f) => f.address || host.link(f);
    for (const { x, key, old } of done) {
      if (old && !again) { out(`  ${NAME[x]}: went out already, ${old.link || "look at your profile"}`); continue; }
      try {
        await renew(x);
        const r = await (x === "instagram" ? toInstagram : toThreads)(ready.post, link, tell);
        remember({ key, where: x, at: Date.now(), link: r.link, id: r.id }); out(`  ${NAME[x]}: it is out. ${r.link || ""}${r.note ? ` ${r.note}` : ""}`);
      } catch (e) { failed++; out(`  ${NAME[x]}: ${e.message}`); }
    }
  } finally { host?.close(); ready.clean(); }
  if (failed) process.exitCode = 1;
}

async function link(word, url, { post: ref, text, yes }) {
  const w = String(word || "").normalize("NFKC").toLowerCase(); if (!/^[\p{L}\p{M}\p{N}]{2,30}$/u.test(w)) throw new Error("Which word? One word, for example: node post.mjs link GUIDE https://example.com/guide");
  if (!/^https:\/\/\S+\.\S+$/.test(url || "")) throw new Error("Give the link with https:// after the word.");
  await renew("instagram"); const post = await findPost(ref), { list, late, got, comments } = await waiting(post, w), words = `${text || "Here it is:"} ${url}`, now = list.slice(0, MOST); if (words.length > 900) throw new Error("The message is too long: 900 characters at most.");
  out(`${post.permalink}\n  ${comments} comments, ${list.length} ${list.length === 1 ? "person" : "people"} wrote ${w.toUpperCase()} and ${list.length === 1 ? "waits" : "wait"} for the link.${got ? ` ${got} had it already.` : ""}${late ? ` ${late} wrote more than 7 days ago: Meta allows no message to them any more.` : ""}`);
  for (const x of now.slice(0, 5)) out(`    @${x.person}: ${x.text.replace(/\s+/g, " ").slice(0, 60)}`); if (now.length > 5) out(`    and ${now.length - 5} more`);
  if (!now.length) return; out(`\n  The message: ${words}`);
  if (!yes) return out(`\nNothing has been sent. After the person's yes: the same line with --yes${list.length > MOST ? ` (${MOST} in one run, run it again for the rest)` : ""}`);
  out(""); let n = 0; try { n = await sendLinks(post, now, words, (s) => out(`  ${s}`)); } catch (e) { out(`\n${e.done || 0} of ${now.length} sent.`); throw e; }
  out(`\n${n} of ${now.length} sent.${list.length > MOST ? ` ${list.length - MOST} still wait: run it again.` : ""}`); if (n < now.length) process.exitCode = 1;
}

async function accounts() {
  const l = logins(); if (!l.instagram && !l.threads) return out(`Nobody is connected yet: ${ME} connect instagram`);
  for (const x of ["instagram", "threads"]) if (l[x]) {
    const days = Math.max(0, Math.floor((l[x].until - Date.now()) / 864e5)), r = await room(x).catch((e) => ({ why: e.message }));
    out(`${NAME[x]} @${l[x].username}: login good for ${days} more days${r?.why ? `. ${r.why}` : r?.of ? `, ${r.used} of ${r.of} posts used in the last 24 hours` : ""}`);
  }
}

async function sent() {
  const list = read("sent.json", []).slice(-12).reverse(); if (!list.length) return out("Nothing went out from this computer yet.");
  for (const x of list) { const s = await still(x.where, x.id); out(`${NAME[x.where]}, ${new Date(x.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}: ${s === "there" ? "it is there" : s === "gone" ? "Meta does not know it any more, so it was deleted" : "Meta did not say whether it is there"}. ${x.link || ""}`); }
}

async function doctor() {
  const t = await tools(), l = logins(), w = await address.ways(), node = Number(process.versions.node.split(".")[0]);
  const line = (good, text, help = "") => out(`  ${good ? " ok " : "MISS"}  ${text}${!good && help ? `\n        ${help.replace(/\n/g, "\n        ")}` : ""}`);
  line(node >= 18, `Node.js ${process.versions.node}`, "18 or newer is needed.");
  line(w.ssh || w.cloudflared, `${w.ssh ? "ssh" : w.cloudflared ? "cloudflared" : "ssh or cloudflared"}, for the public address during the post`, "ssh is part of macOS, Linux and Windows 10 and 11 (Settings, Optional features, OpenSSH client).");
  line(t.ffmpeg, "ffmpeg, for the copies Meta needs", t.sips ? "Pictures work without it on this Mac. For videos: brew install ffmpeg" : "Needed when a picture is no JPEG or a video needs a copy: https://ffmpeg.org/download.html");
  for (const x of ["instagram", "threads"]) line(l[x], l[x] ? `${NAME[x]} @${l[x].username}` : `${NAME[x]} is not connected`, `${ME} connect ${x}`);
  out(`\n${VERSION}, logins in ${HOME}`);
}

const [cmd, ...rest] = process.argv.slice(2), flag = (n) => rest.includes(`--${n}`), arg = rest.find((x) => !x.startsWith("--") && x !== value("token-file"));
function value(n) { const i = rest.indexOf(`--${n}`); return i < 0 ? undefined : rest[i + 1]; }
const place = () => { if (!["instagram", "threads"].includes(arg)) throw new Error("instagram or threads?"); return arg; };
const file = () => { if (!arg) throw new Error("Which post file? For example: node post.mjs look post.json"); return arg; };
try {
  if (cmd === "look" || cmd === "check") { if ((await look(file(), { open: flag("open") })).bad) process.exitCode = 1; }
  else if (cmd === "post") await send(file(), { yes: flag("yes"), again: flag("again") });
  else if (cmd === "connect") {
    const x = place(), from = value("token-file");
    const use = async (t) => { if (t.length < 20) throw new Error("That is too short for an access token."); secret(t); return (await connect(x, t)).username; };
    if (from) { const t = fs.readFileSync(path.resolve(from), "utf8").trim(); out(`${NAME[x]} @${await use(t)} is connected. Delete ${from} now.`); }
    else out(`${NAME[x]} @${await ask(x, use, (url) => out(`A page opens on this computer. Paste your login there, not into the chat:\n  ${url}`))} is connected.`);
  } else if (cmd === "link") { const [w, u] = rest.filter((x, i) => !x.startsWith("--") && !["--post", "--text"].includes(rest[i - 1])); await link(w, u, { post: value("post"), text: value("text"), yes: flag("yes") }); }
  else if (cmd === "accounts") await accounts();
  else if (cmd === "sent") await sent();
  else if (cmd === "forget") { const x = place(); saveLogin(x, null); out(`${NAME[x]} is forgotten on this computer. To take the access away at Meta too: Instagram or Threads, Settings, Website permissions.`); }
  else if (cmd === "doctor") await doctor();
  else if (cmd === "--version") out(VERSION);
  else { out(HELP); if (cmd && !["help", "--help", "-h"].includes(cmd)) process.exitCode = 1; }
} catch (e) { console.error(safe(e.message)); process.exitCode = 1; }
