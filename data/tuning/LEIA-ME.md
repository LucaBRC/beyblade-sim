<!-- claude---(leia-mes) -->
# data/tuning

Calibração: um valor dentro da faixa de um número de `data/`, sem mexer na faixa nem na fonte. Cada arquivo é um `.ts` com
`export default` de `Record<string, number>`: **chave → valor, em SI** (m, kg, rad, rad/s; a chave é a mesma do catálogo).

```ts
export default {
  'estadios.bb10.crista.altura': 0.00212, // WBO: 2,12 mm
};
```

## Como funciona

- **A chave** é a coluna "Chave" de [`docs/parametros.md`](../../docs/parametros.md). Só faixa (`faixa(min, max)`) recebe tuning; medida
  única e número cru (a coluna "Calibrável" diz `não`) ignoram. Padrões das chaves: `tips.<id>.<campo>`, `<bey>.alturaDaRoda`,
  `fisica.<campo>`, `fisica.materiais.<par>.<campo>`, `fisica.elasticidade.<material>.<E|nu>`, `fisica.contatoMacio.<campo>`,
  `estadios.<id>.<campo>`, `arcade.lancador.<campo>`. O catálogo marca "sim, com tuning" nas que já têm valor.
- **Quem lê:** `resolver` (`src/content/carregar.ts`). Valor fora da faixa **lança erro** (`tuning '<chave>' = x fora da faixa [min, max]`)
  na compilação. O esquema só confere que o valor é número.
- **Vários arquivos:** `validarModulos` junta todos com `Object.assign`, **em ordem alfabética de caminho**. Chave repetida em dois
  arquivos: o último vence, **sem aviso**. Chave que não existe (erro de digitação) também passa sem aviso e não faz nada: confira no catálogo
  que a coluna "Calibrável" mostra "sim, com tuning" depois de salvar.
- Mudou o tuning de propósito e o sim mudou: `npm run replays:regerar` e commite junto.

## Arquivos de hoje

| Arquivo | Quem escreve | O que tem |
|---|---|---|
| `crista-bb10.ts` | à mão | altura e flancos da Tornado Ridge do BB-10 (`estadios.bb10.crista.*`), com a fonte de cada um no comentário |
| `arcade.ts` | à mão ou pelo painel F1 | <!-- claude---(arcade-choque) --> os dois botões da batalha: `arcade.choque.forca` (N) e `arcade.giro.ar` |
| `calibracao.ts` | `npm run calibrar -- --ar 1 --avaliacoes 8` (calibrar-pontas, opção B, 05-10-2026, perda 3,603) | <!-- claude---(calibrar-pontas) --> o ar (`fisica.arFormato` = 1, o piso), o atrito do contorno, os μ da Fase E (regravados como estavam; o atritoInterno saiu com a ponta solta em 06-10-2026, claude---(tirar-ponta-solta)) e o raioGiro das 35 pontas, pela faixa da família de cada ponta (`src/tools/calibrar/alvos-pontas.ts`). Resultado: `docs/agentes/nuvem/calibrar-pontas-3-resultado.md`.

## Como mudar um valor

1. **Pelo painel F1** da tela de batalha (`npm run dev`, `/src/tools/visao/`, tecla F1): mexa no slider, **R** para ver se compila, **Salvar**.
   O Salvar reescreve só a linha da chave no arquivo que já a tem; chave sem arquivo ele recusa e diz o arquivo que seria (`src/tools/painel/LEIA-ME.md`).
2. **À mão:** uma linha por chave, número literal, valor dentro da faixa do dado. Chave nova: arquivo novo ou linha num existente,
   e **reinicie o `vite`** (o painel guarda o catálogo ao subir). Depois `npm run catalogo` (o valor efetivo mudou) e `npm test`.
3. **Pela calibração:** `npm run medir -- calibrar` (fila comum; mede contra `src/tools/calibrar/alvos.ts`) grava `calibracao.ts`.
   Atenção: ela sobrescreve o arquivo inteiro, inclusive o que você salvou nele pelo painel.

<!-- claude---(ajustes) -->
## Perfis (`perfis/`)

`perfis/<nome>.ts` (mesmo formato) e `perfis/_ativo.ts` (`{ nome: 'x' | null }`) são escritos pela janela de ajustes (F2). **Não entram em
`Dados.tuning`:** só a batalha põe o perfil ativo por cima (camada do `Painel`, via `perfilAtivoDe` de `src/content/perfis.ts`). Testes, replays e a calibração não os veem.
Detalhes: `src/tools/ajustes/LEIA-ME.md`.

Tuning não é lugar de escolha de jogo nova: botão novo nasce como `faixa` em `data/` (veja `data/LEIA-ME.md`) e só então ganha valor aqui.
