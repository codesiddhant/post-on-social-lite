// The post on a phone, before it is one: Instagram's feed and reels, the tile in the profile grid, Threads. Returns plain HTML; the page `post.mjs look` writes and the page in docs/ use the same file.
// It is a drawing of how a post sits there, made by us. Instagram and Threads change their screens, and belong to Meta.
import { COVERED, kindOf, shown, threadsLength, LIMITS } from "./rules.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const words = (s) => esc(s).replace(/(^|[\s(])([#@][\p{L}\p{N}_.]+)/gu, '$1<em>$2</em>').replace(/\n/g, "<br>");
const icon = (d, fill = false) => `<svg viewBox="0 0 24 24" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${d}</svg>`;
const I = {
  heart: icon('<path d="M12 20.4S3.6 15.5 3.6 9.3A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.4 2.8c0 6.2-8.4 11.1-8.4 11.1Z"/>'),
  talk: icon('<path d="M20.4 20.4 19.3 16a8.4 8.4 0 1 0-3.3 3.3Z"/>'),
  again: icon('<path d="m7.4 4.2-3.2 3.2 3.2 3.2M4.4 7.4H15a4 4 0 0 1 4 4v.8M16.6 19.8l3.2-3.2-3.2-3.2M19.6 16.6H9a4 4 0 0 1-4-4v-.8"/>'),
  send: icon('<path d="M20.8 3.4 3.4 9.2l7 4.4 4.4 7Z"/><path d="M20.8 3.4 10.4 13.6"/>'),
  keep: icon('<path d="M6 3.6h12v16.8l-6-5.2-6 5.2Z"/>'),
  dots: icon('<circle cx="5.5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18.5" cy="12" r="1.5"/>', true),
  tune: icon('<path d="M9.4 17.6V6.2l9-1.8v11.4"/><circle cx="7" cy="17.6" r="2.4"/><circle cx="16" cy="15.8" r="2.4"/>'),
};

const media = (f, extra = "") => (f.kind === "video"
  ? `<video src="${esc(f.src)}" ${f.poster ? `poster="${esc(f.poster)}"` : ""} autoplay muted loop playsinline ${extra}></video>`
  : f.src ? `<img src="${esc(f.src)}" alt="${esc(f.alt || "")}" ${extra}>` : `<span class="pl-empty" ${extra}>${esc(f.name || "")}</span>`);
const face = (who) => (who.photo ? `<img class="pl-face" src="${esc(who.photo)}" alt="">` : `<span class="pl-face">${esc((who.name || "you")[0].toUpperCase())}</span>`);

let n = 0;
const caption = (text, who, max) => {
  const s = shown(text, max), id = `pl-more-${++n}`;
  if (!text) return "";
  return `<div class="pl-cap">${s.more ? `<input type="checkbox" id="${id}" aria-label="Show the whole caption">` : ""}<p class="pl-short"><b>${esc(who.name)}</b> ${words(s.text)}${s.more ? `${/[.!?…]$/.test(s.text) ? " " : ""}… <label for="${id}">more</label>` : ""}</p>${s.more ? `<p class="pl-long"><b>${esc(who.name)}</b> ${words(text)}</p>` : ""}</div>`;
};

/** files: [{ kind, src, poster?, width, height, alt?, name }], who: { name, photo? } */
export function instagram(post, who = { name: "you" }) {
  const files = post.files || [], kind = post.kind || kindOf(files), f = files[0];
  if (!f) return "";
  if (kind === "reel") return `<div class="pl-phone pl-reel"><div class="pl-screen">${media({ ...f, poster: post.cover?.src })}
    <div class="pl-shade"></div><div class="pl-top"><b>Reels</b></div>
    <div class="pl-rail">${I.heart}${I.talk}${I.again}${I.send}${I.dots}<i class="pl-tune"></i></div>
    <div class="pl-foot"><div class="pl-who">${face(who)}<b>${esc(who.name)}</b><span>Follow</span></div>${caption(post.caption, who, 62)}<div class="pl-song">${I.tune}<span>${esc(who.name)} · Original audio</span></div></div>
    <div class="pl-covered" style="--t:${(COVERED.top / 19.2).toFixed(2)}%;--b:${(COVERED.bottom / 19.2).toFixed(2)}%;--r:${(COVERED.right / 10.8).toFixed(2)}%"><i></i><i></i><i></i></div>
  </div></div>`;
  const r = f.width && f.height ? Math.max(3 / 4, Math.min(1.91, f.width / f.height)) : 4 / 5;
  return `<div class="pl-phone pl-feed"><div class="pl-screen">
    <div class="pl-bar">Instagram</div>
    <div class="pl-who">${face(who)}<b>${esc(who.name)}</b><span>Follow</span>${I.dots}</div>
    <div class="pl-slides" style="aspect-ratio:${r.toFixed(4)}" tabindex="0">${files.map((x) => media(x)).join("")}</div>
    ${files.length > 1 ? `<span class="pl-count">1/${files.length}</span><div class="pl-dots">${files.slice(0, 7).map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>` : ""}
    <div class="pl-acts">${I.heart}${I.talk}${I.again}${I.send}<span></span>${I.keep}</div>
    ${caption(post.caption, who, 125)}<p class="pl-ago">1 minute ago</p>
  </div></div>`;
}

/** The tile in the profile grid: 3:4, cut from the middle. */
export function grid(post, who = { name: "you" }) {
  const f = (post.files || [])[0]; if (!f) return "";
  const own = post.cover?.src ? { ...post.cover, kind: "image" } : f;
  return `<div class="pl-grid"><div class="pl-who">${face(who)}<b>${esc(who.name)}</b></div><div class="pl-tiles"><i></i>${media(own)}<i></i><i></i><i></i><i></i></div></div>`;
}

export function threads(post, who = { name: "you" }) {
  const text = post.threads?.text ?? post.caption ?? "", files = post.files || [], many = files.length > 1, f = files[0];
  const r = f?.width && f?.height ? Math.max(0.56, Math.min(2, f.width / f.height)) : 1;
  return `<div class="pl-phone pl-threads"><div class="pl-screen"><div class="pl-bar">Threads</div>
    <div class="pl-post">${face(who)}<div><p class="pl-line"><b>${esc(who.name)}</b>${post.threads?.topic ? `<span class="pl-topic">› ${esc(post.threads.topic)}</span>` : ""}<small>1m</small>${I.dots}</p>
      <p class="pl-text">${words(text)}</p>${files.length ? `<div class="pl-pics${many ? " many" : ""}">${files.map((x) => media(x, `style="aspect-ratio:${(many && x.width && x.height ? Math.max(0.56, x.width / x.height) : r).toFixed(4)}"`)).join("")}</div>` : ""}
      <div class="pl-acts">${I.heart}${I.talk}${I.again}${I.send}</div></div></div>
    <p class="pl-left">${threadsLength(text)} of ${LIMITS.threads.text}</p>
  </div></div>`;
}

export const css = `
.pl-phone { --w: 340px; width: var(--w); max-width: 100%; border-radius: 46px; padding: 9px; background: #0a090b; box-shadow: 0 0 0 1px #3a343e, 0 40px 90px -30px rgba(0,0,0,.75); font: 400 14px/1.42 -apple-system, "SF Pro Text", Roboto, "Segoe UI", system-ui, sans-serif; letter-spacing: 0; text-align: left; }
.pl-screen { position: relative; overflow: hidden; border-radius: 38px; background: #000; color: #f5f5f5; aspect-ratio: 9 / 19.5; display: flex; flex-direction: column; }
.pl-reel .pl-screen { aspect-ratio: 9 / 16; } .pl-phone svg { width: 25px; height: 25px; flex: none; display: block; } .pl-phone p { margin: 0; } .pl-phone b { font-weight: 600; } .pl-phone em { font-style: normal; color: #b9c4ff; }
.pl-face { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; flex: none; display: grid; place-items: center; font-weight: 700; font-size: 14px; color: #1a0a02; background: linear-gradient(135deg, #ffb46b, #ff5a1f); }
.pl-who .pl-face { width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; font-size: 14px; font-weight: 700; }
.pl-bar { padding: 20px 16px 10px; font-weight: 700; font-size: 18px; letter-spacing: -.02em; }
.pl-who { display: flex; align-items: center; gap: 10px; padding: 9px 12px; } .pl-who span { font-size: 12.5px; font-weight: 600; padding: 4px 11px; border-radius: 8px; border: 1px solid rgba(255,255,255,.4); } .pl-who svg { margin-left: auto; width: 20px; height: 20px; }
.pl-slides { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; background: #111; flex: none; } .pl-slides::-webkit-scrollbar { display: none; } .pl-slides > * { width: 100%; height: 100%; flex: none; object-fit: cover; scroll-snap-align: start; display: block; }
.pl-count { position: absolute; right: 12px; top: 118px; font-size: 12px; padding: 4px 10px; border-radius: 99px; background: rgba(20,20,20,.75); } .pl-dots { display: flex; justify-content: center; gap: 4px; padding-top: 9px; } .pl-dots i { width: 6px; height: 6px; border-radius: 50%; background: #4b4b50; } .pl-dots .on { background: #5b7cff; }
.pl-acts { display: flex; align-items: center; gap: 15px; padding: 11px 12px 8px; } .pl-acts span { flex: 1; }
.pl-cap { padding: 0 12px; } .pl-cap input { position: absolute; opacity: 0; pointer-events: none; } .pl-cap label { color: #a8a8ad; cursor: pointer; } .pl-long { display: none; } .pl-cap input:checked ~ .pl-long { display: block; } .pl-cap input:checked ~ .pl-short { display: none; } .pl-ago { padding: 5px 12px 18px; font-size: 12px; color: #a8a8ad; }
.pl-feed .pl-screen { overflow-y: auto; scrollbar-width: none; } .pl-feed .pl-screen::-webkit-scrollbar { display: none; }
.pl-reel .pl-screen > video, .pl-reel .pl-screen > img, .pl-reel .pl-screen > .pl-empty { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.pl-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35), transparent 18%, transparent 58%, rgba(0,0,0,.72)); pointer-events: none; } .pl-top { position: absolute; top: 22px; left: 16px; font-size: 19px; }
.pl-rail { position: absolute; right: 10px; bottom: 26px; display: grid; justify-items: center; gap: 19px; } .pl-rail svg { width: 28px; height: 28px; } .pl-tune { width: 26px; height: 26px; border-radius: 7px; border: 2px solid #fff; background: linear-gradient(135deg, #ffb46b, #ff5a1f); }
.pl-foot { position: absolute; left: 0; right: 54px; bottom: 16px; } .pl-foot .pl-who { padding-bottom: 6px; } .pl-foot .pl-cap { max-height: 210px; overflow: auto; scrollbar-width: none; } .pl-song { display: flex; align-items: center; gap: 6px; padding: 9px 12px 0; font-size: 12.5px; } .pl-song svg { width: 14px; height: 14px; }
.pl-covered { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .25s; } .pl-covered i { position: absolute; background: repeating-linear-gradient(135deg, rgba(255,90,31,.55) 0 7px, rgba(255,90,31,.24) 7px 14px); } .pl-covered i:nth-child(1) { inset: 0 0 auto; height: var(--t); } .pl-covered i:nth-child(2) { inset: auto 0 0; height: var(--b); } .pl-covered i:nth-child(3) { right: 0; top: var(--t); bottom: var(--b); width: var(--r); } .show-covered .pl-covered { opacity: 1; }
.pl-threads .pl-screen { background: #101010; overflow-y: auto; scrollbar-width: none; } .pl-threads .pl-screen::-webkit-scrollbar { display: none; } .pl-threads .pl-face { width: 36px; height: 36px; } .pl-post { display: flex; gap: 11px; padding: 8px 14px 0; border-top: 1px solid #262626; } .pl-post > div { min-width: 0; flex: 1; } .pl-line { display: flex; align-items: center; gap: 6px; } .pl-line small { color: #8a8a8f; } .pl-line svg { margin-left: auto; width: 19px; height: 19px; color: #8a8a8f; } .pl-topic { color: #b9c4ff; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.pl-text { overflow-wrap: anywhere; } .pl-pics { margin-top: 9px; display: flex; gap: 7px; overflow-x: auto; scrollbar-width: none; } .pl-pics::-webkit-scrollbar { display: none; } .pl-pics > * { width: 100%; border-radius: 10px; object-fit: cover; background: #1b1b1b; flex: none; display: block; } .pl-pics.many > * { width: 66%; } .pl-threads .pl-acts { padding: 11px 0 14px; gap: 18px; } .pl-threads .pl-acts svg { width: 20px; height: 20px; } .pl-left { margin-top: auto !important; padding: 0 16px 20px; color: #8a8a8f; font-size: 12.5px; text-align: right; }
.pl-grid { width: 270px; max-width: 100%; border-radius: 26px; background: #000; color: #f5f5f5; box-shadow: 0 0 0 1px #3a343e; overflow: hidden; font: 400 14px/1.4 -apple-system, "SF Pro Text", Roboto, system-ui, sans-serif; } .pl-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; } .pl-tiles > * { width: 100%; aspect-ratio: 3 / 4; object-fit: cover; display: block; background: #1c1a1f; }
.pl-empty { display: grid; place-items: center; text-align: center; padding: 12px; color: #a8a8ad; background: #1b1b1b; font-size: 13px; overflow-wrap: anywhere; }
`;
