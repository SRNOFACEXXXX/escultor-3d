# Escultor 3D

> **Neste fork:** o guia [Como gastar menos tokens com o escultor-3d](docs/COMPARATIVO-ECONOMIA.md) compara o método original com o nosso, com números medidos e passos para repetir em outro modelo.

Um conjunto de agentes para o Claude Code que transforma o seu desenho num modelo 3D pronto para o jogo, num arquivo `.glb`.

Você entrega o concept de um item, de um monstro ou de um personagem. Um agente esculpe em código, outro pinta, e três juízes medem o modelo contra o desenho e dão nota. Só passa com 9.

![Um frasco e um cogumelo com esqueleto, feitos com o kit](imagens/exemplos.png)

Os dois modelos da imagem são exemplos que vêm no pacote.

## O que faz e o que não faz

Faz:
- item, arma, armadura e peça de cenário, com cor, relevo, brilho e metal;
- criatura e gente, com esqueleto e pesos;
- a medição do modelo contra o desenho, com números.

Não faz:
- animação. O esqueleto sai pronto para animar em outro programa, mas os pesos podem pedir ajuste;
- cópia instantânea. Um item leva minutos. Criatura e rosto levam várias voltas e horas;
- edição de modelo feito em outro lugar. Ele julga, mas não conserta.

Tudo roda no seu computador. O desenho só vai para o Claude, como em qualquer conversa.

O que já foi provado e o que não:

| Parte | Situação |
|---|---|
| Itens, elmos e armas | bem provado |
| Roupa, mãos, rosto e cabelo curto | provado em personagens vestidos, com nota 8 |
| Criatura grande | provado, com várias voltas |
| Corpo nu e rosto em close | funciona, mas é o que mais dá trabalho |
| Pelo de bicho | provisório |
| Mac e Linux | deve funcionar; só foi testado no Windows |

## O que você precisa

1. **Claude Code**, com um plano pago ou uma chave de API.
2. **Node.js 22.15 ou mais novo.** Baixe a versão LTS em https://nodejs.org. Com o Node 18 funcionam itens, fotos e medições; criatura com esqueleto não.
3. **Um navegador:** Chrome, Edge, Brave ou Chromium.
4. **ffmpeg.**
   - Windows: `winget install Gyan.FFmpeg`
   - Mac: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`

Depois de instalar, feche e abra o terminal.

## Instalar

1. Abra o terminal na pasta do seu jogo e escreva `claude`.
2. Dentro do Claude Code, escreva:
   ```
   /plugin marketplace add FelisbertoJPG/escultor-3d
   ```
3. Depois:
   ```
   /plugin install escultor-3d@escultor-3d
   ```
4. Por fim:
   ```
   /reload-plugins
   ```
5. Escreva `/esculpir`. Se `/escultor-3d:esculpir` aparecer na lista, está instalado.

Prefere pelo terminal, sem abrir o Claude Code? São os mesmos dois passos:
```
claude plugin marketplace add FelisbertoJPG/escultor-3d
claude plugin install escultor-3d@escultor-3d
```

## Primeiro teste, em 5 minutos

Ainda não usa desenho seu, e gasta pouco.

1. No Claude Code, escreva:
   ```
   /escultor-3d:esculpir teste
   ```
2. Ele vai pedir licença para rodar `node`. Aceite.
3. Olhe a pasta `teste`, que apareceu no seu projeto:
   - `frasco.glb` e `frasco.png`: um frasco pronto e as fotos dele;
   - `cogumelo.glb` e `folha.png`: uma criatura com esqueleto;
   - `grade/frente.png` e `grade/medidas.txt`: a medição. Plantamos um erro de 14% no chapéu do cogumelo, e a lista tem de acusar.

Se faltar um programa, ele diz qual e como instalar.

Para ver um `.glb`, arraste para https://gltf-viewer.donmccurdy.com ou abra no Blender.

## Com o seu desenho

1. **Prepare a imagem.** O melhor é uma folha com frente, lado e três quartos do mesmo personagem, de corpo inteiro, em fundo liso e com luz suave. Quanto maior, melhor: pelo menos 1.500 pontos de altura por figura. Veja os detalhes no [GUIA](GUIA.md#1-o-desenho).
2. **Ponha a imagem na pasta do projeto,** por exemplo em `conceitos/goblin.png`.
3. **Peça:**
   ```
   /escultor-3d:esculpir conceitos/goblin.png leve, goblin de 1,2 m para Unity
   ```
4. **Responda às perguntas.** São no máximo quatro: motor, altura, limite de triângulos e esqueleto.
5. **Veja o barro.** Antes de pintar, ele mostra a forma sem cor, ao lado do desenho. É a melhor hora para pedir mudança.
6. **Receba a entrega:** o `.glb` e as fotos ao lado do desenho, em `escultor/goblin/entrega/`.

Comece por um item simples. Você aprende o ritmo gastando pouco.

### Leve ou completo

| | Leve | Completo |
|---|---|---|
| Juízes por volta | 1 | 3 |
| Voltas | até 3 por etapa | até passar com 9 |
| Bom para | item, teste, bicho simples | personagem principal, chefe, rosto |
| Gasto | moderado | **muito maior: pode esgotar o limite do plano** |

### Julgar um modelo que já existe

```
/escultor-3d:julgar modelos/espada.glb conceitos/espada.png
```

Ele devolve notas, defeitos com medida e o que está bom. Serve para modelo de qualquer origem.

## Levar para o jogo

| Programa | Textura | Como |
|---|---|---|
| Three.js | WebP | `GLTFLoader` |
| Blender | WebP ou PNG | Arquivo, Importar, glTF 2.0 |
| Godot 4 | PNG, se a WebP não aparecer | copie para a pasta do projeto |
| Unity | **PNG** | pacote glTFast (`com.unity.cloud.gltfast`) |
| Unreal | **PNG** | arraste para o Content Browser |

O Unity não lê textura WebP dentro do `.glb`: o modelo chega branco ou não abre. Peça "textura PNG" ou diga o motor no pedido. Three.js e Blender 5.2 foram testados aqui; os outros três, não. Passo a passo no [GUIA](GUIA.md#3-levar-para-o-motor).

## Ensinar o seu gosto

Na primeira peça ele cria a pasta `escultor/` no seu projeto. Dois arquivos são seus:
- `escultor/APRENDIDO.md`: o que não repetir. "Não gosto de armadura brilhante."
- `escultor/ACERTOS.md`: o que deu certo e deve voltar.

O que você aprovar ou recusar na conversa vai para lá. Você também pode escrever à mão. Os agentes leem antes de cada peça, e a sua regra vale mais que a do kit. Atualizar o plugin não mexe nessa pasta.

## Atualizar

Dentro do Claude Code:
1. `/plugin`, aba Marketplaces, escolha `escultor-3d` e "Update marketplace".
2. `/reload-plugins`.

No terminal: `claude plugin marketplace update escultor-3d` e depois `claude plugin update escultor-3d@escultor-3d`.

## Este projeto está em andamento

O escultor aprende com os juízes a cada peça. O que uma peça prova vira lição geral e entra na versão seguinte:
- em `kit/APRENDIDO.md`, o que não errar;
- em `kit/ACERTOS.md`, o que repetir;
- em `kit/tecnicas/`, o código pronto.

O que mudou em cada versão está no [CHANGELOG](CHANGELOG.md).

## Outras IAs

O [AGENTS.md](AGENTS.md) traz o mesmo processo para agentes que leem arquivos e rodam comandos, como Codex, Gemini CLI e Cursor. Ainda não foi testado neles, só no Claude Code.

## Perguntas comuns

**Ele pede licença a toda hora.** Quando perguntar, escolha a opção de não perguntar de novo naquele projeto.

**O navegador não abriu.** Diga onde ele está: `CHROME=caminho` antes de abrir o Claude Code. Para o ffmpeg, `FFMPEG=caminho`.

**Tenho só uma vista do desenho.** Funciona, mas o lado e as costas serão invenção. Ele avisa o que supôs.

**Está gastando muito.** Use o modo leve, uma peça por vez, e pare no barro se a forma não agradar.

**Posso vender um jogo com os modelos?** Sim. A licença daqui é MIT e não pede nada sobre os modelos que você gera. Os direitos do desenho continuam com quem o fez.

Mais respostas no [GUIA](GUIA.md#5-quando-algo-dá-errado).

## Licença

MIT, de FelisbertoJPG. Veja [LICENSE](LICENSE). O three.js, em `kit/vendor/`, é dos autores dele, também com licença MIT.
