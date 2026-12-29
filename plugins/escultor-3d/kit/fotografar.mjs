#!/usr/bin/env node
// Fotografa um .glb qualquer sempre nos mesmos ângulos e na mesma escala, sem perspectiva: é a foto que a grade, a régua de cor e os juízes usam.
//   node fotografar.mjs <modelo.glb> [--saida fotos] [--vistas frente,lado,tres,costas] [--barro] [--centro x,y,z] [--altura metros] [--tam 1400x1400] [--fundo "#6a6c6d"] [--luz estudio|tocha]
//                       [--desenho "frente=a.png,lado=b.png"] [--nome prefixo]
// Vistas: frente, lado (olhando do lado +X), lado-esquerdo, tres (40 graus), costas, cima, jogo (de cima, a 50 graus); ou um ângulo: "36" ou "36/15" (volta/altura).
// --barro tira a tinta: é como se julga a forma. --centro e --altura fecham o quadro num pedaço (o rosto, a mão); sem eles, o modelo inteiro.
// --desenho põe a imagem ao lado de cada vista, na mesma altura. Saem <prefixo><vista>.png, <prefixo>folha.png e <prefixo>fotos.json (centímetros por ponto e onde é o zero, em cada vista).
// Node 18 ou mais e um navegador. Sem navegador (ou com --cpu), fotografa no processador com o estudio-cpu.mjs: só precisa do ffmpeg. Lê .glb com WebP ou PNG.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { basename, dirname, extname, join, resolve } from 'node:path'; import { abre, opcoes } from './navegador.mjs'; import { achaNavegador } from './programas.mjs'; import { fotografaCPU } from './estudio-cpu.mjs';
const { op, soltos: [arq] } = opcoes(); if (!arq || !existsSync(arq)) { console.error(`${arq ? `Não achei o arquivo ${arq}\n` : ''}Uso: node fotografar.mjs <modelo.glb> [--saida pasta] [--vistas frente,lado,tres] [--barro] [--centro x,y,z] [--altura metros] [--desenho "frente=a.png"]`); process.exit(2); }
const NOMES = { frente: [0, 0], lado: [90, 0], 'lado-esquerdo': [-90, 0], tres: [40, 0], costas: [180, 0], cima: [0, 90], jogo: [25, 50] }, saida = resolve(op.saida ?? 'fotos'), pre = op.nome ? `${op.nome}-` : '', [w, h] = (op.tam ?? '1400x1400').split('x').map(Number);
const vistas = (op.vistas ?? 'frente,lado,tres,costas').split(',').map((v) => { const a = NOMES[v] ?? v.split('/').map(Number); if (a.some(Number.isNaN)) { console.error(`Não conheço a vista "${v}". Há: ${Object.keys(NOMES).join(', ')}, ou um ângulo como 36 ou 36/15.`); process.exit(2); } return { nome: v.replace('/', '_'), az: a[0], el: a[1] ?? 0 }; });
const desenhos = Object.fromEntries((op.desenho ?? '').split(',').filter(Boolean).map((d) => { const i = d.indexOf('='), a = d.slice(i + 1); if (!existsSync(a)) { console.error(`Não achei o desenho ${a}`); process.exit(2); } return [d.slice(0, i), a]; })), dados = {};
for (const v of vistas) if (desenhos[v.nome]) v.desenhoArq = resolve(desenhos[v.nome]), v.desenho = `data:image/${extname(desenhos[v.nome]).slice(1).toLowerCase().replace('jpg', 'jpeg')};base64,${readFileSync(desenhos[v.nome]).toString('base64')}`;
mkdirSync(saida, { recursive: true });
const pedido = { glb: basename(arq), vistas, w, h, barro: !!op.barro, centro: op.centro?.split(',').map(Number), altura: op.altura && +op.altura, fundo: op.fundo ?? '#6a6c6d', luz: op.luz ?? 'estudio' }, cpu = !!op.cpu || !achaNavegador();
const recebe = (rota, nome, b) => { if (rota === 'dados') { Object.assign(dados, JSON.parse(b.toString())); return; } const alvo = join(saida, `${pre}${nome}.png`); writeFileSync(alvo, b); console.log(`gravado: ${alvo}`); };
if (cpu) console.log('estúdio sem navegador (CPU): sem sombras e sem mapa de relevo; forma e silhueta iguais às do navegador');
const erros = cpu ? await fotografaCPU({ arquivo: resolve(arq), pedido, recebe }) : await abre({ pagina: 'estudio.html', pedido, raizes: { obra: dirname(resolve(arq)) }, minutos: 3, recebe });
if (!erros) { writeFileSync(join(saida, `${pre}fotos.json`), JSON.stringify(dados, null, 1)); console.log(`escala: ${dados.cm} cm por ponto; ${dados.triangulos} triângulos; ${dados.tamanho.map((v) => v.toFixed(3)).join(' x ')} m; ${dados.ossos} ossos; texturas ${dados.texturas.join(', ') || 'nenhuma'}`); }
process.exit(erros ? 1 : 0);
