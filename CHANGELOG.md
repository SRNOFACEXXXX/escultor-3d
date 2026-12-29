# Mudanças

## 0.1.0 (26/12/2026)
Primeira versão pública.
- Seis agentes: escultor, texturizador, cartógrafo e três juízes (forma, fidelidade, olho do dono).
- Duas habilidades: `esculpir` e `julgar`.
- O kit: exportador de itens e de criaturas com esqueleto, fotos em escala, grade de forma, régua de cor, 17 técnicas prontas e três exemplos.
- Textura WebP ou PNG (`--textura png`).

### Ainda não provado
- Uso em Unity, Godot e Unreal: o arquivo segue o padrão glTF, mas não foi aberto neles.
- Mac e Linux: os caminhos estão previstos, mas só o Windows foi testado.
- O processo inteiro, com os seis agentes, instalado como plugin.
- Outras IAs, pelo `AGENTS.md`.

### Próximos passos
- Um teste padrão, para comparar o resultado de IAs diferentes com o mesmo desenho.
- Técnica própria para a tinta de rosto a partir do mapa.

## Estúdio sem navegador
- `kit/estudio-cpu.mjs`: o fotografar.mjs tira as mesmas fotos no processador quando não acha navegador, ou com `--cpu`. Mesma câmera, escala, luzes e fotos.json; sem sombras projetadas e sem mapa de relevo. Serve para nuvem e servidor sem placa de vídeo.
- `programas.mjs` não para mais por falta de navegador quando há ffmpeg: só o exportar.mjs (itens) precisa dele.
