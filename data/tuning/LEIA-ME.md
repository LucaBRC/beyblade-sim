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
- <!-- claude---(a1-colunas) --> **Formato da linha:** `'chave': valor, // comentário` (o Salvar do painel troca só o número e deixa o resto). O limite de 160 colunas vale
  aqui também: comentário longo continua em linhas `//` logo abaixo, nunca acima da chave.
- Mudou o tuning de propósito e o sim mudou: `npm run replays:regerar` e commite junto.

## Arquivos de hoje

<!-- claude---(fronteiras-docs) -->
Todos entram em `Dados.tuning`, em ordem alfabética (o último vence). Conferido contra a pasta em 06-10-2026.

| Arquivo | O que tem |
|---|---|
| `ar-eixo.ts` | `fisica.arSoNoEixo` (0): arrasto do ar só no L axial; toggle desligado |
| `arcade.ts` | os botões da batalha `arcade.*` (choque, giro, dano, atração, ímã do centro, atributos, status...); o painel F1 salva aqui |
| `bb10-liso.ts` | **calculado**: copia as chaves `estadios.bb10.*` (crista + calibração) para `estadios.bb10-liso.*` |
| `bb10-sem-bacia.ts` | **calculado**: o mesmo, para `estadios.bb10-sem-bacia.*` |
| `calibracao.ts` | **gerado** por `npm run medir -- calibrar`, não editar à mão: ar, atrito do contato do BB-10, μ e `raioGiro` das pontas (`tips.*`; o `atritoInterno` saiu com a ponta solta em 06-10-2026) |
| `choque.ts` | `fisica.choqueSemQuiqueEspeculativo` e `fisica.choqueFechamentoGeometrico` (0): toggles do choque, desligados |
| `contato-bola.ts` | `fisica.contatoBolaExato` (1): contato exato esfera × relevo, ligado por decisão do dono |
| `controles.ts` | os golpes manuais `controles.*` (barra, investida, bloqueio, desvio, especial, órbita, cpu); o painel F1 salva aqui |
| `correcao-chao.ts` | `fisica.correcaoChaoMaxima` (m/s): teto da correção de penetração no chão |
| `crista-bb10.ts` | altura e flancos da Tornado Ridge do BB-10 (`estadios.bb10.crista.*`), com a fonte de cada um |
| `estadio.ts` | `estadios.arena.soleira`: a soleira do estádio arena |
| `normal-chao.ts` | `fisica.normalGradienteExato` (0): normal exata da bilinear do chão; toggle desligado |

Arquivo novo na pasta: acrescente a linha aqui.

## Como mudar um valor

1. **Pelo painel F1** da tela de batalha (`npm run dev`, `/src/tools/visao/`, tecla F1): mexa no slider, **R** para ver se compila, **Salvar**.
   O Salvar reescreve só a linha da chave no arquivo que já a tem; chave sem arquivo ele recusa e diz o arquivo que seria (`src/tools/painel/LEIA-ME.md`).
2. **À mão:** uma linha por chave, número literal, valor dentro da faixa do dado. Chave nova: arquivo novo ou linha num existente,
   e **reinicie o `vite`** (o painel guarda o catálogo ao subir). Depois `npm run catalogo` (o valor efetivo mudou) e `npm test`.
3. **Pela calibração:** `npm run medir -- calibrar` (fila comum; mede contra `src/tools/calibrar/alvos.ts`) grava `calibracao.ts`.
   Atenção: ela sobrescreve o arquivo inteiro, inclusive o que você salvou nele pelo painel.

<!-- claude---(ajustes) -->
## Perfis da janela de ajustes (F2)

**Não ficam nesta pasta no repositório:** não existe `data/tuning/perfis/` até a janela F2 salvar o primeiro perfil (aí ela cria
`perfis/<nome>.ts`, no mesmo formato, e `perfis/_ativo.ts`, `{ nome: 'x' | null }`). Eles **não entram em `Dados.tuning`:** só a batalha põe o
perfil ativo por cima (camada do `Painel`, via `perfilAtivoDe` de `src/content/perfis.ts`). Testes, replays e a calibração não os veem.
Detalhes: `src/tools/ajustes/LEIA-ME.md`.

Tuning não é lugar de escolha de jogo nova: botão novo nasce como `faixa` em `data/` (veja `data/LEIA-ME.md`) e só então ganha valor aqui.
