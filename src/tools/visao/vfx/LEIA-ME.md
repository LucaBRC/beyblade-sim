<!-- claude---(vfx) -->
# visao/vfx
Efeitos especiais da batalha, vindos dos FATOS da física (`choque`, `contato`, `saiu`). O render só lê; nunca escreve no sim.
Ver: `npm run dev` → `/src/tools/visao/`. Teclas: **V** troca o look (1 realista contido · 2 transmissão · 3 transmissão + anime),
**Q** qualidade (alto/médio/baixo), **I** impacto de teste (sobe um nível a cada toque: toque → fortíssimo), **C** marcas de choque de depuração.

- Núcleo puro (testado sem tela, sem `three`): `pool.ts` (partículas em Float32Array de tamanho fixo), `niveis.ts` (nível pelos
  limiares de `data/vfx/impactos.ts`), `parametros.ts` (receita por nível e par de materiais), `receitas.ts`/`emissor.ts`
  (evento → partículas e sinais de tela), `relogio.ts` (relógio do render), `poses.ts` (anel de poses por tick), `nucleo.ts`, `ciclo.ts`.
- Lado do `three`: `camada.ts` (InstancedMesh por pool), `palco.ts` (luzes e fundo do look), `posprocesso.ts` (bloom),
  `sobreposicao.ts` (clarão e anime em CSS), `tremor.ts`, `vfx.ts` (a fachada que o `main.ts` usa).
- Os níveis (toque, leve, médio, forte, fortíssimo) saem de percentis MEDIDOS: `npm run medir -- vfx:impactos` (40 duelos).
  Refazer a medida e atualizar `data/vfx/impactos.ts` (com o commit da medida no comentário) se a física mudar.
- Hitstop: congela só o RELÓGIO DO RENDER (`relogio.ts`); o sim é alimentado como sempre por `ciclo.ts`, então os ticks e o hash
  da física são os mesmos com ou sem hitstop. O render pede a pose pelo tempo da sim (anel de poses) e alcança o sim depois.
- Estender: look novo = uma linha em `looks.ts`; efeito novo = receita em `receitas.ts` + chamada em `emissor.ts`; preset = `QUALIDADES`.
