<!-- claude---(calibrar-pontas) guia para o dono ligar as opções de física no PC dele, 05-10-2026 -->
# Teste local: as opções de física ligadas no PC do dono

**Nada aqui vai para o commit.** Os arquivos abaixo moram só no PC, numa branch local de teste. A junção das branches está
descrita pela sessão de gameplay.

## O que a calibração mudou (já está na `trilha/calibrar-pontas`, com push)

- **Gerado pela calibração:** só `data/tuning/calibracao.ts` (commit `752e565`).
  - Tem o ar (`fisica.arFormato` = 1) e o raioGiro das 35 pontas.
  - O `data/fisica.ts` guarda só as faixas; nele, a calibração não mexe.
  - Não editar à mão: quem gera é o `npm run calibrar`.
- **As opções novas** (todas desligadas por padrão) estão em `data/fisica.ts`:

| opção | o que faz |
|---|---|
| `choqueNormalLimitada` | limita o ângulo da normal do choque |
| `choqueNormalPorForca` | o limite vale para o toque leve; o golpe forte volta a ter o flanco (smash) |
| `cristaSegura` | a Tornado Ridge guia quem sai andando |
| `paradoSegue` | o bey parado segue com colisão |

- O último commit está em `origin/trilha/calibrar-pontas`.

## Como ligar

O navegador e a bancada leem todo `data/tuning/*.ts`, em ordem alfabética. Um arquivo `zz-...` entra por último e ganha
do `calibracao.ts`. Apagar o arquivo volta tudo ao padrão.

### 1. `data/tuning/zz-teste-local.ts`: as opções de física

```ts
export default {
  // choque: limitado pela força (toque leve quase radial; de 0,6 m/s para cima, o flanco inteiro, o smash)
  'fisica.choqueNormalLimitada': 1, 'fisica.choqueTangenteMax': 0,
  'fisica.choqueNormalPorForca': 1, 'fisica.choqueVelocidadeForte': 0.6,
  // a Tornado Ridge guia quem sai andando
  'fisica.cristaSegura': 1, 'fisica.cristaSeguraVelocidade': 0.6,
  // o bey parado segue com colisão (só na batalha)
  'fisica.paradoSegue': 1,
} as Record<string, number>;
```

Para testar só o limite fixo (etapa 4), troque as duas linhas do choque por
`'fisica.choqueNormalLimitada': 1, 'fisica.choqueTangenteMax': 0.18,`.

### 2. `data/tuning/zz-crista-pontas.ts`: o raioGiro provisório para a crista ligada

**Por que precisa:** com a crista, as pontas de flat de plástico baixas param de tombar e passam a durar ~2× a faixa da
família (40–120 s). A calibração tinha baixado o raioGiro delas para compensar o tombo.

**Valores medidos na sonda** (crista 0,6, 5 sementes, mediana, sem o Arcade):

| ponta | raioGiro | bey | tempo solo |
|---|---|---|---|
| xf | 0,5 mm | Mercury | 77 s |
| xf | 0,5 mm | Omega | 83 s |
| x-d | 0,5 mm | Diablo | 92 s |
| wf | 0,5 mm | Wing | 82 s |

Nenhum auto-KO. **Provisório:** a calibração de verdade é o `npm run calibrar` com a crista ligada (~1 h).

```ts
export default {
  'tips.xf.raioGiro': 0.0005,
  'tips.x-d.raioGiro': 0.0005,
  'tips.wf.raioGiro': 0.0005,
} as Record<string, number>;
```

Use o 2 só junto com a crista ligada. Sem a crista, esses valores encurtam demais a xf e a x-d, porque elas ainda tombam.

## O que esperar e o que ainda falta

- **Medido na bancada, sem o Arcade:**
  - perda de giro por pancada: toque leve 4%, médio 7%, forte 10% (hoje: 19%, 7% e 15%);
  - duração média da luta: 21 s (hoje: 9,7 s);
  - auto-KO dos beys baixos: zero.
- **Ainda não medido:** a fidelidade da normal pela força (é a que confere se o smash continua) e tudo na tela, com as
  regras do Arcade.
- **Com o Arcade:** o eixo firme faz a ponta gastar ~5× mais giro (medida da sessão de gameplay). Na tela, os tempos saem
  mais curtos que na bancada até essa correção, que é da sessão de gameplay.
- **Testes:** com esses arquivos, os testes que leem `data/` (replays, Arcade, fidelidade) mudam. É esperado, e é só não
  commitar os arquivos.
