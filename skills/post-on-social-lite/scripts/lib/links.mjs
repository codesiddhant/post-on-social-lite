// The link for everybody who wrote the word under your post: one message each, the link as plain text, sent when you say so. Meta allows one private reply for a comment, within 7 days of it.
//   https://developers.facebook.com/docs/instagram-platform/private-replies/
import { ask, MetaError } from "./meta.mjs";
import { logins, read, write } from "./home.mjs";

export const MOST = 50; // in one run
const DAY = 864e5, NEED = "This needs two more permissions on your login: instagram_business_manage_comments and instagram_business_manage_messages (references/SETUP.md, \"The link in a DM\").";
const said = (text, word) => text.normalize("NFKC").toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).includes(word);
const explain = (e) => ([3, 10, 200].includes(e.code) || /permission/i.test(e.message) ? new MetaError(NEED, e) : e);

/** The post: a link to it, or the newest one of the account. */
export async function findPost(ref) {
  const id = logins().instagram?.id; if (!id) throw new MetaError("Instagram is not connected yet: node post.mjs connect instagram");
  const short = /\/(?:p|reel|reels|tv)\/([\w-]+)/.exec(ref || "")?.[1]; if (ref && !short) throw new MetaError("Give the post as its link, for example https://www.instagram.com/reel/ABC123/");
  const list = (await ask("GET", `/${id}/media`, { fields: "id,permalink,caption,timestamp", limit: 50 })).data || [], m = short ? list.find((x) => (x.permalink || "").includes(`/${short}`)) : list[0];
  if (!m) throw new MetaError(short ? "That post is not among your newest 50." : "This account has no post yet."); return m;
}
/** Who wrote the word, the oldest first: nobody twice, not yourself, nobody who has it already, nobody whose comment is older than 7 days. */
export async function waiting(post, word) {
  const me = logins().instagram, had = new Set(read("links.json", []).map((x) => `${x.post}:${x.person}`)), all = [], got = new Set(); let after, late = 0;
  for (let page = 0; page < 10; page++) { const r = await ask("GET", `/${post.id}/comments`, { fields: "id,text,timestamp,username,from", limit: 50, after }).catch((e) => { throw explain(e); }); all.push(...(r.data || [])); after = r.paging?.cursors?.after; if (!r.paging?.next || !after) break; }
  const seen = new Set(), list = [];
  for (const c of all.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))) {
    const person = c.username || c.from?.username || c.from?.id || c.id; if (person === me.username || !said(c.text || "", word)) continue;
    if (had.has(`${post.id}:${person}`)) { got.add(person); continue; } if (Date.now() - Date.parse(c.timestamp) > 7 * DAY) { late++; continue; } if (!seen.has(person)) { seen.add(person); list.push({ id: c.id, person, text: c.text }); }
  }
  return { list, late, got: got.size, comments: all.length };
}
/** One message each, some seconds apart. Meta says stop: it stops, and the next run goes on where this one ended. */
export async function send(post, people, text, tell) {
  const me = logins().instagram.id, pause = process.env.PL_PAUSE_MS === undefined ? 3_000 : Number(process.env.PL_PAUSE_MS); let done = 0;
  for (const [i, x] of people.entries()) {
    if (i) await new Promise((r) => setTimeout(r, pause + Math.random() * pause));
    try { await ask("POST", `/${me}/messages`, { recipient: JSON.stringify({ comment_id: x.id }), message: JSON.stringify({ text }) }); done++; }
    catch (e) {
      if (e.code === 368 && e.subcode === 1390008) throw Object.assign(new MetaError("Instagram does not take links written into a message from this account. That is a rule of theirs for some accounts, not a mistake here. The link in your bio still works."), { done });
      if ([4, 17, 32, 368, 613].includes(e.code)) throw Object.assign(new MetaError("Instagram wants a break: too many messages for now. Run the same line again in an hour or two, it goes on where it stopped."), { done });
      if ([3, 10, 200].includes(e.code) && !done) throw Object.assign(explain(e), { done }); tell(`@${x.person}: ${e.message}`); if (!e.unknown) { remember(post, x, false); } continue;
    }
    remember(post, x, true); tell(`@${x.person}: sent`);
  }
  return done;
}
const remember = (post, x, ok) => write("links.json", [...read("links.json", []).filter((y) => Date.now() - y.at < 60 * DAY), { post: post.id, person: x.person, at: Date.now(), ok }]);
