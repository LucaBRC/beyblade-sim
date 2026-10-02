<!-- claude---(arquitetura) -->
# Simulador de Beyblade (saga Metal)

Projeto pessoal: física própria em TypeScript, visão em Three.js. Spec em `docs/superpowers/specs/`.

## Blocos

Seta = "importa". Nenhuma seta volta: o sim não sabe que o content existe, e ninguém importa `tools`.

```
tools ──► content ──► sim ──► core
            ▲
data ───────┘ (só autoria)          pipeline ──► formatos-gerados   (grava data/*.gerado.ts)
```

| Bloco | Pasta | Faz | Pode importar |
|---|---|---|---|
| core | `src/core/` | vetor, quatérnio, PRNG, hash | nada |
| sim | `src/sim/` | física a 2 kHz; só conhece o `BeySpec` | core |
| content | `src/content/` | valida `data/` e compila para `BeySpec`, materiais e arena | core, os contratos do sim (`bey-spec.ts`, `materiais.ts`, `arena.ts`), zod |
| data | `data/` | peças, beys, estádios, física, com fonte | `content/autoria.ts`, `content/formatos-gerados.ts` |
| pipeline | `pipeline/` | malhas do acervo → `data/*.gerado.ts` | core, `content/formatos-gerados.ts`, node |
| tools | `src/tools/` | bancada, replays, visão, página de determinismo | tudo em `src/` (visão e determinismo rodam no navegador: sem node; a página de determinismo lê `tests/replays/*.json` por `import.meta.glob`) |
| game | `src/game/` | pontua os fatos do sim (placar) | core, `sim/comandos.ts`, `sim/bey-spec.ts` |

Os **contratos** entre blocos são arquivos pequenos: `src/sim/bey-spec.ts` (o que o sim aceita, com o contorno da roda),
`src/content/formatos-gerados.ts` (o que o pipeline grava), `src/sim/comandos.ts` (o que entra e sai do mundo),
`src/sim/materiais.ts` (atrito e restituição por par de materiais) e `src/sim/arena.ts` (fora do estádio e saídas).
Mudar um contrato é mudar a arquitetura: faça num commit próprio e rode `npm test`.

## Rede de segurança (`npm test`)

| Guarda | Pega |
|---|---|
| `tsc` estrito | tipo errado, import sem `.ts`, forma de ponta sem modelo |
| `tests/arquitetura/fronteiras` | import que cruza bloco errado, pacote proibido, arquivo com mais de 200 linhas, pasta fora de bloco |
| portões analíticos (`tests/sim/fluxo-livre`, `contato`, `giroscopio`) | física que deixou de bater com a fórmula fechada |
| esquemas zod (`tests/content`) | dado sem fonte, unidade errada, peça que não existe (`arquivo → campo`) |
| replays (`tests/replays`) | qualquer mudança no resultado dos 4 beys sozinhos, do duelo Pegasus × L-Drago e das âncoras `sem-manifold/` (física, peça ou dado), até no último bit; cenário novo = 1 linha em `src/tools/node/regerar-replays.ts` |

Replay quebrou e a mudança na física foi de propósito: `npm run replays:regerar` e commit junto.

## Como mudar

| Quero | Onde | Toca em |
|---|---|---|
| bey novo | `data/beys/` | 1 arquivo |
| peça nova | `data/parts/<tipo>/` | 1 arquivo + `npm run pipeline:geometria` |
| ponta de forma nova | `src/sim/tips/` | 1 arquivo + 1 linha em `tips/index.ts` + teste |
| calibrar um número | `data/tuning/` | 1 linha (chave da faixa → valor) |
| contato novo (bey × bey, parede) | `src/sim/` | 1 arquivo + a coleta em `contatos-passo.ts` <!-- claude---(plano-fisica-v1) --> |
| tipo de dado novo | `src/content/` | `tipos.ts` + `esquemas.ts` + rota em `carregar.ts` |
| ferramenta nova | `src/tools/<nome>/` | pasta própria + linha no `package.json` |
| pasta nova em `src/` | `tests/arquitetura/fronteiras.ts` | 1 regra na tabela (e aqui) |

Cada pasta tem um `LEIA-ME.md` com o que faz, do que depende e como estender.

<!-- claude---(infra-agentes) -->
**Vários agentes:** papéis, regras das trilhas, fila de medição e formato dos relatórios em `docs/agentes/LEIA-ME.md`;
os agentes de projeto ficam em `.claude/agents/`. Antes de todo merge: `npm run portao`.
