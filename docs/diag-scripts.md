<!-- claude---(codigo-morto) -->
# Scripts de diagnóstico do `package.json`

Todos são medidas leves ou pesadas de trilhas já fechadas; **nenhum muda o sim nem `data/`**. As pesadas rodam só pela fila:
`npm run medir -- <script> [args]` (o `medir` chama o script do npm pelo nome: remover do `package.json` tira o script da fila).
Os arquivos soltos de `src/tools/diag/` que **não** têm script no `package.json` (uns 160) rodam com `node src/tools/diag/<arquivo>.ts`
e estão descritos em `src/tools/diag/LEIA-ME.md`. O mapa das ferramentas está em `src/tools/LEIA-ME.md`.

| Script | Arquivo | O que mede | Resultado |
|---|---|---|---|
| `diag:coice` | `src/tools/coice/coice.ts` | de onde vem a velocidade normal do coice bey × bey no manifold | `src/tools/LEIA-ME.md` |
| `vfx:impactos` | `diag/impactos-vfx.ts` | percentis (40 duelos) que fixam `data/vfx/impactos.ts`, física pura | |
| `vfx:impactos-arcade` | `diag/impactos-arcade.ts` | o mesmo, na batalha com a camada arcade | |
| `arcade:duracao` | `diag/arcade-regras/duracao.ts` | duração, fins e perda de giro por par de tipos | `nuvem/arcade-batalha-resultado.md` |
| `arcade:elenco` | `diag/arcade-regras/elenco.ts` | atributos do Arcade de todo o elenco (leve) | |
| `arcade:ancoras` | `diag/arcade-regras/ancoras.ts` | recalcula as âncoras de `data/arcade.ts` (só ao renormalizar) | |
| `diag:arcade-batalha` | `diag/arcade-batalha/medir.ts` | duelos da batalha Arcade em filhos, JSON bruto | `nuvem/arcade-batalha-resultado.md` |
| `diag:atributos-v3` | `diag/atributos-v3/medir.ts` | atributos v3 (até 30 min de CPU somados) | |
| `balanceamento-v3` | `diag/balanceamento-v3/medir.ts` | uma configuração por execução, grava `docs/medidas/balanceamento-v3/` | `nuvem/balanceamento-v3-resultado.md` |
| `diag:confrontos` | `diag/confrontos/confrontos.ts` | tabela de confrontos de todo o elenco (Arcade e Realista) | `docs/medidas/confrontos-*` |
| `diag:triangulo` | `diag/triangulo/medir.ts` | triângulo dos tipos (ataque > stamina > defesa) | `nuvem/triangulo-tipos-2-resultado.md` |
| `diag:teto-primeiro` | `diag/teto-primeiro/medir.ts` | toggle `arcade.choque.soPrimeiro` antes × depois | |
| `diag:ima-centro` | `diag/ima-centro/medir.ts` | toggle do ímã do centro antes × depois | |
| `diag:batalha-ativa` | `diag/batalha-ativa-medida.ts` | CPU difícil com o triângulo ligado | `nuvem/batalha-ativa-resultado.md` |
| `diag:giro-canais` | `diag/giro-canais/medir.ts` | perda de giro de um bey sozinho, por canal (a soma fecha) | `nuvem/giro-ldrago-resultado.md` |
| `diag:giro-parede` | `diag/giro-parede/medir.ts` | perda de giro por batida de parede e por choque | `nuvem/perda-de-giro-resultado.md` |
| `diag:giro-ldrago` | `diag/giro-ldrago/medir.ts` | L-Drago: giro em 8 s e a semente do dono, com consertos candidatos | `nuvem/giro-ldrago-resultado.md` |
| `diag:fins` / `diag:fins:relatorio` | `diag/fins/fins.ts`, `juntar.ts` | por que cada partida acaba (em fatias de 600 s) e o relatório que junta as fatias | |
| `diag:tigela-lisa` | `diag/tigela-lisa/medir.ts` | BB-10 de tigela lisa, física pura e Arcade | `nuvem/tigela-lisa-resultado.md` |

## Revisão de `package.json` (trilha `codigo-morto`)

- Nenhum script `diag:*` apontava para arquivo inexistente (conferido: todo caminho do `package.json` existe).
- Nenhum é cópia exata de outro. **Não removidos**, mas candidatos a aposentar se o dono quiser (trilhas fechadas, com
  resultado em `docs/agentes/nuvem/`): `diag:giro-ldrago` (caso particular do `diag:giro-canais`), `diag:tigela-lisa`,
  `balanceamento-v3` e `diag:atributos-v3` (medidas de uma rodada de balanceamento), `diag:teto-primeiro` e `diag:ima-centro`
  (antes × depois de toggles já decididos). O arquivo continua rodando por `node <arquivo>`.
