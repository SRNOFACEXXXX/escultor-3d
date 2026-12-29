// Estúdio sem navegador: faz no processador (CPU) as mesmas fotos do estudio.html, para máquinas sem Chrome e sem placa de vídeo (nuvem, servidor).
// Usado pelo fotografar.mjs quando não há navegador ou com --cpu. Precisa só do Node e do ffmpeg (que lê as imagens WebP e PNG).
// Mesma câmera sem perspectiva, mesma escala, mesmas luzes e mesmo fotos.json do estúdio. O que fica de fora: sombras projetadas e o mapa de relevo (normal map);
// o brilho é só difuso. A forma e a silhueta saem iguais; a luz fica um pouco mais chapada.
import { spawnSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { deflateSync } from 'node:zlib'; import { ffmpeg } from './programas.mjs';

// ---------- imagens (ffmpeg lê, o Node grava PNG) ----------
const FF = () => ffmpeg(), PROBE = () => FF().replace(/ffmpeg(\.exe)?$/, (m, e) => `ffprobe${e ?? ''}`);
/** Lê uma imagem (arquivo ou bytes) em RGBA. */
export function leImagem(fonte) {
  const ent = typeof fonte === 'string' ? fonte : '-', input = typeof fonte === 'string' ? undefined : fonte;
  const p = spawnSync(PROBE(), ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', '-i', ent], { input, maxBuffer: 1 << 20 });
  const [w, h] = p.stdout.toString().trim().split(',').map(Number); if (!(w > 0 && h > 0)) throw new Error(`não consegui ler a imagem ${typeof fonte === 'string' ? fonte : '(dentro do .glb)'}`);
  const r = spawnSync(FF(), ['-v', 'error', '-i', ent, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { input, maxBuffer: 1 << 30 });
  if (r.status) throw new Error(r.stderr.toString()); return { w, h, d: new Uint8Array(r.stdout.buffer, r.stdout.byteOffset, w * h * 4) };
}
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
/** Grava RGBA em PNG (RGB, sem transparência, como o estúdio). */
export function png({ w, h, d }) {
  const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { const o = y * (w * 3 + 1); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = o + 1 + x * 3; raw[j] = d[i]; raw[j + 1] = d[i + 1]; raw[j + 2] = d[i + 2]; } }
  const bloco = (t, b) => { const l = Buffer.alloc(4); l.writeUInt32BE(b.length); const tb = Buffer.concat([Buffer.from(t), b]), c = Buffer.alloc(4); c.writeUInt32BE(crc(tb)); return Buffer.concat([l, tb, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ih), bloco('IDAT', deflateSync(raw, { level: 6 })), bloco('IEND', Buffer.alloc(0))]);
}
/** Cola `img` dentro de `alvo` em (x0,0), esticada para (lw x lh), com média de pontos (fica boa reduzindo). */
function cola(alvo, img, x0, lw, lh) {
  for (let y = 0; y < lh; y++) { const sy0 = (y * img.h) / lh, sy1 = ((y + 1) * img.h) / lh; for (let x = 0; x < lw; x++) { const sx0 = (x * img.w) / lw, sx1 = ((x + 1) * img.w) / lw; let r = 0, g = 0, b = 0, n = 0;
    for (let sy = Math.floor(sy0); sy < Math.max(Math.floor(sy0) + 1, Math.ceil(sy1)); sy++) for (let sx = Math.floor(sx0); sx < Math.max(Math.floor(sx0) + 1, Math.ceil(sx1)); sx++) { const i = (Math.min(img.h - 1, sy) * img.w + Math.min(img.w - 1, sx)) * 4; r += img.d[i]; g += img.d[i + 1]; b += img.d[i + 2]; n++; }
    const j = (y * alvo.w + x0 + x) * 4; alvo.d[j] = r / n; alvo.d[j + 1] = g / n; alvo.d[j + 2] = b / n; alvo.d[j + 3] = 255; } }
}
const tela = (w, h) => ({ w, h, d: new Uint8Array(w * h * 4) });

// ---------- .glb ----------
const TIPOS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N_COMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, MAXN = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
function leGlb(arq) {
  const b = readFileSync(arq); if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('não é um .glb');
  let o = 12, J, BIN; while (o < b.length) { const l = b.readUInt32LE(o), t = b.readUInt32LE(o + 4); if (t === 0x4e4f534a) J = JSON.parse(b.subarray(o + 8, o + 8 + l).toString()); else if (t === 0x004e4942) BIN = b.subarray(o + 8, o + 8 + l); o += 8 + l; }
  const vista = (i) => { const v = J.bufferViews[i]; return { b: BIN.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength), st: v.byteStride }; };
  const acc = (i) => { const a = J.accessors[i], T = TIPOS[a.componentType], k = N_COMP[a.type], { b: vb, st } = vista(a.bufferView), ofs = a.byteOffset ?? 0, es = st || k * T.BYTES_PER_ELEMENT, dv = new DataView(vb.buffer, vb.byteOffset, vb.byteLength), out = new Float32Array(a.count * k);
    const lê = { 5120: (p) => dv.getInt8(p), 5121: (p) => dv.getUint8(p), 5122: (p) => dv.getInt16(p, true), 5123: (p) => dv.getUint16(p, true), 5125: (p) => dv.getUint32(p, true), 5126: (p) => dv.getFloat32(p, true) }[a.componentType];
    for (let i = 0; i < a.count; i++) for (let c = 0; c < k; c++) { let x = lê(ofs + i * es + c * T.BYTES_PER_ELEMENT); if (a.normalized) x = Math.max(-1, x / MAXN[a.componentType]); out[i * k + c] = x; } return out; };
  return { J, BIN, vista, acc };
}
const mul = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
const trs = (n) => { if (n.matrix) return n.matrix; const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1], [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1]; };
const srgb2lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), lin2srgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const hex = (h) => { const n = typeof h === 'number' ? h : parseInt(String(h).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => srgb2lin(x / 255)); };
const LUT = new Float32Array(256).map((_, i) => srgb2lin(i / 255));

/** Junta as malhas do .glb em triângulos no mundo (pose de descanso; o esqueleto não mexe nada). */
function cena(arq, barro) {
  const G = leGlb(arq), { J } = G, tris = [], texs = new Map(), info = new Set(); let ossos = 0;
  for (const s of J.skins ?? []) ossos += s.joints.length;
  const tex = (i) => { if (i == null) return null; if (texs.has(i)) return texs.get(i); const t = J.textures[i], src = t.extensions?.EXT_texture_webp?.source ?? t.source, im = J.images[src], img = leImagem(im.bufferView != null ? G.vista(im.bufferView).b : null); const l = new Float32Array(img.w * img.h * 3); for (let k = 0; k < img.w * img.h; k++) for (let c = 0; c < 3; c++) l[k * 3 + c] = LUT[img.d[k * 4 + c]]; const r = { w: img.w, h: img.h, l }; texs.set(i, r); return r; };
  const anda = (ni, pai) => { const n = J.nodes[ni], M = mul(pai, trs(n));
    if (n.mesh != null) for (const p of J.meshes[n.mesh].primitives) { if ((p.mode ?? 4) !== 4) continue; const P = G.acc(p.attributes.POSITION), Nn = p.attributes.NORMAL != null ? G.acc(p.attributes.NORMAL) : null, U = p.attributes.TEXCOORD_0 != null ? G.acc(p.attributes.TEXCOORD_0) : null, C = p.attributes.COLOR_0 != null ? G.acc(p.attributes.COLOR_0) : null, ck = C ? N_COMP[J.accessors[p.attributes.COLOR_0].type] : 0, nv = P.length / 3, I = p.indices != null ? G.acc(p.indices) : Float32Array.from({ length: nv }, (_, i) => i);
      const m = J.materials?.[p.material] ?? {}, pb = m.pbrMetallicRoughness ?? {}; const t = barro ? null : tex(pb.baseColorTexture?.index), fator = barro ? hex(0x8c8074) : (pb.baseColorFactor ?? [1, 1, 1]).slice(0, 3);
      const W = new Float32Array(nv * 3), WN = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { const [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let a = 0; a < 3; a++) W[i * 3 + a] = M[a] * x + M[4 + a] * y + M[8 + a] * z + M[12 + a]; if (Nn) { const [u, v, w] = [Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]]; let q = [0, 1, 2].map((a) => M[a] * u + M[4 + a] * v + M[8 + a] * w); const l = Math.hypot(...q) || 1; q = q.map((e) => e / l); WN.set(q, i * 3); } }
      tris.push({ W, WN: Nn ? WN : null, U, C, ck, I, t, fator }); }
    for (const c of n.children ?? []) anda(c, M); };
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; for (const r of J.scenes[J.scene ?? 0].nodes) anda(r, ID);
  for (const t of texs.values()) info.add(`map ${t.w}`); for (const i of J.images ?? []) info.add(i.mimeType);
  return { malhas: tris, ossos, texturas: [...info] };
}

// ---------- luz e cor (como o three: luz linear, ACES, saída sRGB) ----------
const aces = (c) => { // a mesma curva do ACESFilmicToneMapping do three
  const m1 = [[0.59719, 0.076, 0.0284], [0.35458, 0.90834, 0.13383], [0.04823, 0.01566, 0.83777]], m2 = [[1.60475, -0.10208, -0.00327], [-0.53108, 1.10813, -0.07276], [-0.07367, -0.00605, 1.07602]];
  const v = [0, 1, 2].map((i) => m1[0][i] * c[0] + m1[1][i] * c[1] + m1[2][i] * c[2]).map((x) => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081));
  return [0, 1, 2].map((i) => Math.min(1, Math.max(0, m2[0][i] * v[0] + m2[1][i] * v[1] + m2[2][i] * v[2]))); };

/** Tira as fotos. `recebe(rota, nome, bytes)` como no navegador. Devolve quantos erros houve. */
export async function fotografaCPU({ arquivo, pedido: P, recebe }) {
  try {
    const { malhas, ossos, texturas } = cena(arquivo, P.barro), { w, h } = P, SS = 2, W2 = w * SS, H2 = h * SS;
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; let tri = 0; for (const m of malhas) { tri += m.I.length / 3; for (let i = 0; i < m.W.length; i++) { const a = i % 3; mn[a] = Math.min(mn[a], m.W[i]); mx[a] = Math.max(mx[a], m.W[i]); } }
    const tam = mx.map((x, i) => x - mn[i]), meio = mx.map((x, i) => (x + mn[i]) / 2), c = P.centro ?? meio, raio = Math.hypot(...tam) / 2;
    const alt = P.altura || Math.max(tam[1], (Math.hypot(tam[0], tam[2]) * h) / w, (tam[0] * h) / w) * 1.08, larg = (alt * w) / h, GR = Math.PI / 180, fundo = hex(P.fundo).map(lin2srgb).map((x) => Math.round(x * 255));
    const tocha = P.luz === 'tocha', exp = tocha ? 1.2 : 1.35, hemi = tocha ? [hex(0x6070a0).map((x) => x * 0.35), hex(0x201810).map((x) => x * 0.35)] : [hex(0xe6ebf2).map((x) => x * 1.35), hex(0x6a625a).map((x) => x * 1.35)];
    const LUZES = tocha ? [] : [[0xfff4e6, 2.6, -2, 3, 4], [0xd0dcff, 0.9, 4, 1, 2], [0xffffff, 1.0, 0, 3, -4]].map(([cor, f, x, y, z]) => { const l = Math.hypot(x, y, z); return { cor: hex(cor).map((q) => q * f), d: [x / l, y / l, z / l] }; });
    const dados = { arquivo: P.glb, cm: +((alt * 100) / h).toFixed(5), triangulos: tri, ossos, tamanho: tam, chao: mn[1], texturas, vistas: {}, estudio: 'cpu' }, fotos = [];
    for (const v of P.vistas) {
      const a = v.az * GR, e = Math.min(89.9, v.el) * GR, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; // de onde a câmera olha (eixo z dela)
      let X = [d[2], 0, -d[0]]; const lx = Math.hypot(...X); X = X.map((q) => q / lx); const Y = [d[1] * X[2] - d[2] * X[1], d[2] * X[0] - d[0] * X[2], d[0] * X[1] - d[1] * X[0]];
      const ca = Math.cos(a), sa = Math.sin(a), gira = (p) => [ca * p[0] + sa * p[2], p[1], -sa * p[0] + ca * p[2]]; // as luzes giram com a câmera
      const luzes = LUZES.map((l) => ({ cor: l.cor, d: gira(l.d) })), tPos = tocha ? gira([-raio, raio * 1.6, raio * 1.8]).map((q, i) => q + meio[i]) : null, tI = hex(0xffa050).map((q) => q * 5.5 * raio * 2.6);
      const proj = (p) => { const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return [((q[0] * X[0] + q[1] * X[1] + q[2] * X[2]) / (larg / 2) + 1) / 2, (1 - (q[0] * Y[0] + q[1] * Y[1] + q[2] * Y[2]) / (alt / 2)) / 2, q[0] * d[0] + q[1] * d[1] + q[2] * d[2]]; };
      const Z = new Float32Array(W2 * H2).fill(-Infinity), cor = new Float32Array(W2 * H2 * 3), tem = new Uint8Array(W2 * H2);
      for (const m of malhas) { const nv = m.W.length / 3, S = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { const p = proj([m.W[i * 3], m.W[i * 3 + 1], m.W[i * 3 + 2]]); S[i * 3] = p[0] * W2; S[i * 3 + 1] = p[1] * H2; S[i * 3 + 2] = p[2]; }
        for (let f = 0; f < m.I.length; f += 3) { const i0 = m.I[f], i1 = m.I[f + 1], i2 = m.I[f + 2], x0 = S[i0 * 3], y0 = S[i0 * 3 + 1], x1 = S[i1 * 3], y1 = S[i1 * 3 + 1], x2 = S[i2 * 3], y2 = S[i2 * 3 + 1], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!ar) continue;
          const frente = ar < 0, bx0 = Math.max(0, Math.floor(Math.min(x0, x1, x2))), bx1 = Math.min(W2 - 1, Math.ceil(Math.max(x0, x1, x2))), by0 = Math.max(0, Math.floor(Math.min(y0, y1, y2))), by1 = Math.min(H2 - 1, Math.ceil(Math.max(y0, y1, y2)));
          let fn = null; if (!m.WN) { const A = [0, 1, 2].map((k) => m.W[i1 * 3 + k] - m.W[i0 * 3 + k]), B = [0, 1, 2].map((k) => m.W[i2 * 3 + k] - m.W[i0 * 3 + k]); fn = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = Math.hypot(...fn) || 1; fn = fn.map((q) => q / l); }
          for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const px = x + 0.5, py = y + 0.5, w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / ar, w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / ar, w2 = 1 - w0 - w1; if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            const z = w0 * S[i0 * 3 + 2] + w1 * S[i1 * 3 + 2] + w2 * S[i2 * 3 + 2], k = y * W2 + x; if (z <= Z[k]) continue; Z[k] = z; tem[k] = 1;
            let n = fn ?? [0, 1, 2].map((q) => w0 * m.WN[i0 * 3 + q] + w1 * m.WN[i1 * 3 + q] + w2 * m.WN[i2 * 3 + q]); const nl = Math.hypot(...n) || 1; n = n.map((q) => q / nl); if (!frente) n = n.map((q) => -q);
            let alb = m.fator; if (m.t && m.U) { const u = w0 * m.U[i0 * 2] + w1 * m.U[i1 * 2] + w2 * m.U[i2 * 2], vv = w0 * m.U[i0 * 2 + 1] + w1 * m.U[i1 * 2 + 1] + w2 * m.U[i2 * 2 + 1], tx = Math.min(m.t.w - 1, Math.max(0, Math.floor(u * m.t.w))), ty = Math.min(m.t.h - 1, Math.max(0, Math.floor(vv * m.t.h))), j = (ty * m.t.w + tx) * 3; alb = [m.t.l[j] * m.fator[0], m.t.l[j + 1] * m.fator[1], m.t.l[j + 2] * m.fator[2]]; }
            if (m.C) alb = alb.map((q, i) => q * (w0 * m.C[i0 * m.ck + i] + w1 * m.C[i1 * m.ck + i] + w2 * m.C[i2 * m.ck + i]));
            const hw = 0.5 * n[1] + 0.5, irr = [0, 1, 2].map((i) => hemi[1][i] + (hemi[0][i] - hemi[1][i]) * hw);
            for (const l of luzes) { const dn = Math.max(0, n[0] * l.d[0] + n[1] * l.d[1] + n[2] * l.d[2]); for (let i = 0; i < 3; i++) irr[i] += l.cor[i] * dn; }
            if (tPos) { const p = [0, 1, 2].map((q) => w0 * m.W[i0 * 3 + q] + w1 * m.W[i1 * 3 + q] + w2 * m.W[i2 * 3 + q]), L = tPos.map((q, i) => q - p[i]), dl = Math.hypot(...L), dn = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / dl) / Math.max(dl, 0.01); for (let i = 0; i < 3; i++) irr[i] += tI[i] * dn; }
            for (let i = 0; i < 3; i++) cor[k * 3 + i] = (alb[i] * irr[i]) / Math.PI; } } }
      const img = tela(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = [0, 0, 0]; for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const k = (y * SS + sy) * W2 + x * SS + sx; if (tem[k]) { const t = aces([cor[k * 3] * exp, cor[k * 3 + 1] * exp, cor[k * 3 + 2] * exp]); for (let i = 0; i < 3; i++) s[i] += lin2srgb(t[i]) * 255; } else for (let i = 0; i < 3; i++) s[i] += fundo[i]; }
        const j = (y * w + x) * 4; for (let i = 0; i < 3; i++) img.d[j + i] = Math.round(s[i] / (SS * SS)); img.d[j + 3] = 255; }
      recebe('foto', v.nome, png(img)); fotos.push([v, img]);
      const pt = (p) => { const q = proj(p); return [+(q[0] * w).toFixed(2), +(q[1] * h).toFixed(2)]; }, z0 = pt([0, 0, 0]), um = (p) => pt(p).map((q, i) => +(q - z0[i]).toFixed(3));
      dados.vistas[v.nome] = { volta: v.az, altura: v.el, zero: z0, umCentimetro: { x: um([0.01, 0, 0]), y: um([0, 0.01, 0]), z: um([0, 0, 0.01]) } };
    }
    const H = 700, Wf = Math.round((w * H) / h), L = [];
    for (const [v, C] of fotos) { if (v.desenho) { const i = leImagem(v.desenhoArq); L.push([i, Math.round((i.w * H) / i.h)]); const D = tela(Math.round((i.w * h) / i.h) + w, h); cola(D, i, 0, D.w - w, h); cola(D, C, D.w - w, w, h); recebe('foto', `${v.nome}-ao-lado`, png(D)); } L.push([C, Wf]); }
    const F = tela(L.reduce((s, x) => s + x[1], 0), H); let x = 0; for (const [i, l] of L) { cola(F, i, x, l, H); x += l; } recebe('foto', 'folha', png(F)); recebe('dados', 'dados', Buffer.from(JSON.stringify(dados)));
    return 0;
  } catch (e) { console.log(`ERRO ${e.stack ?? e}`); return 1; }
}
