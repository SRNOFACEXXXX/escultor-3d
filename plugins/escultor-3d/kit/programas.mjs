// Acha os programas de fora que o kit usa (navegador e ffmpeg) em Windows, Mac e Linux, e explica o que fazer quando faltam.
//   node programas.mjs            diz o que achou e o que falta
// Para apontar à mão: CHROME=caminho e FFMPEG=caminho no ambiente.
import { spawnSync } from 'node:child_process'; import { existsSync } from 'node:fs'; import { homedir } from 'node:os'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const E = process.env, WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
/** Procura um comando no PATH, sem abrir janela. */
const noPath = (nome) => { const r = spawnSync(WIN ? 'where' : 'which', [nome], { encoding: 'utf8', windowsHide: true }); return r.status === 0 ? r.stdout.split(/\r?\n/).find(Boolean)?.trim() ?? null : null; };
const lugaresDoNavegador = () => {
  if (WIN) { const raizes = [E.ProgramFiles, E['ProgramFiles(x86)'], E.LOCALAPPDATA].filter(Boolean); return ['Google/Chrome/Application/chrome.exe', 'Chromium/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe'].flatMap((q) => raizes.map((r) => join(r, q))); }
  if (MAC) return ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser'].flatMap((n) => ['/Applications', join(homedir(), 'Applications')].map((r) => `${r}/${n}.app/Contents/MacOS/${n}`));
  return ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].flatMap((n) => [`/usr/bin/${n}`, `/usr/local/bin/${n}`, `/snap/bin/${n}`]).concat('/opt/google/chrome/chrome');
};
export const achaNavegador = () => { if (E.CHROME) return existsSync(E.CHROME) ? E.CHROME : null; return lugaresDoNavegador().find(existsSync) ?? (WIN || MAC ? null : ['google-chrome', 'chromium', 'chromium-browser'].map(noPath).find(Boolean) ?? null); };
export const achaFfmpeg = () => { if (E.FFMPEG) return existsSync(E.FFMPEG) ? E.FFMPEG : null; return noPath('ffmpeg') ?? (WIN ? [E.LOCALAPPDATA && join(E.LOCALAPPDATA, 'Microsoft/WinGet/Links/ffmpeg.exe'), 'C:/ffmpeg/bin/ffmpeg.exe', E.ProgramFiles && join(E.ProgramFiles, 'ffmpeg/bin/ffmpeg.exe'), E.ProgramData && join(E.ProgramData, 'chocolatey/bin/ffmpeg.exe')] : ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg']).find((p) => p && existsSync(p)) ?? null; };
const FALTA = {
  navegador: `Não achei Chrome, Edge, Brave nem Chromium${E.CHROME ? ` (CHROME aponta para "${E.CHROME}", que não existe)` : ''}. Instale um deles, ou diga onde está: CHROME=caminho.`,
  ffmpeg: `Não achei o ffmpeg${E.FFMPEG ? ` (FFMPEG aponta para "${E.FFMPEG}", que não existe)` : ''}. Para instalar: Windows, "winget install Gyan.FFmpeg"; Mac, "brew install ffmpeg"; Linux, "sudo apt install ffmpeg". Depois abra um terminal novo. Se já tem, diga onde está: FFMPEG=caminho.`,
};
const exige = (nome, acha) => { const p = acha(); if (!p) { console.error(FALTA[nome]); process.exit(2); } return p; };
export const navegador = () => exige('navegador', achaNavegador), ffmpeg = () => exige('ffmpeg', achaFfmpeg);
/** Para o programa com uma frase clara quando o Node é velho demais. */
export function pedeNode(maior, menor, quem) { const [a, b] = process.versions.node.split('.').map(Number); if (a > maior || (a === maior && b >= menor)) return; console.error(`${quem} pede Node ${maior}.${menor} ou mais novo; este é o ${process.versions.node}. Baixe em https://nodejs.org (a versão LTS serve).`); process.exit(2); }
export const FONTE = ['C:/Windows/Fonts/arialbd.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/Library/Fonts/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'].find(existsSync) ?? null;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [a, b] = process.versions.node.split('.').map(Number), n22 = a > 22 || (a === 22 && b >= 15), c = achaNavegador(), f = achaFfmpeg();
  console.log([`Node ${process.versions.node}: ${a < 18 ? 'VELHO DEMAIS, precisa do 18' : n22 ? 'serve para tudo' : 'serve para itens, fotos, grade e régua; criatura com esqueleto e o teste das técnicas pedem 22.15'}`, c ? `Navegador: ${c}` : `${FALTA.navegador}\nSem navegador ainda dá: fotografar.mjs usa o estúdio no processador (estudio-cpu.mjs) e exportar-criatura.mjs não precisa dele. Só o exportar.mjs (itens) fica de fora.`, f ? `ffmpeg: ${f}` : FALTA.ffmpeg].join('\n')); process.exitCode = a >= 18 && f ? 0 : 1;
}
