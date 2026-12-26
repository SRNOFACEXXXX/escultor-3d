"""Mede os tokens de uma sessão do Claude Code. Só soma números: não mostra nada da conversa.

  python medir-tokens.py SESSAO.jsonl [INICIO] [FIM]

INICIO e FIM são opcionais, no formato 2026-01-31T14:00 (hora deste computador) ou 2026-01-31T17:00Z (UTC).
Os registros ficam em .claude/projects/, na sua pasta de usuário, um .jsonl por sessão.
Agentes lançados pela sessão têm arquivo próprio (pasta "subagents"): meça cada um e some.
"""
import json
import sys
from datetime import datetime

CAMPOS = [("output_tokens", "saida"), ("input_tokens", "entrada nova"),
          ("cache_creation_input_tokens", "gravacao de cache"), ("cache_read_input_tokens", "leitura de cache")]


def hora(t):
    return datetime.fromisoformat(t.replace("Z", "+00:00")).astimezone()


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ini = hora(sys.argv[2]) if len(sys.argv) > 2 else None
    fim = hora(sys.argv[3]) if len(sys.argv) > 3 else None
    chamadas, comandos, fotos, tempos = {}, set(), set(), []
    with open(sys.argv[1], encoding="utf-8") as f:
        for linha in f:                       # linha a linha: o arquivo pode ser enorme
            try:
                d = json.loads(linha)
            except ValueError:
                continue                      # última linha ainda sendo escrita
            if d.get("type") not in ("assistant", "user") or not d.get("timestamp"):
                continue
            t = hora(d["timestamp"])
            if (ini and t < ini) or (fim and t > fim):
                continue
            m = d.get("message") or {}
            blocos = m.get("content") if isinstance(m.get("content"), list) else []
            if d["type"] == "user":           # imagens que voltaram de um comando
                for b in blocos:
                    if b.get("type") == "tool_result" and isinstance(b.get("content"), list):
                        if any(isinstance(x, dict) and x.get("type") == "image" for x in b["content"]):
                            fotos.add(b.get("tool_use_id"))
                continue
            if m.get("model") == "<synthetic>" or not m.get("usage"):
                continue
            tempos.append(t)
            # a mesma resposta ocupa várias linhas: guarda uma vez por id, com o maior valor
            c = chamadas.setdefault(m.get("id"), {k: 0 for k, _ in CAMPOS})
            for k, _ in CAMPOS:
                c[k] = max(c[k], m["usage"].get(k) or 0)
            comandos.update(b.get("id") for b in blocos if b.get("type") == "tool_use")
    if not chamadas:
        sys.exit("Nenhuma chamada nesse intervalo.")
    print(f"de {min(tempos):%Y-%m-%d %H:%M} a {max(tempos):%H:%M} ({(max(tempos) - min(tempos)).total_seconds() / 60:.0f} min)")
    print(f"chamadas ao modelo: {len(chamadas)} | comandos: {len(comandos)} | fotos abertas: {len(fotos)}")
    for k, nome in CAMPOS:
        print(f"{nome:>18}: {sum(c[k] for c in chamadas.values()):>12,}".replace(",", "."))


if __name__ == "__main__":
    main()
