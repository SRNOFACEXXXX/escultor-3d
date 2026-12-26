# Guia

Os detalhes que não cabem no [README](README-ORIGINAL.md).

1. [O desenho](#1-o-desenho)
2. [O que acontece em cada etapa](#2-o-que-acontece-em-cada-etapa)
3. [Levar para o motor](#3-levar-para-o-motor)
4. [Usar o kit à mão](#4-usar-o-kit-à-mão)
5. [Quando algo dá errado](#5-quando-algo-dá-errado)

## 1. O desenho

O modelo sai tão bom quanto o desenho. Confira:
1. **Três vistas:** frente, lado e três quartos. As costas ajudam muito em capa, mochila e cabelo.
2. **O mesmo personagem em todas,** com a mesma altura, alinhado pelos pés e pelos olhos.
3. **Pose neutra,** com os braços um pouco afastados do corpo. Braço colado esconde a cintura.
4. **Fundo liso,** de uma cor que não exista no personagem.
5. **Luz suave e de frente.** Brilho forte e sombra dura enganam a medição.
6. **Tamanho:** 1.500 pontos de altura por figura, ou mais. Para rosto, uma folha só do rosto, no mesmo tamanho.
7. **PNG** ou JPG de boa qualidade, sem texto por cima.
8. Um detalhe que importa (fivela, runa, cicatriz) merece um recorte grande à parte.

Falta alguma coisa? Mande o que tem. Ele diz o que vai supor.

## 2. O que acontece em cada etapa

1. **Leitura.** Separa as vistas, acha a escala e faz a lista do que não pode faltar.
2. **Molde em barro.** Só a forma, sem cor. A grade compara cada medida com o desenho.
3. **Júri da forma.** Passou, a forma trava.
4. **Mapa.** Em rosto e pele, cada ruga, mancha e cicatriz ganha lugar e tamanho. Só no modo completo.
5. **Tinta.** Pintada em código, pelo mapa e pela régua de cor.
6. **Júri da tinta.**
7. **Pelos.** Cabelo, barba e pelo, por último.
8. **Entrega.**

A pasta de uma peça fica assim:
```
escultor/
  APRENDIDO.md      o seu gosto e as lições
  ACERTOS.md        o que repetir
  placar.json       as notas de cada volta
  goblin/
    desenho/        as vistas separadas
    receita.js      o modelo, em código
    CAMINHO.md      o que funcionou, com medidas
    recados.md      o que os juízes pediram
    fotos/  juri/  molde-travado/  modelo/
    entrega/        o .glb e as fotos finais
```
Guarde a `receita.js`: é por ela que se muda o modelo depois.

Você pode parar em qualquer ponto e voltar outro dia. Diga: "continue a peça goblin, veja escultor/goblin".

## 3. Levar para o motor

Medida em metros, y para cima, frente para +z. Um material só, com cor, relevo, aspereza e metal.

**Three.js**
```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const { scene } = await new GLTFLoader().loadAsync('modelos/frasco.glb');
cena.add(scene);
```
Testado com o r170. Use a WebP, que é menor.

**Blender**
1. Arquivo, Importar, glTF 2.0.
2. Escolha o `.glb`.

Testado no 5.2, com WebP e PNG. Em versão antiga, se a cor não aparecer, use PNG.

**Unity**
1. Gere com textura PNG.
2. Window, Package Manager, botão de mais, "Install package by name", `com.unity.cloud.gltfast`.
3. Arraste o `.glb` para a pasta Assets.

A documentação do glTFast diz que ele não aceita WebP. O resto não foi testado aqui.

**Godot 4**
1. Copie o `.glb` para a pasta do projeto e volte para o editor.
2. Arraste para a cena.

Não foi testado aqui. Se a cor não aparecer, gere em PNG.

**Unreal**
1. Gere com textura PNG.
2. Arraste o `.glb` para o Content Browser.

Não foi testado aqui.

**A diferença entre WebP e PNG.** A imagem é quase a mesma. O PNG faz o arquivo ficar de 2 a 6 vezes maior: o cogumelo do exemplo passa de 0,4 para 2,5 MB. Na versão PNG o arquivo não usa nenhuma extensão do glTF, e por isso abre em mais programas.

## 4. Usar o kit à mão

Para quem programa. Baixe o repositório e rode de qualquer pasta. Aqui `KIT` é `plugins/escultor-3d/kit`.

```
node KIT/programas.mjs
node KIT/exportar.mjs KIT/exemplos/primeiro-item.js --saida modelos --fotos fotos
node KIT/exportar.mjs KIT/exemplos/frasco.js --saida modelos --textura png
node KIT/exportar-criatura.mjs KIT/exemplos/cogumelo.js --saida modelos/cogumelo.glb
node KIT/fotografar.mjs modelos/cogumelo.glb --barro --saida fotos
node KIT/grade.mjs KIT/exemplos/medir/marcos.json medidas
node KIT/grade-textura.mjs KIT/exemplos/medir/regua.json medidas
node KIT/prova-da-regua.mjs
node KIT/tecnicas/conferir.mjs
```

O que cada um faz e pede está em [kit/LEIA-ME.md](plugins/escultor-3d/kit/LEIA-ME.md). A receita mais curta para copiar é `exemplos/primeiro-item.js`.

## 5. Quando algo dá errado

| O que aparece | O que fazer |
|---|---|
| "Não achei Chrome, Edge, Brave nem Chromium" | instale um, ou `CHROME=caminho` |
| "Não achei o ffmpeg" | instale e abra um terminal novo, ou `FFMPEG=caminho` |
| "pede Node 22.15 ou mais novo" | instale o Node LTS |
| "o navegador não abriu a página em 40 segundos" | tente outro navegador. No Linux, o Chromium do snap costuma falhar: use o Chrome |
| "passou de 10 minutos" | peça para aumentar o `passo` da escultura |
| "SEM GRADE: acerte os pares primeiro" | um ponto foi marcado em cima do brilho. Peça para remarcar |
| "SEM PONTO, ninguém mediu" | falta marcar aquela parte |
| a cor parece certa no estúdio e errada no jogo | diga qual é a luz do jogo e mande uma foto de lá |
| o modelo parou de melhorar | pare, mostre o que incomoda e peça só aquilo |
| a habilidade não aparece | `/reload-plugins`, ou feche e abra o Claude Code |

**Como ponho `CHROME=caminho`?** Antes de abrir o Claude Code, no terminal:
- Windows (PowerShell): `$env:CHROME = "C:\pasta\chrome.exe"`
- Mac e Linux: `export CHROME=/pasta/chrome`

**Como tiro o plugin?** `/plugin uninstall escultor-3d@escultor-3d`. A pasta `escultor/` do seu projeto fica.
