// Reads the post file and its pictures and videos, and makes the copies Meta needs (a JPEG of a PNG, a video with its table of contents in front). The person's own files are never touched.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { probe } from "./media.js";
import { kindOf } from "./rules.js";

const run = promisify(execFile);
const there = async (cmd, args) => { try { await run(cmd, args); return true; } catch (e) { return e.code !== "ENOENT"; } };
export const tools = async () => ({ ffmpeg: await there("ffmpeg", ["-version"]), sips: process.platform === "darwin" && (await there("sips", ["--help"])) });

async function readFile(p) {
  const fd = fs.openSync(p, "r");
  try { return await probe({ name: path.basename(p), size: fs.fstatSync(fd).size, read: async (at, n) => { const b = Buffer.alloc(n); return b.subarray(0, fs.readSync(fd, b, 0, n, at)); } }); } finally { fs.closeSync(fd); }
}

const KNOWN = ["to", "files", "caption", "threads", "alt", "cover", "kind", "madeWithAI"];

/** The post file, read and completed. Problems in the file itself come back as sentences. */
export async function load(file) {
  let j; const where = path.resolve(file);
  try { j = JSON.parse(fs.readFileSync(where, "utf8")); } catch (e) { throw new Error(e.code === "ENOENT" ? `There is no ${file}.` : `${file} is not valid JSON: ${e.message}`); }
  const odd = Object.keys(j).filter((k) => !KNOWN.includes(k)); if (odd.length) throw new Error(`${file}: unknown ${odd.map((k) => `"${k}"`).join(", ")}. Known are ${KNOWN.join(", ")}.`);
  const to = [].concat(j.to ?? ([].concat(j.files ?? []).length ? ["instagram", "threads"] : ["threads"])).map((x) => String(x).toLowerCase()), wrong = to.filter((x) => !["instagram", "threads"].includes(x));
  if (wrong.length) throw new Error(`"to": ${wrong.join(", ")}. This free version posts to instagram and threads.`);
  const can = await tools(), base = path.dirname(where), alt = [].concat(j.alt ?? []);
  const one = async (x, i) => {
    const name = typeof x === "string" ? x : x.file;
    if (/^https:\/\//i.test(name)) { const ext = path.extname(new URL(name).pathname).toLowerCase(), video = [".mp4", ".mov"].includes(ext); return { name: path.basename(new URL(name).pathname), address: name, src: name, kind: video ? "video" : "image", mime: video ? "video/mp4" : ext === ".png" ? "image/png" : "image/jpeg", size: 0, width: 0, height: 0, alt: x.alt || alt[i] || "" }; }
    const p = path.resolve(base, name); if (!fs.existsSync(p)) throw new Error(`${file}: there is no ${name}.`);
    const f = await readFile(p);
    if (f.kind === "image" && !f.width && can.sips) { const { stdout } = await run("sips", ["-g", "pixelWidth", "-g", "pixelHeight", p]); f.width = Number(/pixelWidth: (\d+)/.exec(stdout)?.[1]) || 0; f.height = Number(/pixelHeight: (\d+)/.exec(stdout)?.[1]) || 0; }
    return { ...f, path: p, src: path.relative(base, p).split(path.sep).map(encodeURIComponent).join("/"), alt: x.alt || alt[i] || "", canConvert: can.ffmpeg || (f.kind === "image" && can.sips) };
  };
  const files = []; for (const [i, x] of [].concat(j.files ?? []).entries()) files.push(await one(x, i));
  const post = { to: [...new Set(to)], files, caption: String(j.caption ?? ""), threads: j.threads ? { text: j.threads.text, topic: j.threads.topic } : undefined, madeWithAI: Boolean(j.madeWithAI), base, file: where };
  post.kind = j.kind || kindOf(files); post.alt = files.map((f) => f.alt); if (j.cover) post.cover = await one(j.cover, 99);
  if (!["photo", "carousel", "reel", "text"].includes(post.kind)) throw new Error(`"kind": photo, carousel, reel or text.`);
  if (post.threads && post.threads.text === undefined) post.threads.text = post.caption;
  return post;
}

/** Copies in a folder of their own, gone after the post. */
export async function prepare(post) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "post-on-social-lite-")), can = await tools();
  const jpeg = async (f, i) => {
    const to = path.join(dir, `${i}.jpg`), big = f.size > 8e6 || f.width > 1440;
    if (can.ffmpeg && f.mime !== "image/heic") await run("ffmpeg", ["-v", "error", "-y", "-i", f.path, "-frames:v", "1", ...(big ? ["-vf", "scale='min(1440,iw)':-2"] : []), "-q:v", "2", to]);
    else if (can.sips) await run("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "95", ...(big ? ["-Z", "1800"] : []), f.path, "--out", to]);
    else throw new Error(`${f.name}: Meta takes JPEG only, and there is no program here that makes one. Install ffmpeg.`);
    return { ...f, path: to, mime: "image/jpeg", size: fs.statSync(to).size };
  };
  const copy = async (f, i) => {
    if (f.address) return f;
    if (f.kind === "image") return f.mime !== "image/jpeg" || f.size > 8e6 ? jpeg(f, i) : f;
    if (f.fastStart !== false || !can.ffmpeg) return f;
    const to = path.join(dir, `${i}.mp4`); await run("ffmpeg", ["-v", "error", "-y", "-i", f.path, "-c", "copy", "-movflags", "+faststart", to]);
    return { ...f, path: to, fastStart: true, size: fs.statSync(to).size };
  };
  const files = []; for (const [i, f] of post.files.entries()) files.push(await copy(f, i));
  return { post: { ...post, files, cover: post.cover ? await copy(post.cover, "cover") : undefined }, clean: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
