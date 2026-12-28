// What a file is, read from its own bytes: kind, size, and for a video its length, pictures a second, codec, sound and where its table of contents stands.
// Plain JavaScript without imports: the command line tool reads from the disk with it, the page in docs/ from a dropped file. Nothing is uploaded for it.

const text = (v, at, n) => { let s = ""; for (let i = 0; i < n && at + i < v.byteLength; i++) s += String.fromCharCode(v.getUint8(at + i)); return s; };

/** file: { name, size, read(position, length) => Promise<Uint8Array | ArrayBuffer> } */
export async function probe(file) {
  const out = { name: file.name, size: file.size, kind: "", mime: "", width: 0, height: 0, seconds: 0, fps: 0, codec: "" };
  const at = async (pos, len) => { const b = await file.read(pos, Math.min(len, Math.max(0, file.size - pos))), u = b instanceof ArrayBuffer ? new Uint8Array(b) : b; return new DataView(u.buffer, u.byteOffset, u.byteLength); };
  const h = await at(0, 32);
  if (h.byteLength < 12) throw new Error(`${file.name} is empty or cut off.`);
  const picture = (mime) => Object.assign(out, { kind: "image", mime });
  if (h.getUint16(0) === 0xffd8) { picture("image/jpeg"); return Object.assign(out, await jpeg(at, file.size)); }
  if (h.getUint32(0) === 0x89504e47) { picture("image/png"); const v = await at(16, 8); return Object.assign(out, { width: v.getUint32(0), height: v.getUint32(4) }); }
  if (text(h, 0, 4) === "RIFF" && text(h, 8, 4) === "WEBP") { picture("image/webp"); return Object.assign(out, webp(await at(0, 40))); }
  if (text(h, 0, 3) === "GIF") return Object.assign(picture("image/gif"), { width: h.getUint16(6, true), height: h.getUint16(8, true) });
  if (text(h, 4, 4) === "ftyp") {
    const brand = text(h, 8, 4);
    if (/^(heic|heix|hevc|mif1|msf1)/.test(brand)) return picture("image/heic");
    if (brand === "avif") return picture("image/avif");
    Object.assign(out, { kind: "video", mime: brand === "qt  " ? "video/quicktime" : "video/mp4" });
    return Object.assign(out, await movie(at, file.size));
  }
  if (["moov", "mdat", "wide", "free"].includes(text(h, 4, 4))) { Object.assign(out, { kind: "video", mime: "video/quicktime" }); return Object.assign(out, await movie(at, file.size)); }
  throw new Error(`${file.name}: use a picture (JPEG or PNG) or a video (MP4 or MOV).`);
}

async function jpeg(at, size) {
  for (let pos = 2, turned = false; pos < size;) {
    const v = await at(pos, 12);
    if (v.byteLength < 9 || v.getUint8(0) !== 0xff) return {};
    const mark = v.getUint8(1), len = v.getUint16(2);
    if (mark === 0xe1 && !turned) turned = await quarterTurn(at, pos + 4, len);
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) { const height = v.getUint16(5), width = v.getUint16(7); return turned ? { width: height, height: width, turned } : { width, height }; }
    pos += 2 + len;
  }
  return {};
}

/** Does the camera's note say the picture lies on its side? Then width and height change places. */
async function quarterTurn(at, pos, len) {
  const v = await at(pos, Math.min(len, 4096));
  if (text(v, 0, 4) !== "Exif" || v.byteLength < 22) return false;
  const little = text(v, 6, 2) === "II", start = 6 + v.getUint32(10, little);
  if (start + 2 > v.byteLength) return false;
  for (let i = 0, n = v.getUint16(start, little); i < n; i++) { const p = start + 2 + i * 12; if (p + 10 > v.byteLength) return false; if (v.getUint16(p, little) === 0x0112) return v.getUint16(p + 8, little) >= 5; }
  return false;
}

function webp(v) {
  const how = text(v, 12, 4);
  if (how === "VP8X") return { width: 1 + (v.getUint32(24, true) & 0xffffff), height: 1 + (v.getUint32(26, true) >>> 8) };
  if (how === "VP8 ") return { width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
  if (how === "VP8L") { const b = v.getUint32(21, true); return { width: 1 + (b & 0x3fff), height: 1 + ((b >>> 14) & 0x3fff) }; }
  return {};
}

const CODECS = { avc1: "H.264", avc3: "H.264", hvc1: "H.265", hev1: "H.265", dvh1: "H.265", dvhe: "H.265", vp08: "VP8", vp09: "VP9", av01: "AV1", apcn: "ProRes", apch: "ProRes", apcs: "ProRes", apco: "ProRes", ap4h: "ProRes" };

/** Walks the boxes of an MP4 or MOV. */
async function movie(at, size) {
  const info = { seconds: 0, width: 0, height: 0, fps: 0, codec: "", sound: false, fastStart: true };
  let seenData = false;
  const boxes = async (from, to, on) => {
    for (let pos = from; pos + 8 <= to;) {
      const v = await at(pos, 16);
      if (v.byteLength < 8) return;
      let len = v.getUint32(0), head = 8; const type = text(v, 4, 4);
      if (len === 1 && v.byteLength >= 16) { len = v.getUint32(8) * 4294967296 + v.getUint32(12); head = 16; } else if (len === 0) len = to - pos;
      if (len < head) return;
      await on(type, pos + head, Math.min(pos + len, to));
      pos += len;
    }
  };
  await boxes(0, size, async (type, a, b) => {
    if (type === "mdat") seenData = true;
    if (type !== "moov") return;
    if (seenData) info.fastStart = false;
    await boxes(a, b, async (t, c, d) => {
      if (t === "mvhd") { const v = await at(c, 32), one = v.getUint8(0) === 1; info.seconds = one ? (v.getUint32(24) * 4294967296 + v.getUint32(28)) / v.getUint32(20) : v.getUint32(16) / v.getUint32(12); }
      if (t !== "trak") return;
      const k = { is: "", w: 0, h: 0, scale: 0, frames: 0, ticks: 0, codec: "" };
      const inside = async (x, c2, d2) => {
        if (x === "tkhd") {
          const v = await at(c2, 96), long = v.getUint8(0) === 1, o = long ? 88 : 76, m = long ? 52 : 40;
          k.w = v.getUint32(o) / 65536; k.h = v.getUint32(o + 4) / 65536;
          if (v.getInt32(m) === 0 && v.getInt32(m + 4) !== 0) [k.w, k.h] = [k.h, k.w]; // filmed on its side
        } else if (["mdia", "minf", "stbl"].includes(x)) await boxes(c2, d2, inside);
        else if (x === "hdlr") { const t2 = text(await at(c2 + 8, 4), 0, 4); if (["vide", "soun"].includes(t2)) k.is = t2; }
        else if (x === "mdhd") { const v = await at(c2, 24); k.scale = v.getUint8(0) === 1 ? v.getUint32(20) : v.getUint32(12); }
        else if (x === "stsd") k.codec = text(await at(c2 + 12, 4), 0, 4);
        else if (x === "stts") { const n = Math.min((await at(c2 + 4, 4)).getUint32(0), 2000), v = await at(c2 + 8, n * 8); for (let i = 0; i + 8 <= v.byteLength; i += 8) { k.frames += v.getUint32(i); k.ticks += v.getUint32(i) * v.getUint32(i + 4); } }
      };
      await boxes(c, d, inside);
      if (k.is === "soun") info.sound = true;
      if (k.is === "vide" && !info.width) {
        info.width = Math.round(k.w); info.height = Math.round(k.h); info.codec = CODECS[k.codec] || k.codec.trim();
        if (k.frames && k.ticks && k.scale) info.fps = Math.round((k.frames / (k.ticks / k.scale)) * 100) / 100;
      }
    });
  });
  return info;
}
