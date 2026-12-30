// Instagram and Threads through Meta's official API, with the person's own app and login. Nothing else is called.
//   Instagram: https://developers.facebook.com/documentation/instagram-platform/content-publishing      Threads: https://developers.facebook.com/docs/threads/posts
import { logins, saveLogin, secret } from "./home.mjs";

const HOST = { instagram: () => process.env.PL_IG || "https://graph.instagram.com", threads: () => process.env.PL_THREADS || "https://graph.threads.com" };
const BASE = { instagram: () => `${HOST.instagram()}/v27.0`, threads: () => `${HOST.threads()}/v1.0` };
const NAME = { instagram: "Instagram", threads: "Threads" };
const LOOK = () => Number(process.env.PL_LOOK_MS) || 0, sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class MetaError extends Error { constructor(text, more = {}) { super(text); Object.assign(this, more); } }

const PLAIN = {
  190: (n) => `${n} no longer accepts the login. Connect again: node post.mjs connect ${n.toLowerCase()}`,
  2207009: () => "Instagram refused the shape of the picture. A feed post may be 3:4 to 1.91:1.",
  2207042: () => "The account has used up its posts for today (Meta counts 24 hours back). Try again later.",
  2207052: (n) => `${n} could not fetch the file from its address. Try once more.`,
  2207003: (n) => `${n} took too long to fetch the file. Try once more, or make the file smaller.`,
  2207026: () => "Instagram cannot read this video. Make a copy: H.264, AAC sound, MP4.",
  2207051: () => "Instagram holds this post back as possible spam. Wait some hours before the next one, and do not send it again and again.",
};

async function call(where, method, path, params = {}, token = logins()[where]?.token, base = BASE[where]()) {
  if (!token) throw new MetaError(`${NAME[where]} is not connected yet: node post.mjs connect ${where}`);
  const q = new URLSearchParams(); for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && v !== null) q.set(k, String(v));
  const headers = { Authorization: `Bearer ${token}` }; let url = `${base}${path}`, body;
  if (method === "GET") url += q.size ? `?${q}` : ""; else body = q;
  let r, j;
  try { r = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(120_000) }); j = await r.json().catch(() => ({})); }
  catch (e) { throw new MetaError(`${NAME[where]} did not answer (${e.cause?.code || e.name}).`, { unknown: true }); }
  if (r.ok && !j.error) return j;
  const e = j.error || {}, plain = PLAIN[e.error_subcode] || PLAIN[e.code];
  throw new MetaError(plain ? plain(NAME[where]) : `${NAME[where]} said no: ${e.error_user_msg || e.message || `answer ${r.status}`}${e.code ? ` (code ${e.code}${e.error_subcode ? `/${e.error_subcode}` : ""})` : ""}`, { code: e.code, subcode: e.error_subcode, unknown: r.status >= 500 });
}

/** One call to Instagram, for lib/links.mjs. */
export const ask = (method, path, params) => call("instagram", method, path, params);

/** Whose login is this? Saves it and returns the name. */
export async function connect(where, token) {
  secret(token);
  const me = await call(where, "GET", "/me", { fields: where === "instagram" ? "user_id,username,name,account_type" : "id,username,name" }, token);
  const login = { id: String(me.user_id || me.id), username: me.username || "", name: me.name || "", token, since: Date.now(), until: Date.now() + 60 * 864e5 };
  saveLogin(where, login);
  return login;
}

/** A login lasts 60 days and may be renewed from its second day on. Done by itself, once a week. */
export async function renew(where) {
  const l = logins()[where]; if (!l || Date.now() - l.since < 7 * 864e5) return l;
  try {
    const r = await call(where, "GET", "/refresh_access_token", { grant_type: where === "instagram" ? "ig_refresh_token" : "th_refresh_token", access_token: l.token }, l.token, HOST[where]());
    if (r.access_token) { const next = { ...l, token: r.access_token, since: Date.now(), until: Date.now() + (r.expires_in || 60 * 86400) * 1000 }; saveLogin(where, next); return next; }
  } catch { /* the old one still works until its day */ }
  return l;
}

/** How many posts are left in these 24 hours, as Meta counts them. */
export async function room(where) {
  const l = logins()[where]; if (!l) return null;
  const r = await call(where, "GET", where === "instagram" ? `/${l.id}/content_publishing_limit` : `/${l.id}/threads_publishing_limit`, { fields: "quota_usage,config" });
  const d = r.data?.[0] || {}; return { used: d.quota_usage ?? 0, of: d.config?.quota_total ?? 0 };
}

const waits = [3_000, 5_000, 8_000];
/** Meta reads the file in its own time. Looks until it is ready, 20 minutes at most. */
async function ready(where, id, tell) {
  const field = where === "instagram" ? "status_code" : "status", why = where === "instagram" ? "status" : "error_message";
  for (let i = 0, since = Date.now(); ; i++) {
    const s = await call(where, "GET", `/${id}`, { fields: `${field},${why}` });
    if (s[field] === "FINISHED" || s[field] === "PUBLISHED") return s[field];
    if (s[field] === "ERROR" || s[field] === "EXPIRED") { const n = /22070\d\d/.exec(s[why] || "")?.[0]; throw new MetaError(PLAIN[n] ? PLAIN[n](NAME[where]) : `${NAME[where]} could not use the file: ${s[why] || s[field].toLowerCase()}`); }
    if (Date.now() - since > 20 * 60_000) throw new MetaError(`${NAME[where]} did not finish reading the file in 20 minutes.`);
    if (i === 3) tell(`${NAME[where]} is reading the file …`);
    await sleep(LOOK() || waits[i] || 12_000);
  }
}

/** The last step is sent once. Without an answer the tool looks whether the post is up, and never sends it a second time. */
async function publish(where, id, tell) {
  const l = logins()[where], path = where === "instagram" ? `/${l.id}/media_publish` : `/${l.id}/threads_publish`;
  let post;
  try { post = String((await call(where, "POST", path, { creation_id: id })).id); }
  catch (e) {
    if (!e.unknown) throw e;
    tell(`${NAME[where]} did not answer the last step. Looking whether the post is up …`);
    for (let i = 0; i < 6; i++) { await sleep(LOOK() || 15_000); const s = await call(where, "GET", `/${id}`, { fields: where === "instagram" ? "status_code" : "status" }).catch(() => ({})); if ((s.status_code || s.status) === "PUBLISHED") return { id: "", link: "", note: "It is up, although the last answer never came. Look at your profile." }; }
    throw new MetaError(`${NAME[where]} never confirmed the post. Look at your profile before you try again: it may be there.`);
  }
  const more = await call(where, "GET", `/${post}`, { fields: "permalink" }).catch(() => ({}));
  return { id: post, link: more.permalink || "" };
}

/** Is a post that went out still there? "there", "gone", or "" when Meta does not say. */
export async function still(where, id) {
  if (!id) return "";
  try { await call(where, "GET", `/${id}`, { fields: "permalink" }); return "there"; } catch (e) { return e.code === 100 || e.code === 24 ? "gone" : ""; }
}

/** kind: photo | carousel | reel. `link(file)` gives a public address for a file. */
export async function toInstagram(post, link, tell = () => {}) {
  const l = logins().instagram, user = `/${l?.id}/media`, ai = post.madeWithAI ? true : undefined, words = { caption: post.caption, is_ai_generated: ai };
  if (!l) throw new MetaError("Instagram is not connected yet: node post.mjs connect instagram");
  const one = async (f, more) => (f.kind === "video" ? { media_type: more.is_carousel_item ? "VIDEO" : "REELS", video_url: await link(f), ...more } : { image_url: await link(f), alt_text: f.alt, ...more });
  let id;
  if (post.kind === "carousel") {
    const items = [];
    for (const [i, f] of post.files.entries()) { items.push((await call("instagram", "POST", user, await one(f, { is_carousel_item: true }))).id); tell(`Instagram: slide ${i + 1} of ${post.files.length}`); }
    for (const x of items) await ready("instagram", x, tell);
    id = (await call("instagram", "POST", user, { media_type: "CAROUSEL", children: items.join(","), ...words })).id;
  } else id = (await call("instagram", "POST", user, await one(post.files[0], { ...words, ...(post.kind === "reel" ? { share_to_feed: true, cover_url: post.cover ? await link(post.cover) : undefined } : {}) }))).id;
  if ((await ready("instagram", id, tell)) === "PUBLISHED") return { id: "", link: "", note: "It is up already." };
  return post.stopBefore ? { id, link: "", note: "Made ready, not published." } : publish("instagram", id, tell);
}

export async function toThreads(post, link, tell = () => {}) {
  const l = logins().threads, user = `/${l?.id}/threads`, text = post.threads?.text ?? post.caption ?? "";
  if (!l) throw new MetaError("Threads is not connected yet: node post.mjs connect threads");
  const words = { text, topic_tag: post.threads?.topic, is_made_with_ai: post.madeWithAI ? true : undefined };
  const one = async (f) => (f.kind === "video" ? { media_type: "VIDEO", video_url: await link(f) } : { media_type: "IMAGE", image_url: await link(f), alt_text: f.alt });
  let id;
  if (post.files.length > 1) {
    const items = [];
    for (const [i, f] of post.files.entries()) { items.push((await call("threads", "POST", user, { ...(await one(f)), is_carousel_item: true })).id); tell(`Threads: slide ${i + 1} of ${post.files.length}`); }
    for (const x of items) await ready("threads", x, tell);
    id = (await call("threads", "POST", user, { media_type: "CAROUSEL", children: items.join(","), ...words })).id;
  } else id = (await call("threads", "POST", user, { ...(post.files.length ? await one(post.files[0]) : { media_type: "TEXT" }), ...words })).id;
  if ((await ready("threads", id, tell)) === "PUBLISHED") return { id: "", link: "", note: "It is up already." };
  return post.stopBefore ? { id, link: "", note: "Made ready, not published." } : publish("threads", id, tell);
}
