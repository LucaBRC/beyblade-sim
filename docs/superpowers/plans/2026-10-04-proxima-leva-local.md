# Próxima leva local (04-10-2026, tarde) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Usar a máquina local no que a nuvem não faz (GPU, sons, modelos, imagens, exe), sem colidir com as 8 tarefas da nuvem nem com o Gemini.

**Architecture:** Cinco trilhas independentes, cada uma numa worktree própria (`npm run trilha -- nova <nome>`). Cada função nova fica atrás de um toggle desligado. O Claude principal revisa o diff, roda `npm run portao` e faz o merge.

**Tech Stack:** TS + Three.js r186 + Vite 8, Electron, Web Audio (sfx.ts), Gemini (imagens e efeitos) e Sonnet pelo `claude -p`.

---

## Quem já está mexendo em quê (não tocar)

| Ocupado por | Arquivos |
|---|---|
| Nuvem `teto-primeiro-choque`, `ganho-giro` | `src/sim/arcade*.ts`, `src/sim/contatos-passo.ts`, `data/tuning/arcade*` |
| Nuvem `cpu-esperta` | `src/game/cpu.ts`, `src/tools/controles/controlador.ts`, `data/controles.ts` |
| Nuvem `oficina-logica` | `src/content/compilar-bey.ts` e um módulo novo de combos |
| Nuvem `faxina` | `LEIA-ME.md`, os 3 maiores `.ts`, `tests/content/contorno-bey.test.ts` |
| Nuvem `confrontos`, `giro-ldrago`, `determinismo-os` | só ferramentas novas em `src/tools/diag/` |
| Gemini `vfx-quarks` | `src/tools/visao/vfx/**`, `src/tools/visao/hud/hud-tela.ts`, `public/vfx/` |

## Mapa das trilhas

| Trilha | Por que local | Arquivos | Quem faz |
|---|---|---|---|
| A `sfx-golpes` | os sons ficam em `public/sfx`, fora do git | `src/tools/visao/sfx/*`, `public/sfx/golpe_*.wav`, `public/sfx/manifesto.json` | Sonnet |
| B `mockups-telas` | imagens; ele julga pelo celular | `D:\beyblade\acervo\mockups-arte\telas-t4\` (fora do repo) | Gemini (imagem) |
| C `exe-portatil` | Electron e o build ficam nesta máquina | `electron/builder.cjs`, `electron/comandos.mjs` | Claude |
| D `limpeza-local` | worktrees locais em `D:\beyblade\wt` | nenhum arquivo de código | Claude |
| E `bb10-escala` | precisa ver o estádio e o VFX na tela | `data/estadios*`, `src/content/estadio*`, só toggle | Sonnet |

---

### Task A: sons dos golpes (`sfx-golpes`)

**Files:**
- Modify: `src/tools/visao/sfx/sfx.ts` (tocar por fato de golpe)
- Create: `src/tools/visao/sfx/golpes-sfx.ts` (≤ 200 linhas: mapa fato → som)
- Create: `public/sfx/golpe_investida_{carga,estocada}.wav`, `golpe_bloqueio.wav`, `golpe_bloqueio_perfeito.wav`, `golpe_desvio.wav`
- Modify: `public/sfx/manifesto.json` (fonte e licença de cada som)
- Test: `tests/tools/golpes-sfx.test.ts`

- [ ] **Step 1:** Ler `src/tools/visao/sfx/sfx.ts`, `public/sfx/manifesto.json` e de onde os fatos de golpe chegam (`src/tools/visao/hud/energia.ts` mostra as fases preparando, investindo e recuperando).
- [ ] **Step 2:** Gerar os WAVs de forma procedural, pelo mesmo caminho dos que já existem (`npm run sfx`; ver o script no `package.json`). Nada de download. Investida: zumbido que sobe na carga e estalo na estocada. Bloqueio: baque grave metálico, e no "perfeito" um ping agudo. Desvio: assobio curto.
- [ ] **Step 3:** Teste que falha. `golpesSfx(fato)` devolve o nome do som certo para cada fase/golpe e `null` para fato que não é golpe.
```ts
import { describe, it, expect } from 'vitest';
import { somDoGolpe } from '../../src/tools/visao/sfx/golpes-sfx.ts';
describe('sons dos golpes', () => {
  it('cada fase tem o seu som', () => {
    expect(somDoGolpe({ golpe: 'investida', fase: 'preparando' })).toBe('golpe_investida_carga');
    expect(somDoGolpe({ golpe: 'investida', fase: 'investindo' })).toBe('golpe_investida_estocada');
    expect(somDoGolpe({ golpe: 'bloqueio', fase: 'ativo', perfeito: true })).toBe('golpe_bloqueio_perfeito');
    expect(somDoGolpe({ golpe: 'desvio', fase: 'ativo' })).toBe('golpe_desvio');
  });
});
```
- [ ] **Step 4:** Rodar `npx vitest run tests/tools/golpes-sfx.test.ts` e ver FALHAR (o módulo não existe).
- [ ] **Step 5:** Implementar `somDoGolpe` e ligá-lo no `sfx.ts`, atrás do mudo (N) e do volume existentes. O formato real do fato sai do Step 1: ajustar o teste a ele, sem inventar campos.
- [ ] **Step 6:** Teste verde, `npx tsc --noEmit -p .` limpo e commit `feat(sfx-golpes): ...`.
- [ ] **Step 7:** Conferir no navegador (painel F, Arcade): cada golpe toca uma vez por fase, sem empilhar.

### Task B: mockups das telas do Arcade (`mockups-telas`)

Regra dele: mockup antes de visual, com 2 ou 3 propostas por tela; ele escolhe. Pendência T4 do quadro.

**Files:**
- Create: `D:\beyblade\acervo\mockups-arte\telas-t4\<tela>-<a|b|c>.png` (fora do repo)

- [ ] **Step 1:** Telas: título, escolha do modo (Arcade / Realista / Física pura), HUD do Arcade com a barra de energia e os selos dos golpes, e o resultado (ring out × sleep out × burst).
- [ ] **Step 2:** Brief ao Gemini (`antigravity_image`, `watch: true`). Usar como referência o visual que já existe: o print da seleção, `D:\beyblade\renders\looks-v\batalha\probe-2.png`, e a paleta do HUD (`src/tools/visao/hud/hud.css`). Três estilos por tela, coerentes entre telas.
- [ ] **Step 3:** Montar uma folha por tela (a, b, c lado a lado) e mandar a ele com SendUserFile. Nada de código antes da escolha.

### Task C: exe portátil de novo (`exe-portatil`)

Hoje o `app:pacote` só gera `win-unpacked`; o `-portatil.exe` de 03-10 está velho.

**Files:**
- Modify: `electron/builder.cjs` (o target `portable` ao lado do `dir`)
- Modify: `electron/comandos.mjs` (um comando `portatil`, se o pacote não o fizer)

- [ ] **Step 1:** Ler `electron/builder.cjs` e `electron/LEIA-ME.md` e ver como o portátil de 03-10 foi gerado (`git log -S portable -- electron/`).
- [ ] **Step 2:** Religar o target portátil, com saída em `D:\beyblade\app\`.
- [ ] **Step 3:** Só com o app dele FECHADO: `npm run app:pacote` e `npm run app:prova`. Abrir o portátil e conferir que o Salvar grava em `D:\beyblade\app\dados\ajustes-salvos.json`. O caminho vem do `SAIDA` em `electron/main.cjs:10`; confirmar que o portátil não troca o caminho pela pasta temporária de extração.
- [ ] **Step 4:** Commit `build(exe-portatil): ...`.

### Task D: limpeza das worktrees locais (`limpeza-local`)

- [ ] **Step 1:** `git worktree list` e `git branch --merged master`.
- [ ] **Step 2:** Para cada trilha já juntada (diag-fins, ima-centro, painel-b, vfx-astra, vfx-gemini-a, vfx-gemini-b, controles-manuais, golpes-patch, salvar-exe, vfx-opus, vfx-sol…), rodar `npm run trilha -- fim <nome>`. As não juntadas (`estadio-arena`, `vfx-quarks`) ficam.
- [ ] **Step 3:** Remover a worktree do agente que rodou local por engano (`.claude/worktrees/agent-afd4a014f7ae2ff42`) com `git worktree remove`.
- [ ] **Step 4:** Conferir: `git worktree list` só com as abertas.

### Task E: BB-10 maior no Arcade (`bb10-escala`)

Pendência do quadro: "BB-10 ×1,25–1,5 para o arcade".

**Files:**
- Modify: o compilador do estádio (achar em `src/content/` por `montarEstadio`/`bb10`) e o tuning do estádio, só com um toggle `estadio.bb10.escalaArcade` (1 = como hoje)
- Test: `tests/content/estadio-escala.test.ts`

- [ ] **Step 1:** Teste que falha: com a escala 1,25, `raioFora` e a altura da crista crescem 1,25×, a inclinação da bacia fica igual e, com a escala 1, o estádio é idêntico bit a bit.
- [ ] **Step 2:** Implementar a escala na compilação. A física não muda: o estádio é só dado.
- [ ] **Step 3:** Marcar no hash só quando ≠ 1 (pelo padrão dos marcadores negativos). Os replays continuam iguais com 1.
- [ ] **Step 4:** Medida leve: duração média e taxa de ring out em 20 sementes, com 1 × 1,25 × 1,5.
- [ ] **Step 5:** Portão e commit.

---

## Ordem e paralelismo

- Em paralelo já: A (Sonnet), B (Gemini), D (eu, 5 min).
- C só com o app dele fechado e depois do merge do `vfx-quarks`, para o exe sair com tudo.
- E depois que a nuvem `teto-primeiro-choque` voltar: os dois mexem no balanço do Arcade, e medir um por vez evita confundir efeitos.

## Self-review

- **Cobertura:** sons, telas, exe, limpeza e estádio, tudo do quadro ou visto hoje. Os golpes não têm som em `public/sfx`, confirmado pelo `ls`.
- **Lacuna consciente:** os passos exatos de A e E dependem do formato do fato de golpe e do compilador do estádio, lidos no Step 1 de cada um. O implementador ajusta o teste ao formato real em vez de inventar.
- **Fronteiras:** nada toca os arquivos da tabela "ocupado".
