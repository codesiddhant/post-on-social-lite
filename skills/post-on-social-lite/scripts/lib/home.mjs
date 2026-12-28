// What the tool keeps on this computer: the logins, readable by this user only, and a short memory of what went out.
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const VERSION = "1.0.0";
export const HOME = process.env.PL_HOME || path.join(os.homedir(), ".post-on-social-lite");

const at = (name) => path.join(HOME, name);
export function read(name, fallback) { try { return JSON.parse(fs.readFileSync(at(name), "utf8")); } catch { return fallback; } }
export function write(name, data) {
  fs.mkdirSync(HOME, { recursive: true, mode: 0o700 });
  const half = at(`.${name}.${process.pid}`);
  fs.writeFileSync(half, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(half, at(name));
}

const secrets = new Set();
export const logins = () => { const l = read("logins.json", {}); for (const x of Object.values(l)) if (x?.token) secrets.add(x.token); return l; };
export const saveLogin = (where, login) => { const l = logins(); if (login) l[where] = login; else delete l[where]; write("logins.json", l); if (login) secrets.add(login.token); };

/** A login never stands in what the tool prints, also not inside an address or an error of Meta. */
export function safe(text) {
  let s = String(text);
  for (const k of secrets) s = s.split(k).join("(login)");
  return s.replace(/access_token=[^&\s"']+/g, "access_token=(login)");
}
export const out = (...x) => console.log(safe(x.join(" ")));
export const secret = (s) => { if (s && s.length > 7) secrets.add(s); };

/** The same words with the same files, to the same place, in the last day: a second click, or an agent that tried again. */
export const finger = (post, where) => crypto.createHash("sha256").update(JSON.stringify([where, post.caption || "", post.threads?.text || "", post.files.map((f) => [f.name, f.size])])).digest("hex").slice(0, 24);
const DAY = 864e5;
export const sentBefore = (key) => read("sent.json", []).find((x) => x.key === key && Date.now() - x.at < DAY);
export function remember(entry) { write("sent.json", [...read("sent.json", []).filter((x) => Date.now() - x.at < 60 * DAY && !(x.key === entry.key && x.where === entry.where)), entry]); }
