// The page: a dropped file, the words, and the two phones. Everything runs here; no request leaves for a file.
import { probe } from './lib/media.js';
import { css, esc, grid, instagram, threads } from './lib/phone.js';
import { check, LIMITS, threadsLength } from './lib/rules.js';

document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
const $ = (id) => document.getElementById(id), S = { files: [], urls: [] };
const DEMO = { name: 'giant-cat.mp4', kind: 'video', mime: 'video/mp4', src: 'media/giant-cat.mp4', poster: 'media/giant-cat.jpg', size: 22_400_000, width: 1080, height: 1920, seconds: 13, fps: 30, codec: 'H.264', sound: true, fastStart: true };
const WORDS = { caption: 'The city has a new mayor.\n\nHe wants tuna, he wants it now, and the helicopter is a toy. Who is going to tell him no?\n\n#animation #threejs #cats', threads: 'The city has a new mayor. He wants tuna, and he wants it now.\n\nWho is going to tell him no? 🐈', name: 'yourname', topic: 'animation' };
S.files = [DEMO]; $('caption').value = WORDS.caption; $('threads').value = WORDS.threads; $('name').value = WORDS.name; $('topic').value = WORDS.topic;

const post = () => ({ to: ['instagram', 'threads'], files: S.files, caption: $('caption').value, threads: { text: $('threads').value, topic: $('topic').value.trim().replace(/^#/, '') || undefined }, alt: [] });
const put = (box, html) => { // a film that is already running moves over into the new drawing and runs on
  const old = new Map([...box.querySelectorAll('video')].map((v) => [v.getAttribute('src'), v])), t = document.createElement('template'); t.innerHTML = html;
  const keep = []; for (const v of t.content.querySelectorAll('video')) { const o = old.get(v.getAttribute('src')); if (o) { const at = o.currentTime; v.replaceWith(o); keep.push([o, at]); } }
  const x = box.querySelector('.pl-slides')?.scrollLeft; box.replaceChildren(t.content); for (const [o] of keep) o.play().catch(() => {}); if (x) box.querySelector('.pl-slides')?.scrollTo(x, 0);
};
const MARK = { stop: 'Stop', look: 'Look', good: 'Good' };
function draw() {
  const p = post(), who = { name: $('name').value.trim().replace(/^@/, '') || 'yourname' }, all = check(p), n = [...p.caption].length, m = threadsLength(p.threads.text), reel = p.files.length === 1 && p.files[0].kind === 'video';
  put($('ig'), instagram(p, who)); put($('th'), threads(p, who)); put($('grid'), grid(p, who)); $('sw').hidden = !reel;
  $('n-ig').textContent = `${n.toLocaleString('en')} of ${LIMITS.instagram.caption.toLocaleString('en')}`; $('n-ig').className = n > LIMITS.instagram.caption ? 'over' : ''; $('n-th').textContent = `${m} of ${LIMITS.threads.text}`; $('n-th').className = m > LIMITS.threads.text ? 'over' : '';
  $('said').querySelector('ul').innerHTML = ['stop', 'look', 'good'].flatMap((l) => all.filter((f) => f.level === l)).map((f) => `<li class="${f.level}"><b>${MARK[f.level]}</b><div><p>${esc(f.text)}</p>${f.fix ? `<p class="fix">${esc(f.fix)}</p>` : ''}<small>${f.on}</small></div></li>`).join('');
}
const note = (t) => { $('note').textContent = t; $('note').classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => $('note').classList.remove('on'), 2600); };

async function take(list) {
  const files = []; for (const u of S.urls) URL.revokeObjectURL(u); S.urls = [];
  for (const f of [...list].slice(0, 20)) {
    try {
      const o = await probe({ name: f.name, size: f.size, read: (at, n) => f.slice(at, at + n).arrayBuffer() }), src = URL.createObjectURL(f); S.urls.push(src);
      if (o.kind === 'image' && !o.width) await new Promise((r) => { const i = new Image(); i.onload = () => { o.width = i.naturalWidth; o.height = i.naturalHeight; r(); }; i.onerror = r; i.src = src; });
      files.push({ ...o, src: o.kind === 'image' && !o.width ? '' : src });
    } catch (e) { note(e.message); }
  }
  if (!files.length) return; const demo = S.files[0] === DEMO; S.files = files;
  if (demo && $('caption').value === WORDS.caption) { $('caption').value = ''; $('threads').value = ''; $('topic').value = ''; $('caption').focus({ preventScroll: true }); } draw();
}
$('files').addEventListener('change', (e) => { take(e.target.files); e.target.value = ''; });
for (const k of ['dragenter', 'dragover']) addEventListener(k, (e) => { e.preventDefault(); $('drop').classList.add('over'); }); for (const k of ['dragleave', 'drop']) addEventListener(k, (e) => { e.preventDefault(); if (k === 'drop' || !e.relatedTarget) $('drop').classList.remove('over'); });
addEventListener('drop', (e) => { if (e.dataTransfer?.files.length) take(e.dataTransfer.files); }); addEventListener('paste', (e) => { if (e.clipboardData?.files.length) take(e.clipboardData.files); });
let t; $('form').addEventListener('input', (e) => { if (e.target.type === 'file') return; clearTimeout(t); t = setTimeout(draw, 90); }); $('form').addEventListener('submit', (e) => e.preventDefault());
$('covered').addEventListener('change', (e) => $('ig').classList.toggle('show-covered', e.target.checked));
const copy = async (text, said) => { try { await navigator.clipboard.writeText(text); note(said); } catch { note('Your browser did not let me copy. Mark it by hand.'); } };
$('copy').addEventListener('click', () => { const p = post(), j = { to: p.to, files: p.files.map((f) => f.name), caption: p.caption, threads: p.threads }; copy(`Use post-on-social-lite. Save this as post.json beside the file, look at it, show it to me, and post it after my yes:\n\n${JSON.stringify(j, null, 2)}`, 'Copied. Paste it into your coding agent.'); });
for (const b of document.querySelectorAll('.cmd button')) b.addEventListener('click', () => copy(b.nextElementSibling.innerText, 'Copied.'));
draw();
