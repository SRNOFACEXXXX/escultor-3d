# Como gastar menos tokens com o escultor-3d

## Resumo

1. A ferramenta é a mesma, de **FelisbertoJPG** (licença MIT). O que mudou foi a forma de trabalhar.
2. O original usa vários agentes e vários juízes por volta, para chegar à nota 9. O nosso usa um escultor só e chama um juiz só quando o modelo está pronto.
3. Olhamos poucas imagens, cada uma com muita informação, e corrigimos vários defeitos de uma vez.
4. Medido em 23 minutos: 19 chamadas ao modelo e 63.620 tokens escritos, para uma criatura de uns 95 mil triângulos e 71 ossos. **Ela ainda não estava pronta.** Depois da medida, o juiz olhou três vezes e ainda não aprovou. Até ali: 59 minutos, 46 chamadas e 107.089 tokens escritos, contando também a página deste fork.
5. Não sabemos quanto o método original gastaria nessa peça. Por isso **não damos percentual de economia**.

*Token* é o pedacinho de texto ou de imagem que a IA lê ou escreve. É ele que consome o limite do plano.

## Os dois caminhos

```mermaid
flowchart LR
  subgraph O["Original, modo completo: a cada volta do molde"]
    A[Escultor] --> B[Juiz de forma]
    A --> C[Juiz de fidelidade]
    A --> D[Olho do dono]
    B --> E[Recado]
    C --> E
    D --> E
    E --> A
  end
  subgraph N["Nosso"]
    F[Um escultor] --> G[Uma folha: desenho e modelo]
    G --> F
    G --> H[Um juiz, com o modelo pronto]
  end
```

## Original x nosso

A coluna do original é **contagem das regras escritas nele**, não medida de uso. A nossa é o que aconteceu nesta peça.

| | Original (regras) | Nosso (nesta peça) |
|---|---|---|
| Quem trabalha | escultor, texturizador, cartógrafo e até 3 juízes, em conversas separadas | um só, que faz forma e pintura |
| Agentes por volta | completo: 4 a 5; leve: quem faz e 1 juiz | nenhum agente extra |
| Voltas | completo: até a nota 9 (um rosto, de 5 a 10); leve: até 3 por etapa | 4 com foto até a medida, e uma quinta em andamento |
| Juiz | a cada volta | um por vez, depois do modelo pronto; já olhou três vezes |
| Textos lidos | o escultor lê 4 textos do kit (uns 17,5 KB), mais os cadernos do projeto; cada juiz lê o `JURI.md` (5,5 KB) | os textos do kit, uma vez, na mesma conversa |
| Fotos | 1 a 3 por mudança; os juízes também abrem e ampliam as deles | 7 imagens do modelo em 4 voltas, mais 3 do desenho |
| Consertos | uma mudança por vez; no máximo 3 por recado, a partir da nota 7 | vários defeitos num script só |
| Medição | grade obrigatória em todas as vistas | medidas tiradas do desenho e comparação no olho; **a grade não foi rodada** |
| Textura | pintada em código, com régua de cor | pintada em código e, depois, fotos de materiais reais por cima |

Pelas regras do modo completo, um rosto de 5 a 10 voltas, com 4 a 5 agentes em cada, dá de 20 a 50 chamadas de agente. É conta nossa sobre os números dele. O próprio README avisa que esse modo gasta muito mais e oferece o leve.

**Boa parte da economia já estava no projeto dele:** o modo leve, refazer só a parte mexida (`--refaz`), a folha com o desenho ao lado (`--desenho`) e a regra de aprovar a forma antes do detalhe. Nós levamos essas ideias mais longe.

## O que medimos

Uma sessão do Claude Code, do envio do desenho até antes de começarmos este guia: 23 minutos.

| O que | Quantidade | O que é |
|---|---:|---|
| Chamadas ao modelo | 19 | cada vez que a IA respondeu ou pediu comandos |
| Comandos | 41 | programas rodados, arquivos e fotos abertos |
| Fotos abertas | 14 | 3 do desenho, 7 do modelo e 4 do navegador, na busca de texturas |
| Saída | 63.620 | o que a IA escreveu: a receita, os consertos e o raciocínio |
| Entrada nova | 44 | o que ela leu sem passar pelo cache |
| Gravação de cache | 233.353 | o que entrou na conversa e ficou guardado para as próximas chamadas |
| Leitura de cache | 4.786.104 | a conversa guardada, relida a cada chamada; custa bem menos por token que a entrada nova |

Para ler esses números direito:

- **A leitura de cache está inflada.** A conversa já vinha de outro trabalho e carregava 246.755 tokens na primeira chamada. Eles foram relidos em 13 chamadas, até a conversa ser resumida: uns 3,2 milhões dos 4,8 milhões. Numa conversa nova, essa parte não existiria.
- **A preparação ficou fora.** Achar, instalar, ler e testar a ferramenta levou os 10 minutos anteriores: 17 chamadas e 16.505 tokens de saída. A instalação se faz uma vez; a leitura do kit se repete a cada conversa nova.
- **O modelo não estava pronto.** O programa da textura real já estava escrito, mas ainda não tinha terminado de rodar. Faltavam conferir a última volta, o juiz e os consertos que ele pedir. O total vai subir.
- **O resumo automático da conversa** pode não aparecer no registro, e portanto na soma.

**Não temos os tokens que o autor gastou nos modelos dele.** Para um percentual honesto, seria preciso fazer a mesma peça pelos dois métodos, até a mesma nota, e medir as duas.

## Por que cada mudança economiza

- **Um escultor só.** Cada agente novo começa do zero e relê textos e desenho. Um só lê uma vez.
- **A receita inteira num arquivo.** Para consertar, troca-se um trecho. Não se escreve tudo de novo.
- **Comando de uma linha, resposta curta.** Tudo o que um comando mostra entra na conversa e é relido depois. O registro completo vai para um arquivo; na tela ficam só o tamanho, os triângulos e os erros.
- **Uma folha por volta.** Desenho e modelo lado a lado, na mesma escala, em três vistas: uma imagem em vez de seis.
- **Quatro recortes numa imagem.** Cabeça, garra, cauda e costas de perto, abertos de uma vez.
- **Vários consertos por volta.** Cada volta relê a conversa inteira. Menos voltas, menos releitura.
- **Juiz só com o modelo pronto.** Ele não gasta com defeito que quem esculpe já está vendo.
- **Textura real num passo separado.** Um programa em Python põe fotos de carne e metal (fotogrametria gratuita do Fab) sobre o modelo pronto. A receita manda na cor geral; a foto dá o grão, o relevo e o brilho. Não é preciso esculpir de novo nem descrever cada poro em código.

O **rascunho grosso** economiza outra coisa: tempo de computador. O primeiro saiu em 27 segundos e a versão fina, em 242. Tokens ele só poupa se evitar uma volta.

## O que o nosso jeito perde

- **Falta opinião de fora.** Quem faz se acostuma com o próprio erro. Três juízes separados acham mais, e acham mais cedo.
- **Ainda sem aprovação.** Na terceira olhada, o juiz deu notas de 6 a 8 (média 7,1), e só passa com 9. Cada olhada gastou uns 100 mil tokens na conversa do próprio juiz, fora da soma acima. Não podemos dizer que a qualidade é igual à do método original.
- **Menos precisão.** Sem a grade, um erro de proporção pode passar. Isso foi falha nossa: ela roda no computador e a lista dela é curta.
- **Mais risco por volta.** Com muitos consertos juntos, um pode estragar o outro, e é mais difícil saber qual. O autor avisa disso no `JURI.md`.
- **A forma não foi travada antes da cor.** Se o juiz reprovar a forma no fim, parte da pintura se refaz.
- **Menos memória.** Não preenchemos o caderno de lições nem o placar a cada volta, como ele manda.

**Quando usar cada um:** o nosso, para criatura de cenário, protótipo e item. O completo dele, para personagem principal e rosto de perto.

## Como aplicar no próximo modelo

Troque `goblin` pelo nome da peça. Os comandos são do kit original e valem para criatura com esqueleto; rode no Git Bash, no Mac ou no Linux, na pasta do seu projeto.

**1. Comece uma conversa nova.** Sem bagagem, cada chamada relê menos.

**2. Prepare a pasta.**
```bash
KIT="/caminho/completo/do/escultor-3d/plugins/escultor-3d/kit"
node "$KIT/comecar.mjs" . goblin
```
Separe as vistas em `escultor/goblin/desenho/` como `frente.png`, `lado.png` e `costas.png`.

**3. Cole este pedido no Claude Code.**
```text
Modele a peça goblin com o kit escultor-3d, a partir de escultor/goblin/desenho/.
Regras de economia:
- Trabalhe sozinho, sem subagentes, até a forma e a cor estarem boas.
- Leia LEIA-ME, APRENDIDO, ACERTOS e JURI do kit uma vez só.
- Antes de esculpir, meça o desenho e liste o que faz a peça ser ela.
- Escreva a receita inteira em escultor/goblin/receita.js. Depois, só troque trechos.
- Por volta, abra uma folha desenho|modelo e, se precisar, uma imagem com 4 recortes.
- Junte os defeitos que viu e corrija todos num script só.
- Mande a saída dos comandos para arquivo e mostre só o fim.
- Rode a grade e me mostre o barro antes de pintar.
- No fim, chame um juiz só: o olho do dono.
```

**4. Gere o rascunho em barro.** Na receita, multiplique cada `passo` por `GROSSO`:
```js
const GROSSO = Number(process.env.GROSSO ?? 1);   // passo: 0.01 * GROSSO
```
```bash
cd escultor/goblin && mkdir -p fotos
GROSSO=2 node "$KIT/exportar-criatura.mjs" receita.js --saida modelo/goblin.glb \
  --guarda guarda --lado 1024 --textura png > fotos/gera.txt 2>&1; tail -4 fotos/gera.txt
```
Os próximos comandos continuam nessa pasta.

**5. Tire a folha única** e abra só `fotos/folha.png`. Quando houver cor, tire o `--barro`.
```bash
node "$KIT/fotografar.mjs" modelo/goblin.glb --barro --saida fotos --vistas frente,lado,costas \
  --desenho "frente=desenho/frente.png,lado=desenho/lado.png,costas=desenho/costas.png" | tail -1
```

**6. Junte quatro recortes numa imagem.** `--vistas` é o ângulo, `--centro` é o ponto e `--altura` é o tamanho do quadro, em metros.
```bash
foto() { node "$KIT/fotografar.mjs" modelo/goblin.glb --saida fotos/perto --tam 900x900 \
  --nome $1 --vistas 35 --centro $2 --altura $3 | grep -i erro; }
foto a 0,1.1,0.1 0.3; foto b 0.3,0.7,0 0.3; foto c 0,0.7,0 0.5; foto d 0,0.1,0 0.3
cd fotos/perto
ffmpeg -v error -y -i a-35.png -i b-35.png -i c-35.png -i d-35.png \
  -filter_complex "[0][1]hstack[x];[2][3]hstack[y];[x][y]vstack" ../perto.png; cd ../..
```

**7. Meça a forma antes da cor.** Marque os pontos em `marcos.json` (o formato está no alto de `grade.mjs`) e leia só o começo da lista:
```bash
node "$KIT/grade.mjs" marcos.json grade > /dev/null; head -15 grade/medidas.txt
```

**8. Conserte e refaça só o que mudou.** Repita o comando do passo 4 com `--refaz corpo,dentes`, usando os nomes das partes da sua receita.

**9. Feche.** Gere do zero, sem `GROSSO` e sem `--refaz`, com `--lado 2048` ou `4096`. Se quiser, ponha a textura real agora. Depois peça o juiz:
```text
/escultor-3d:julgar escultor/goblin/modelo/goblin.glb escultor/goblin/desenho/frente.png leve
```
Esse passo pede o plugin instalado. Se a forma reprovar, volte ao passo 8. Se for peça importante, use os três juízes: `completo`.

**10. Meça o seu gasto** com o [medir-tokens.py](medir-tokens.py), que só soma números e não mostra a conversa:
```bash
python medir-tokens.py SESSAO.jsonl 2026-01-31T14:00 2026-01-31T15:30
```
Os horários são opcionais. Agentes têm registro próprio: meça cada um e some. Anote também a nota do juiz, porque gasto menor com nota pior não é economia.

## Créditos

A ferramenta, o kit, os juízes e as técnicas são de [FelisbertoJPG](https://github.com/FelisbertoJPG/escultor-3d). Este guia só descreve outra forma de usá-los.
