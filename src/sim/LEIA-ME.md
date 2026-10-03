# sim
Física do bey: corpo rígido a 2 kHz; contatos ponta × chão, contorno × chão e bey × bey resolvidos juntos
num laço único de impulsos (`impulsos.ts`); rotação livre exata. Emite fatos (`lancou`, `parou`, `saiu`, `choque` e, se ligado, `contato`).
<!-- claude---(contensou) -->
Na ponta, o atrito de deslizar e o de girar são acoplados (Contensou, `contensou.ts`): girando muito mais rápido do que desliza, a ponta quase não freia a translação.
<!-- claude---(f2b-ligar) -->
Atrito de Coulomb em bloco (`atrito-bloco.ts`, Moreau 1988): na passada, o impulso tangente é o que minimiza a energia no disco |jt| ≤ μ·jn·F̂, na métrica da K tangente inteira (`Preparado.k12`). A projeção radial de antes criava energia com K anisotrópica (ponta inclinada, bey × bey). Em pé no plano é bit a bit a radial. O `preparar` mora em `preparar.ts`; a passada são três funções exportadas (`passadaNormal`, `passadaAtrito`, `passadaGiro`), e `tests/sim/atrito-energia.test.ts` roda as mesmas em cenas reais.
Depende de: `core`. Nunca importa `three`, `content` nem `tools`. Só conhece os contratos (`bey-spec.ts`,
`materiais.ts`, `arena.ts`, `comandos.ts`).
Entrada só pela fila de comandos (`comandos.ts`); saída só por fatos e pelo estado lido.
Comandos: `lancar` e `impulso` (o especial: `{ tick, tipo: 'impulso', corpo, impulso: Vec3 (N·s, no centro de massa),
custoGiro: 0–1 }` faz Δv = J/m e L ← L·(1 − custoGiro), no começo do tick, na ordem da fila; fora de [0, 1] ou
não finito, `enfileirar` recusa; corpo não lançado ou já parado: ignora). Código em `comando-impulso.ts`.
Fato `contato` (`fatos-contato.ts`): opcional, `criarMundo({ fatosContato: { cada: N } })`, desligado por padrão. A cada N
ticks, um por contato com jn > 0: `a`, `b` (índice do corpo; −1 = estádio), `par` ('ponta-chao' | 'roda-chao' |
'bey-bey'), `ponto`, `normal` (de b para a), `forca` (jn/dt, N), `deslizamento` (|v_t| no ponto depois de resolver, m/s),
`giroRelativo` ((ω_a − ω_b)·normal, rad/s), `materiais` (de a e de b; estádio = plástico; ponta de borracha = borracha,
as outras pontas = plástico, porque a spec não guarda o material da ponta). Só saída: sai de UM lugar do `mundo.ts`,
depois do solver, dos `ContatoImpulso` resolvidos e do jn acumulado; não toca o estado, então o hash é o mesmo ligado ou desligado.
Contato novo ou ponto novo no solver: dar o rótulo (par e materiais) no `rotulos[índice do contato]` (em `contatos-passo.ts`;
um fato por ponto ativo do manifold).
Estender: ponta nova em `tips/`; contato novo num arquivo próprio que devolve `ContatoImpulso` e é chamado pelo `contatos-passo.ts`.
Manifold e warm start (`OpcoesMundo.contato`; manifold ligado e warm start desligado por padrão;
os dois desligados = o sim de antes do manifold bit a bit): até 3 pontos
por par no bey × bey (`manifold-beys.ts`) e na roda × estádio (`manifold-roda.ts`), escolhidos em `manifold.ts`;
a normal dos grupos de 2+ pontos sai do LCP em bloco (`bloco.ts`); o warm start casa pontos por proximidade no
mundo (`warm-start.ts`). `impulsos.ts` só tem os ganchos (`GanchosLaco`).
Regras do manifold (rodada 3, claude---(manifold)):
- Energia: num grupo de 2+ pontos, o alvo de um ponto que já separava (v⁻ > 0) tem teto −v⁻ (`warm-start.ts`,
  `tetosDeSeparacao`). Sem atrito, ΔE = Σ Jᵢ·(vᵢ⁻ + alvoᵢ)/2 ≤ 0 (`tests/sim/manifold-energia.test.ts`).
- Bloco: roda uma vez, antes das 4 passadas; o resíduo do LCP no fim vai para `Mundo.diagnostico` (com
  singulares e sem solução; fora do hash). Rodá-lo também entre as passadas não baixou o resíduo (o que
  sobra vem do atrito da última passada) e custou 3× as chamadas.
- Janela: a profundidade é a da normal; ponto que já penetra fica sempre; especulativo só a até
  `janelaProfundidade` do mais fundo; o 1º ponto (CCD) também passa por ela, com a profundidade varrida.
- Normal com teto de 60° (`contorno.ts`, INCLINACAO_MAXIMA, herdado do contato de um ponto): num degrau entre
  faixas a face real é horizontal e a normal sai a 60°. Nos 20 duelos P × L, 18% dos pontos com impulso
  estão no teto. A profundidade na normal ((r − ρ)·cos) é a mesma que o laço usa, então janela e solver
  concordam; a aproximação do degrau é do modelo de contato, não do manifold.
- claude---(coice-falso) Normal do par bey × bey (`normal-contato.ts`, chamada por `contato-beys.ts` e
  `manifold-beys.ts`): face de A (perfil a ±1,5 mm dos dois lados, ou a faixa colada quando o ±1,5 mm cai fora) dá
  a normal de A; quina de A (o perfil acaba ali) contra face de P (as duas faixas coladas, por índice) dá a da face
  de P, invertida, se tiver componente na radial de A (senão a de A); quina × quina dá a de A horizontal. Antes, o
  raio 0 de fora do contorno dava uma rampa de 60° nas faixas de borda. Trocar a ordem dos corpos só troca o sinal
  (`tests/sim/normal-par.test.ts`). Trigonometria a mais no caminho quente (para a Tarefa 10b): na quina de A, a
  normal de P chama `normalComInclinacao` (`contorno.ts`: Math.cos, Math.sin e Math.hypot) uma vez a mais por ponto.
- Warm start ligado: o cache entra no `hashMundo` (é estado entre ticks); desligado, o hash é o de antes.
- Trigonometria nova no caminho quente (mesmo padrão do contato antigo; conferir no determinismo do navegador):
  `manifold-beys.ts` `grade` (Math.atan2 ×2, Math.cos, Math.sin e Math.hypot ×2 por amostra, como
  `contato-beys.ts`); `manifold-roda.ts` (Math.atan2 por candidato e por ponto escolhido; as tabelas COS/SEN
  são feitas uma vez no carregamento); `warm-start.ts` NORMAL_MINIMA (Math.cos uma vez no carregamento).
Velocidade (Node 24, 02-10-2026): 2 beys em contato contínuo ~26 mil ticks/s (13× o tempo real);
lançados no BB-10 ~50 mil ticks/s; 1 bey sozinho bem mais.
<!-- claude---(perf-chao) -->
Chão (`chao.ts`, `chao-grade.ts`): quem consulta o chão várias vezes por chamada (ex.: ponta plana do disco) deve usar `amostrarChao(chao, x, z, saida)` com um `AmostraChao` reaproveitado (`{ altura, nx, ny, nz }`), em vez de `altura` + `normal`: célula calculada uma vez e nada alocado (~2,5× mais rápido na grade, nos mesmos bits; teste `tests/sim/chao-bits.test.ts` contra a cópia congelada). Chão sem o método opcional `alturaENormal` cai em `altura` + `normal`.
