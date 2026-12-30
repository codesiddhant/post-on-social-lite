// A pretend Meta for the tests: Instagram and Threads on one port of this computer. It fetches the files like Meta does, refuses what Meta refuses, and counts every call.
import http from "node:http";

export async function standIn() {
  const S = { calls: [], boxes: new Map(), published: [], fetched: [], scenario: {}, slow: 1 }; let n = 100;
  const token = { instagram: "IGAA-test-login-instagram-000111", threads: "THAA-test-login-threads-000222" };
  const server = http.createServer((req, res) => {
    let body = ""; req.on("data", (d) => { body += d; }); req.on("end", async () => {
      const u = new URL(req.url, "http://x"), where = u.pathname.startsWith("/ig") ? "instagram" : "threads", p = u.pathname.replace(/^\/(ig|th)(\/v[\d.]+)?/, ""), q = Object.fromEntries(req.method === "GET" ? u.searchParams : new URLSearchParams(body));
      const say = (code, j) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(j)); }, no = (code, sub, message, http = 400) => say(http, { error: { message, code, error_subcode: sub } });
      S.calls.push({ where, method: req.method, p, q, auth: req.headers.authorization || "" });
      if (S.scenario.dead) return no(190, 463, "Error validating access token: Session has expired");
      if (p === "/refresh_access_token") return say(200, { access_token: `${token[where]}-new`, expires_in: 5184000 });
      if (!(req.headers.authorization || "").startsWith(`Bearer ${token[where]}`)) return no(190, 0, "Invalid OAuth access token");
      if (p === "/me") return say(200, where === "instagram" ? { user_id: "178410001", username: "asha.paints", name: "Asha", account_type: "BUSINESS" } : { id: "9001", username: "asha.paints", name: "Asha" });
      if (/publishing_limit$/.test(p)) return say(200, { data: [{ quota_usage: 3, config: { quota_total: where === "instagram" ? 100 : 250 } }] });
      if (where === "instagram" && req.method === "GET" && p === "/178410001/media") return say(200, { data: S.feed || [] });
      if (where === "instagram" && /\/comments$/.test(p)) { if (S.scenario.rights) return no(10, 0, "(#10) Application does not have permission for this action"); const l = S.comments || [], at = Number(q.after || 0), part = l.slice(at, at + 50); return say(200, { data: part, ...(at + 50 < l.length ? { paging: { cursors: { after: String(at + 50) }, next: "more" } } : {}) }); }
      if (where === "instagram" && req.method === "POST" && p === "/178410001/messages") {
        const to = JSON.parse(q.recipient).comment_id, text = JSON.parse(q.message).text; if (S.scenario.noLinks) return no(368, 1390008, "The message was identified as spam"); if (S.scenario.stopAfter !== undefined && S.dms.length >= S.scenario.stopAfter) return no(613, 0, "Calls to this api have exceeded the rate limit"); if (to === S.scenario.gone) return no(100, 2534025, "The comment is invalid for a private reply");
        S.dms.push({ to, text }); return say(200, { recipient_id: `r${to}`, message_id: `m${to}` });
      }
      if (req.method === "POST" && /\/(media|threads)$/.test(p)) {
        const url = q.image_url || q.video_url, id = String(++n);
        if (q.image_url && where === "instagram" && S.scenario.shape) return no(36003, 2207009, "The submitted image with aspect ratio cannot be published");
        const box = { id, where, q, looks: 0, state: "" };
        if (url) { const r = await fetch(url, { headers: { Range: "bytes=0-1023" } }).catch(() => null), b = r ? Buffer.from(await r.arrayBuffer()) : Buffer.alloc(0); S.fetched.push({ url, status: r?.status, type: r?.headers.get("content-type"), first: b.subarray(0, 3).toString("hex"), noindex: r?.headers.get("x-robots-tag") }); if (!r || ![200, 206].includes(r.status)) return no(9004, 2207052, "The media could not be fetched from this URI"); }
        if (q.media_type === "CAROUSEL") { const kids = q.children.split(","); if (kids.some((k) => S.boxes.get(k)?.state !== "FINISHED")) return no(100, 2207027, "a child is not ready"); }
        S.boxes.set(id, box); return say(200, { id });
      }
      if (req.method === "POST" && /publish$/.test(p)) {
        const box = S.boxes.get(q.creation_id); if (!box || box.state !== "FINISHED") return no(9007, 2207027, "The media is not ready for publishing");
        if (S.scenario.limit) return no(9, 2207042, "limit"); box.state = "PUBLISHED"; const id = `p${box.id}`; S.published.push({ where, id, q: box.q });
        if (S.scenario.lost) return res.destroy();
        return say(200, { id });
      }
      if (/^\/p\d+$/.test(p)) return say(200, { permalink: where === "instagram" ? `https://www.instagram.com/${S.published.find((x) => `/${x.id}` === p)?.q.media_type === "REELS" ? "reel" : "p"}/${p.slice(2)}/` : `https://www.threads.com/@asha.paints/post/${p.slice(2)}` });
      const box = S.boxes.get(p.slice(1)); if (!box) return no(100, 33, "Unsupported get request");
      if (box.state !== "PUBLISHED") { box.looks++; box.state = S.scenario.broken ? "ERROR" : box.looks > S.slow ? "FINISHED" : "IN_PROGRESS"; }
      const why = S.scenario.broken ? "Error: Media upload has failed with error code 2207026" : "";
      say(200, where === "instagram" ? { status_code: box.state, status: why, id: box.id } : { status: box.state, error_message: why, id: box.id });
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return Object.assign(S, { token, base: `http://127.0.0.1:${server.address().port}`, close: () => { server.close(); server.closeAllConnections(); } });
}
