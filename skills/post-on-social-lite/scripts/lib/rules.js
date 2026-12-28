// What Instagram and Threads take, what a phone shows of a post, and the plain sentences about it.
// Plain JavaScript without imports: the command line tool and the page in docs/ run this same file.

/** The day the numbers were last read. Where they stand: references/RULES.md. */
export const READ = "29 December 2026";

export const LIMITS = {
  instagram: {
    caption: 2200, hashtags: 30, hashtagsInApp: 5, mentions: 20, items: 20, alt: 1000,
    picture: { mb: 8, tallest: 3 / 4, widest: 1.91, narrow: 320, sharp: 1080 },
    reel: { mb: 300, mbSmooth: 60, shortest: 3, longest: 900, fps: [23, 60], width: 1920 },
  },
  threads: {
    text: 500, topic: 50, items: 20,
    picture: { mb: 8, widest: 10, narrow: 320 },
    video: { mb: 1000, longest: 300, fps: [23, 60], width: 1920 },
  },
};

/** What a reel's buttons and caption cover, in pixels of a 1080 x 1920 picture: the zone our own reels keep free. */
export const COVERED = { top: 230, bottom: 480, right: 230 };

const HASHTAG = /#[\p{L}\p{N}_]+/gu;
const MENTION = /(?<![\p{L}\p{N}_.@])@([A-Za-z0-9._]{1,30})/gu;
const LINK = /\bhttps?:\/\/[^\s]+|\bwww\.[^\s]+/gi;

export const hashtags = (text) => String(text || "").match(HASHTAG) || [];
export const mentions = (text) => [...String(text || "").matchAll(MENTION)].map((m) => m[1].replace(/\.+$/, "")).filter(Boolean);
export const links = (text) => String(text || "").match(LINK) || [];

const bytes = (c) => new TextEncoder().encode(c).length;
const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200d\ufe0f]/u;
/** Threads counts an emoji as its bytes, everything else as one. */
export const threadsLength = (text) => [...String(text || "")].reduce((n, c) => n + (EMOJI.test(c) ? bytes(c) : 1), 0);

/** What a phone shows of a caption before "more": about 125 characters, or the first line break after some words. */
export function shown(text, max = 125) {
  const all = String(text || "").trim(), line = all.split("\n")[0];
  if (line.length < all.length && line.length <= max) return { text: line, more: true };
  if (all.length <= max) return { text: all, more: false };
  const cut = all.slice(0, max), at = cut.lastIndexOf(" ");
  return { text: cut.slice(0, at > 60 ? at : max).replace(/[\s,;:.]+$/, ""), more: true };
}

/** photo, carousel, reel or text, from the files. */
export function kindOf(files) {
  if (!files.length) return "text";
  if (files.length > 1) return "carousel";
  return files[0].kind === "video" ? "reel" : "photo";
}

const mb = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);
const shape = (f) => (f.width && f.height ? f.width / f.height : 0);
const NAMES = [[9 / 16, "9:16"], [2 / 3, "2:3"], [3 / 4, "3:4"], [4 / 5, "4:5"], [1, "1:1"], [4 / 3, "4:3"], [3 / 2, "3:2"], [16 / 9, "16:9"], [1.91, "1.91:1"]];
/** 0.8 is "4:5"; a shape without a name is given in pixels. */
export const shapeName = (r) => { const hit = NAMES.find(([v]) => Math.abs(v - r) < 0.012); return hit ? hit[1] : r < 1 ? `1:${(1 / r).toFixed(2)}` : `${r.toFixed(2)}:1`; };

/**
 * Looks at a post before Meta does.
 * post: { to: ["instagram", "threads"], files: [{ name, kind, mime, size, width, height, seconds, fps, codec, sound, fastStart }], caption, threads: { text, topic }, alt }
 * Returns findings: { level: "stop" | "look" | "good", on: "Instagram" | "Threads", text, fix }. "stop" will be refused, "look" is worth a look.
 */
export function check(post) {
  const out = [], files = post.files || [], kind = post.kind || kindOf(files);
  const say = (level, on, text, fix = "") => out.push({ level, on, text, fix });
  if ((post.to || []).includes("instagram")) onInstagram(post, files, kind, say);
  if ((post.to || []).includes("threads")) onThreads(post, files, kind, say);
  return out;
}

export const stops = (findings) => findings.filter((f) => f.level === "stop");

function onInstagram(post, files, kind, say) {
  const L = LIMITS.instagram, on = "Instagram", caption = String(post.caption || "");
  if (kind === "text") return say("stop", on, "Instagram takes no post without a picture or a video.", "Add a file, or post the words to Threads only.");
  if (files.length > L.items) say("stop", on, `${files.length} files: a carousel holds ${L.items} at most.`);
  files.forEach((f, i) => (f.kind === "video" ? video(f, on, L.reel, say, kind === "reel") : igPicture(f, i, files, say)));
  // the words
  const n = [...caption].length, tags = hashtags(caption), names = mentions(caption);
  if (n > L.caption) say("stop", on, `The caption has ${n.toLocaleString("en")} characters, ${L.caption.toLocaleString("en")} are allowed.`, `Take out ${(n - L.caption).toLocaleString("en")}.`);
  if (tags.length > L.hashtags) say("stop", on, `${tags.length} hashtags: the API refuses more than ${L.hashtags}.`);
  else if (tags.length > L.hashtagsInApp) say("look", on, `${tags.length} hashtags. The Instagram app itself allows ${L.hashtagsInApp} since December 2025; more goes through the API, and looks like it.`, "Keep the 3 to 5 that name the topic.");
  if (names.length > L.mentions) say("stop", on, `${names.length} @names: ${L.mentions} are allowed.`);
  else if (names.length) say("look", on, `@${[...new Set(names)].join(", @")}: Instagram tells the real account with that name. Is it the right one?`);
  if (links(caption).length) say("look", on, "A link in a caption cannot be tapped on Instagram.", "Say where it is: in the bio, or in a DM.");
  if (!n) say("look", on, "No caption. Search on Instagram reads the caption.");
  else { const s = shown(caption); say("good", on, s.more ? `Before “more” a phone shows: “${s.text}”` : "The whole caption is shown without a tap."); }
  if (post.alt?.some((a) => a && a.length > L.alt)) say("stop", on, `A picture description may have ${L.alt} characters.`);
}

function igPicture(f, i, files, say) {
  const P = LIMITS.instagram.picture, on = "Instagram", r = shape(f), many = files.length > 1;
  if (f.mime !== "image/jpeg") say(f.canConvert ? "look" : "stop", on, `${f.name} is ${kindName(f)}, and Instagram takes JPEG only.`, f.canConvert ? "A JPEG copy goes out, your file stays as it is." : `ffmpeg -i "${f.name}" -q:v 2 "${stem(f.name)}.jpg"`);
  if (f.size > P.mb * 1e6 && f.mime === "image/jpeg") say("stop", on, `${f.name} has ${mb(f.size)}, ${P.mb} MB are allowed.`, `ffmpeg -i "${f.name}" -vf "scale='min(1440,iw)':-2" -q:v 2 "${stem(f.name)}-small.jpg"`);
  if (r && r < P.tallest - 0.004) say("stop", on, `${f.name} is ${shapeName(r)}, taller than a feed post may be (3:4).`, `ffmpeg -i "${f.name}" -vf "crop=iw:iw*4/3:0:(ih-oh)/2" -q:v 2 "${stem(f.name)}-3x4.jpg" cuts from the middle; put a number of pixels in place of (ih-oh)/2 where that would cut a head. Then write the new name into "files".`);
  else if (r > P.widest + 0.01) say("stop", on, `${f.name} is ${shapeName(r)}, wider than a feed post may be (1.91:1).`, `ffmpeg -i "${f.name}" -vf "crop=ih*1.9:ih" -q:v 2 "${stem(f.name)}-wide.jpg"`);
  else if (r && !many) say("good", on, `${f.name}: ${f.width} x ${f.height}, ${shapeName(r)}.${r > 1.05 ? " An upright 4:5 fills more of the phone." : ""}`);
  if (many && i > 0 && r && shape(files[0]) && Math.abs(r - shape(files[0])) > 0.02) say("look", on, `${f.name} is ${shapeName(r)}, the first one ${shapeName(shape(files[0]))}: Instagram cuts every slide to the shape of the first.`);
  if (f.width && f.width < P.sharp) say("look", on, `${f.name} is ${f.width} pixels wide. A phone shows ${P.sharp}: it will look soft.`);
  if (many && i === files.length - 1) say("good", on, `${files.length} slides in the shape of the first one.`);
}

function video(f, on, V, say, reel) {
  const r = shape(f), copy = (how) => `ffmpeg -i "${f.name}" ${how} "${stem(f.name)}-ready.mp4"`;
  const again = "-c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart";
  if (f.seconds && V.shortest && f.seconds < V.shortest) say("stop", on, `${f.name} is ${f.seconds.toFixed(1)} seconds long, ${V.shortest} are the least.`);
  if (f.seconds > V.longest) say("stop", on, `${f.name} is ${Math.round(f.seconds)} seconds long, ${V.longest} are allowed.`, copy(`-t ${V.longest} -c copy`));
  if (f.codec && !["H.264", "H.265"].includes(f.codec)) say("stop", on, `${f.name} is packed as ${f.codec}. Meta reads H.264 and H.265.`, copy(again));
  if (f.fps && (f.fps < V.fps[0] - 0.05 || f.fps > V.fps[1] + 0.05)) say("stop", on, `${f.name} has ${f.fps} pictures a second, ${V.fps[0]} to ${V.fps[1]} are allowed.`, copy(`-r 30 ${again}`));
  if (f.width > V.width) say("stop", on, `${f.name} is ${f.width} pixels wide, ${V.width} are allowed.`, copy(`-vf scale=1080:-2 ${again}`));
  if (f.size > V.mb * 1e6) say("stop", on, `${f.name} has ${mb(f.size)}, ${V.mb} MB are allowed.`, copy(again));
  else if (V.mbSmooth && f.size > V.mbSmooth * 1e6) say("look", on, `${f.name} has ${mb(f.size)}. Our own uploads above about ${V.mbSmooth} MB were refused now and then.`, copy(again));
  if (f.fastStart === false) say("look", on, `${f.name} keeps its table of contents at the end; Meta asks for it in front.`, f.canConvert ? "A copy with it in front goes out, the picture stays untouched." : copy("-c copy -movflags +faststart"));
  if (reel && r && Math.abs(r - 9 / 16) > 0.02) say("look", on, `${f.name} is ${shapeName(r)}. A reel fills the phone at 9:16; the rest gets bars or is cut.`);
  if (reel && f.sound === false) say("look", on, `${f.name} has no sound.`);
  if (f.width && f.width < 720 && r < 1) say("look", on, `${f.name} is ${f.width} pixels wide. 1080 looks sharp on a phone.`);
  if (f.seconds) say("good", on, `${f.name}: ${f.width} x ${f.height}, ${f.seconds < 60 ? `${Math.round(f.seconds)} seconds` : `${Math.floor(f.seconds / 60)}:${String(Math.round(f.seconds % 60)).padStart(2, "0")} minutes`}${f.fps ? `, ${f.fps} pictures a second` : ""}.`);
}

function onThreads(post, files, kind, say) {
  const L = LIMITS.threads, on = "Threads", text = String(post.threads?.text ?? post.caption ?? ""), n = threadsLength(text), topic = String(post.threads?.topic || "");
  if (!n && !files.length) say("stop", on, "Nothing to post: no words and no file.");
  if (n > L.text) say("stop", on, `${n} characters, ${L.text} are allowed (an emoji counts as its bytes).`, post.threads?.text ? `Take out ${n - L.text}.` : "Write a shorter text for Threads: threads.text in the post file.");
  else if (n) say("good", on, `${n} of ${L.text} characters.`);
  if (files.length > L.items) say("stop", on, `${files.length} files: a carousel holds ${L.items} at most.`);
  if (topic && ([...topic].length > L.topic || /[.&]/.test(topic))) say("stop", on, `The topic may have ${L.topic} characters, without . and &.`);
  if (hashtags(text).length > 1) say("look", on, "Threads shows one topic for a post; more hashtags stay plain words.", "Use threads.topic for the one that counts.");
  if (links(text).length) say("look", on, "The first link becomes a preview card. Posts that keep the link for the first comment tend to travel further; that is our experience, not a rule.");
  for (const f of files) {
    if (f.kind === "video") { if (!(post.to || []).includes("instagram") || f.seconds > L.video.longest) video(f, on, L.video, say, false); continue; }
    if (!["image/jpeg", "image/png"].includes(f.mime)) say(f.canConvert ? "look" : "stop", on, `${f.name} is ${kindName(f)}; Threads takes JPEG and PNG.`, f.canConvert ? "A JPEG copy goes out." : "");
    if (f.size > L.picture.mb * 1e6 && ["image/jpeg", "image/png"].includes(f.mime)) say(f.canConvert ? "look" : "stop", on, `${f.name} has ${mb(f.size)}, ${L.picture.mb} MB are allowed.`, f.canConvert ? "A smaller JPEG copy goes out." : "");
    if (shape(f) > L.picture.widest) say("stop", on, `${f.name} is wider than ${L.picture.widest}:1.`);
  }
}

const kindName = (f) => ({ "image/png": "a PNG", "image/webp": "a WebP", "image/heic": "a HEIC", "image/gif": "a GIF", "image/avif": "an AVIF" }[f.mime] || `of the kind ${f.mime || "unknown"}`);
const stem = (n) => n.replace(/\.[^.]+$/, "");
