<!-- claude---(leia-mes) -->
# core

Matemática que o sim, o content e o pipeline dividem: vetor (`vec3.ts`), quatérnio (`quat.ts`), PRNG com semente (`prng.ts`),
hash de estado (`hash.ts`), o assento das peças e a pilha do bey (abaixo) e a trigonometria própria (`trig/`, abaixo).
<!-- claude---(crista-normal) --> `ressalto.ts`: o relevo da Tornado Ridge (smoothstep, só + − × ÷) e a derivada radial; o content
o soma na grade e o chão (`src/sim/chao-grade.ts`) o soma analítico na consulta.

## Fronteira

Importa **nada** fora de `src/core/` (nem `node:`, nem pacote). Todo bloco pode importar o core; o core não importa ninguém.
Regra do bloco: só funções puras; nada de estado global, de `Math.random` ou de relógio.

## Os botões

Não há dado aqui: o core não lê `data/` e não tem parâmetro de jogo. As constantes são de método. Mexer nelas muda a pilha
de todo bey, então pede `npm run pipeline:geometria` (os perfis gravados usam a célula) e `npm run replays:regerar`:

| Constante | Arquivo | Valor | O que decide |
|---|---|---|---|
| `PASSO_PERFIL_MM` | `assento.ts` | 0,25 mm | célula do mapa de topo e fundo de cada peça |
| `EROSAO_CELULAS` | `assento.ts` | 1 | quanto os mapas encolhem antes de checar o assento (parafuso e interferência) |
| `RAIO_DA_BORDA_MM` | `pilha-do-bey.ts` | 16 mm | a partir de que raio se mede o fundo da borda da roda |
| `PECAS_DA_PILHA` | `pilha-do-bey.ts` | ponta, track, roda, clear wheel, face | a ordem do empilhamento |

## Assento e pilha

<!-- claude---(pilha-assento) -->
O assento das peças por célula (`assento.ts`: perfil, erosão, folga mínima) e a pilha do bey (`pilha-do-bey.ts`) moram aqui
porque o content e o pipeline precisam da mesma conta e o core é o único bloco que os dois podem importar. O motivo de cada regra
da pilha, com os números medidos, está em `pipeline/LEIA-ME.md`.

## Como estender

Função nova num arquivo pequeno (≤ 200 linhas), com teste em `tests/core/`. Se for entrar no caminho quente do `sim`, só `+ − × ÷`
e `Math.sqrt` (regra 7 de `docs/agentes/LEIA-ME.md`); para seno, cosseno, arco ou hipotenusa use o `trig/` abaixo.

## Exceção de determinismo

O core ainda tem duas chamadas `Math` transcendentais, e **elas estão no laço mais quente do sim**
(levantado no commit `eef32a5`; o comando de refazer e as demais exceções estão em `src/sim/LEIA-ME.md`):

| Arquivo:linha | Chamada | Quem chama |
|---|---|---|
| `quat.ts:39` | `Math.sin(angulo / 2)` | `fromAxisAngle`: `fluxo-livre.ts:20,21` (2× por corpo por tick), `mundo.ts:101` (lançar com fase) e `fromTo` com vetores opostos (`quat.ts:49`) |
| `quat.ts:40` | `Math.cos(angulo / 2)` | idem |

Ou seja, "determinístico" vale para `vec3`, `prng`, `hash`, `assento` e `pilha-do-bey`. O `quat.ts` fica de fora até a Tarefa 10b
trocar essas duas linhas por `senCos` do `trig/`. Nenhum arquivo de `src/` (fora de `tools/diag`) importa o `trig/` ainda.

<!-- claude---(trig) -->
## trig/
Trigonometria própria, igual bit a bit no Node e no navegador (o `Math.sin/cos/atan2/...` difere em até 1 ulp entre
versões do V8): `sen`, `cos`, `senCos` (uma redução só, mesmo bit que as duas separadas), `tan`, `atan`, `atan2`,
`asen`, `acos`, `hypot` (2 argumentos) e `hypot3`, em `src/core/trig/index.ts`.
- **Fonte:** porte do FreeBSD msun (família fdlibm): `e_rem_pio2.c` (Cody–Waite, π/2 em 3 partes), `k_sin.c`,
  `k_cos.c`, `k_tan.c`, `s_sin.c`, `s_cos.c`, `s_tan.c`, `s_atan.c`, `e_atan2.c`, `e_asin.c`, `e_acos.c`, `e_hypot.c`
  (https://github.com/freebsd/freebsd-src/tree/main/lib/msun/src). Cada arquivo guarda o aviso da Sun ("Permission to
  use, copy, modify, and distribute this software is freely granted, provided that this notice is preserved").
- **Operações:** só `+ − × ÷`, comparações, literais e `Math.sqrt/abs/floor/round/trunc`; nada de `**`, operador de
  bits, `%`, typed array ou `Math.PI` (`tests/core/trig-arquitetura.test.ts`). Os cortes de bits do original
  (`SET_LOW_WORD`) viraram o split de Veltkamp (`parte-alta.ts`).
- **Aceite:** ≤ 2 ulp contra o `Math` em 1e5 amostras por função e faixa (`tests/core/trig-*.test.ts`); erro verdadeiro
  contra referência exata em BigInt: sen/cos ≤ 0,75 ulp, atan2 1,28 ulp (o mesmo do fdlibm), hypot 0,5 ulp
  (`src/tools/diag/trig-comparar.ts`).
- **Limite:** a redução de faixa vale para |x| < 1647099 (~2²⁰·π/2); acima disso, finito, sen/cos/tan lançam
  `RangeError` (não há Payne–Hanek; o maior |arg| medido no sim é ~6,3). NaN e ±Inf dão NaN.
- **Como usar:** `import { senCos, atan2, hypot } from '../core/trig/index.ts'`. A troca nas chamadas do sim é a Tarefa 10b
  (a lista do que falta trocar está em `src/sim/LEIA-ME.md`, `src/content/LEIA-ME.md` e acima).
