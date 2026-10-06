# Tarefa do agente na nuvem (branch `claude`)

Você trabalha no repositório privado `LucaBRC/beyblade-sim`, um simulador pessoal de Beyblade da saga Metal (TypeScript,
física própria por impulsos, determinística: o mesmo hash no Node e no Chrome). Responda e escreva commits em
**português do Brasil**.

## Antes de tudo

1. Leia `CLAUDE.md`, `docs/agentes/LEIA-ME.md` (as regras dos agentes valem aqui), `LEIA-ME.md` da raiz e o
   `LEIA-ME.md` de cada pasta que for mexer.
2. **Aqui não existe vault nem pasta `D:\`.** Ignore toda menção a `D:\Obsidian_claude`, `D:\beyblade\acervo` e
   `npm run trilha`. Não precisa do acervo para estas tarefas.
3. `npm ci` e `npm test` para ter a linha de base. Com `--maxWorkers=<núcleos>`, se a máquina tiver vários.
4. Trabalhe **na branch `claude`**: commits pequenos e push nela. Nunca faça push no `master`, não abra PR e não faça
   merge. O dono revisa e junta.

## Trabalho parcial que já existe (ponto de partida, não verificado)

Dois agentes começaram estas tarefas nesta máquina e foram parados no meio. O que fizeram está em branches no origin:
- `trilha/calibrar-pontas`: alvos parciais em `src/tools/calibrar/alvos.ts` e `calibrar.ts`;
- `trilha/contato-com-duracao`: protótipo parcial (`src/sim/hunt-crossley.ts`, `subpassos-beys.ts`,
  `src/content/compilar-duracao.ts`, `src/tools/diag/contato-duracao/`).

Leia antes de começar (`git diff master...origin/<branch>`). Aproveite o que estiver certo e refaça o resto: nada disso
passou por teste nem por revisão. O seu trabalho continua na branch `claude`.

## Regras que valem sempre

- Nunca afrouxe tolerância. Comportamento de fidelidade nunca é alvo de calibração. Não mexa em
  `tests/fidelidade/trava.json`.
- Sem `Math.sin`/`cos`/`exp`/`pow`/`atan2` novos em `src/sim`, `src/core` e `src/content`. Há teste por AST; use
  `src/core/trig`.
- Arquivos com até 200 linhas. Marque os trechos novos com `claude---(<assunto>)`.
- Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Fail-stop: se um passo falhar 2 vezes do mesmo jeito, pare, escreva o que aconteceu no relatório e siga para a
  próxima tarefa. Nada de loop sem teto.
- Scripts de medida: `node arquivo.ts`, que o Node roda TypeScript direto. Não use `npx tsx`.

---

## Tarefa 1: patch de calibração das pontas sem calibração (física v1.0.1)

A física v1.0 está congelada no **modelo**; a calibração das pontas fica aberta e entra como patch (decisão do dono).
Hoje só rf, lf, wb e es estão calibradas: o resultado fica em `data/tuning/calibracao.ts`, gerado por
`npm run calibrar`, e os alvos em `src/tools/calibrar/alvos.ts`. Seis pontas estão no meio da faixa, sem calibração:

| Ponta | Bey que a usa | Sintoma hoje |
|---|---|---|
| cs | Ray Unicorno D125CS | — |
| fs | Dark Wolf DF145FS | — |
| s | Flame Sagittario C145S | — |
| r2f | Galaxy Pegasus W105R2F | para sozinho a ~19 s |
| sd | Dark Bull H145SD | — |
| wd | Earth Eagle 145WD | morre sozinho a ~49 s (é um bey de stamina/equilíbrio) |

Confira os ids exatos em `data/beys/` e `data/parts/tips/`.

1. **Pesquise o alvo de cada bey:** tempo girando sozinho no lançamento normal, ou um comportamento que vire faixa.
   - Fontes: Beywiki (beyblade.fandom.com; se der 403, use a API do MediaWiki, `api.php?action=parse&page=...`), WBO
     (worldbeyblade.org) e vídeos com tempo medido. Cite a URL de cada uma.
   - Sem número real, faça como os alvos `design` que já existem: uma faixa justificada pelo tipo do bey e pelo que as
     fontes dizem da ponta.
   - Mantenha o alvo `autoKO = 0` para cada bey novo.
2. Acrescente os alvos em `alvos.ts`, com a fonte, e as chaves das 6 pontas (atrito e raioGiro, como as calibradas) onde
   o calibrador lista as chaves. Não mude o modelo físico (`src/sim/`).
3. `npm run calibrar`, sem `--rapido`. Se um alvo ficar fora com o parâmetro na borda da faixa, **não alargue a faixa**:
   anote como achado.
4. Depois, em ordem:
   - `npm run fidelidade`, comparando com o relatório anterior, comportamento por comportamento;
   - o teste de variedade, se houver script;
   - `npm run replays:regerar`, porque a calibração muda os replays (é esperado);
   - `npm run catalogo`, se o catálogo mudar;
   - `npm test` verde.

**Relatório da tarefa 1:** tabela por bey com o alvo, a fonte, o tempo antes → depois e os parâmetros antes → depois; a
perda final do calibrador; a fidelidade antes × depois; os achados.

---

## Tarefa 2: o choque com duração (física v1.1, atrás de opção desligada)

Leia `src/sim/impulsos.ts`, `preparar.ts`, `warm-start.ts`, `contatos-passo.ts`, `mundo.ts`, `arcade.ts` e
`arcade-contatos.ts`.

**O problema.** No 1º choque bey × bey, os beys voam longe. Sem nenhum teto, 67% dos duelos acabam em ring out até
1,5 s depois dele (135 duelos, 10 beys, 3 sementes, BB-10).

**A causa medida.**
- O choque é um impulso rígido instantâneo: vₙ = (v_A − v_B)·n + (ω_A×r_A − ω_B×r_B)·n.
- No flanco de um dente ou degrau, a normal sai do radial por um ângulo φ, e o giro (ωR ≈ 12 m/s) entra com ωR·sen φ.
- No 1º choque, o |vₙ| que vem do giro tem p50 de 7,1 e p90 de 18,5 m/s; o dos centros é 0,4 m/s.
- Disso sai J = m_ef(1+e)vₙ ≈ 0,07 N·s e Δv ≈ 2 m/s.
- No real, o contato dura ~0,1–0,5 ms. Nesse tempo a roda gira 0,05–0,25 rad, o ponto escorrega pelo flanco e a normal
  volta para o radial. O modelo rígido aplica tudo no pior φ.
- Com o mesmo sentido de giro, as bordas se encontram como engrenagens. Com sentido oposto, quase não há raspão: por isso
  o L-Drago, de giro esquerdo, não faz ninguém voar.

Hoje há um **botão arcade** só na batalha (`RegrasArcade.forcaChoque`): os pontos do par dividem um orçamento de F·dt
por passo, e com 75 N o ring out no 1º choque cai para 20%. Ele é jogo, não física.

1. **Pesquisa, com fontes citadas:** como modelar um choque com duração finita, com o flanco girando durante o contato,
   num solver de impulsos com passo de 0,5 ms.
   - Candidatos: subpassos só para pares bey × bey em contato; normal que acompanha a rotação durante o impacto; Hertz ou
     mola-amortecedor com rigidez por material (E* do POM/ABS, do zinco e da borracha); restituição e(v); integração
     do impulso ao longo do arco do flanco.
   - Diga qual cabe no motor atual, com o custo e o risco para o determinismo.
2. **Protótipo** atrás de uma opção do mundo, desligada por padrão: com ela desligada, os hashes e os replays de hoje não
   mudam. Teste isso.
3. **Medida igual à do botão arcade:** 135 duelos (10 beys, todos os pares, 3 sementes, BB-10, dt 1/2000). Tabela com:
   - ring out até 1,5 s depois do 1º choque;
   - velocidade depois do choque (p50/p90);
   - quanto o bey sobe;
   - duração do duelo (p50/p90);
   - grude: fração de ticks em contato nos primeiros 10 s;
   - como acaba: saiu, tombou, sem giro.

   Compare três colunas: sem nada, o botão arcade a 75 N e o seu modelo. Use `src/tools/bancada/` e scripts em
   `src/tools/diag/`. Confira também:
   - o espelho de sentido: o L-Drago continua não fazendo voar quando o sentido é oposto;
   - que o resultado não depende do dt (2, 4 e 8 kHz);
   - o desempenho: ticks/s antes e depois, com 2 beys em contato.
4. Não mexa em calibração, faixas nem tolerâncias. `npm test` tem que ficar verde.

**Relatório da tarefa 2:** a pesquisa com as fontes; o modelo escolhido e por quê; a tabela de três colunas; o espelho
de sentido e o dt; o desempenho; e uma recomendação: substituir o botão arcade, conviver com ele, ou não vale.

---

## No fim

Escreva o relatório das duas tarefas em `docs/agentes/relatorio-nuvem.md`, faça commit e push na branch `claude`.
