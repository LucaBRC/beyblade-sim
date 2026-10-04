<!-- claude---(gameplay-v2) -->
# Gameplay v2: o modo Arcade como jogo (04-10-2026)

Pedido do dono: "faça um plano melhor de gameplay", "pense nisso como um verdadeiro game designer". Parte do que ele já
decidiu (modo Arcade, spec `2026-10-03-modo-arcade-design.md`) e das queixas depois de jogar: o HP cai rápido demais em
todas as batalhas, ring-out em 1–2 s, o painel J confuso, os estádios novos pequenos e planos, o cambaleio.
Versão 2: reescrita depois da crítica do Codex Astra (gpt-6-astra), resumida no fim.

## 0. O contrato do Arcade

**A física produz as trajetórias e os contatos; o Arcade muda as consequências deles para criar disputa.** Ele substitui
a perda de giro da batida, limita o 1º choque e escala o coice por DEF. Isso é de propósito, e o modo Física pura
continua existindo sem nada disso.

## 1. Pilares

1. **O jogador inclina a balança.** Meta medível: com a Investida bem usada (bot "bom" na bancada), um bey com
   desvantagem de M ≈ 0,9 vence ≥ 40% contra o bot "ingênuo"; com M ≈ 0,75, vence < 20%.
2. **Cada tipo ganha de um jeito que dá para ver** na trajetória, na estabilidade e na resposta ao contato:
   - ataque procura choques fortes e se expõe quando erra;
   - defesa segura a posição e pune aproximação ruim;
   - stamina gasta pouco movimento e perde para pressão eficaz;
   - equilíbrio se adapta sem dominar nada.
   Triângulo ataque > stamina > defesa > ataque em 55–65%, como **média dos 4 beys de referência** no estádio de jogo,
   com controles iguais. Não vale para cada combinação de peças.
3. **Batalhas que respiram:** mediana ~25 s (15–40 s), < 10% decididas antes de 5 s, < 10% no tempo-limite.
   Abertura, meio e fim são ritmos desejados, reconhecidos pela condição física (giro, estabilidade), não por relógio.
4. **Leitura clara:** cada golpe com aviso, execução e recuperação visíveis; o fim com a causa concreta ("saiu depois
   de um choque na borda", "parou bambo com 8% de giro").
5. **Um Arcade padrão fechado.** O experimental (presets, painel J, atributos personalizados) fica fora do fluxo
   principal até o balanceamento fechar.

## 2. Definições (o que a regra conta)

- **Evento de impacto válido:** começa quando a velocidade de aproximação normal passa de `v_min` e o impulso normal
  acumulado passa de `J_min`. É um evento até haver 150 ms sem contato entre os dois. O dano é cobrado **uma vez, no fim
  da fase de compressão** (quando a aproximação normal zera), sobre o impulso dessa fase. Contatos simultâneos do mesmo
  par entram no mesmo evento.
- **Contato contínuo** (moagem, beys encostados): não cobra dano de impacto de novo. Ele gasta giro só pelo atrito da
  física (dissipação nativa de contato, medida à parte). Não enche a barra depois do 1º evento.
- **Uma definição só:** o mesmo evento alimenta dano, barra, devolução do Bloqueio, contagem de batidas e VFX.
  Devolução nunca devolve uma devolução.
- **Perda nativa:** a física separa a dissipação da colisão (o que o Δω de dano substitui) da perda no piso e no ar
  (o que o relógio passivo substitui). Cada uma é medida antes de trocar, para não tirar duas vezes nem compensar a
  parcela errada.
- **Fim por giro:** giro < limiar do sleep-out atual por 0,5 s, ou o bey deitado (eixo > 60°) com contato da roda no
  piso. A barra mostra o giro e, ao lado, um indicador de estabilidade (bambo / firme): dá para perder tombado com barra.

## 3. Ordem (diagnóstico antes do conserto)

1. **Diagnóstico instrumentado** (antes de mexer em mais nada):
   - em 4 confrontos de referência × 50 sementes, registrar a causa do fim e a cadeia de eventos até ele;
   - para cada perda de giro, de onde veio (impacto, contato contínuo, piso, ar);
   - para cada saída, a velocidade, o impulso antes e a posição;
   - para cada tombo, o ângulo e o giro.
   Ferramenta em `src/tools/diag/`, saída em tabela.
2. **Dano único + relógio passivo**, com as definições da seção 2. As durações abaixo são **hipóteses a testar**.
3. **Arena, lançamento e proteção do 1º choque, um de cada vez**, cada um medido contra o diagnóstico. Duração maior
   não basta como prova: o ataque também tem que continuar ganhando por saída. Não se proíbe a saída no 1º choque por
   princípio; o alvo é < 10% antes de 5 s.
4. **Investida + CPU básica** (seção 6). Bloqueio e Desvio ficam desligados no Arcade padrão até a Investida passar no
   teste do jogador.
5. **Legibilidade e revanche:** causa do fim na tela, revanche imediata (R) com a mesma seleção, trocar lados (X).
6. **Atributos** pela opção que o dono escolher (seção 5), primeiro nos 4 de referência e depois no catálogo.
7. **Depois:** Bloqueio e Desvio, painel J simplificado, especial, torneio.

## 4. HP, dano e relógio

- **HP = giro real** ÷ giro do lançamento.
- **Dano por evento:** Δω = ω0 · d · (2J / (J + Jref)) · M, com M = 1 + 0,30 · tanh((ATK_a − DEF_d) / 0,35) ∈ [0,7; 1,3],
  d ≈ 2,8% e Jref = mediana de J medida no diagnóstico. Sem teto, o dano chega a ~7,3% (2,8 × 2 × 1,3). O teto de
  6% corta parte disso, por isso a bancada mede quantas vezes ele ativa (alvo < 5% dos eventos).
- **Relógio passivo:** −ω̇ = ω0 / (T_sta · STA) · q(ω), T_sta ≈ 65 s, q presa em 0,85–1,15.
- **Estimativa de bolso** (STA = 1, q = 1, 2,8% por batida, f constante): T ≈ 1 / (1/65 + 0,028·f) → f = 0,35: 40 s;
  1: 23 s; 1,8: 15 s. **Não é validação:** M, o teto, a frequência que muda com o giro, o tombo e a saída mexem nisso.
- **Tempo-limite × STA:** sem batidas, STA 0,70–1,50 dá 45–97 s sozinho. Como o limite é 75 s, a bancada confere que
  < 10% acabam nele. Se passar disso, T_sta desce antes de o limite subir.
- **Lançamento:** o bônus de giro escala junto com o dano e o relógio (os dois são em fração de ω0), então **não
  alonga a partida**. O lançamento passa a ser uma escolha: forte (mais velocidade e impulso no 1º choque, mais risco de
  sair) × controlado (entra mais calmo e firme). O medidor mostra as duas zonas.

## 5. Atributos (decisão pendente do dono)

- **Opção A (recomendada pelo Astra):** base por tipo + variação das peças. Ataque (ATK 1,30 / DEF 0,95 / STA 0,90),
  defesa (0,90 / 1,30 / 0,95), stamina (0,95 / 0,90 / 1,30), equilíbrio (1,05 / 1,05 / 1,05); peças ±0,20.
- **Opção B (a de hoje, consertada):** só peças, empurrão de tipo 0,2, DEF também pela forma (recuo, estabilidade).
- Em qualquer uma, primeiro os 4 de referência com valores fixos à mão; a normalização pelo catálogo inteiro (percentis)
  fica para depois, versionada, para uma peça nova não mudar os atributos das antigas.
- Os índices vêm de ensaios padronizados da física sem arcade (recuo depois de um impacto padrão, impulso para tombar,
  torque dissipativo, I3/(m·R²), agressividade dos contatos da roda, mobilidade da ponta).

**Beys de referência:** Storm Pegasus 105RF (ataque), Rock Leone 145WB (defesa), Flame Libra T125ES (stamina),
Dark Wolf DF145FS (equilíbrio); arena: lab-padrao.

## 6. Controles

**A Investida primeiro, completa:**
- seta de direção visível;
- preparação legível (~0,25 s, o bey se abaixa e brilha);
- estocada curta;
- recuperação (~0,6 s solto, sem comando);
- errar deixa o bey exposto (fora da órbita, perto da borda).

**A força da Investida vem do impulso (velocidade de aproximação → J), não de um multiplicador no M.** A curva M
comprime: ATK × 1,45 com ATK 1,30 contra DEF 0,90 leva M de 1,245 para 1,298, só ~4% a mais de dano. Multiplicador de
atributo nos golpes sai do texto.
**Teste do jogador:** depois de 5 partidas, ele sabe dizer por que usou, por que acertou ou errou e o que faria diferente.

**Depois, se a Investida passar:**
- Bloqueio com **um** benefício (coice menor), duração curta e vulnerabilidade real: plantado, perde giro mais rápido e
  não se move;
- Desvio com recuperação.
- O triângulo entre eles tem que nascer de distância, direção e tempo, não de multiplicadores.
- A barra ganha janelas e recuperação. Hoje ela se paga em 1,5–3,2 s, então não pesa na decisão.
- Teclas: 1P Z / X / C, 2P , . /.

**CPU:** primeiro a política e depois os níveis.
- Observa a distância, o ângulo de aproximação, o giro dos dois e a recuperação do rival.
- Se compromete com uma ação e não cancela.
- Os níveis mudam o tempo de reação e o erro de mira, nunca o atributo.
- É determinística pela semente.

## 7. Pontos, modos e painel

- **Pontos:** primeiro a 3 pontos, 1 por fim (saída ou giro). A categoria "especial" sai: especial é ação, não fim.
- **Modos:** contra CPU e Versus 2P (mesmo teclado) no padrão Arcade fechado; Endless de teste fora do fluxo principal.
- **Painel J (experimental):** só controles que não se sobrepõem, cada um com a consequência escrita:
  - Duração (T_sta e d juntos)
  - Ring-out (teto do 1º choque e margem)
  - Cambaleio (folga e amortecimento)
  - Velocidade de reprodução (só a tela, não a simulação)
  O resto vai para "Avançado". Mockups A/B/C em escolha.
- **Atributos personalizados:** já existem (−/+ na seleção). Ficam marcados como "personalizado" no resultado e no
  replay, fora das medidas de balanceamento.

## 8. Medir

- **Bancada:** 4 beys de referência, 16 confrontos com espelhos, 200 sementes, lados alternados, no lab-padrao e no
  estádio de jogo. Pares com bot ingênuo × bom para medir a habilidade.
- **Métricas:**
  - duração p10/p50/p90 por causa de fim;
  - vitórias por tipo;
  - origem da perda de giro;
  - eventos por segundo e J por evento;
  - ativação do teto;
  - saídas e tombos com a cadeia.
- **Critério de equilíbrio:** nenhum bey com média > 65% contra o grupo, nenhum par > 85%.
- **Replays:** determinismo dentro da versão (mesmo hash). Cada replay guarda a versão das regras. Os replays antigos
  rodam com as regras da versão deles ou são regerados no merge que muda a regra.

## Crítica do Astra (gpt-6-astra, 04-10-2026), o que mudou

- **A ordem estava invertida.** Agora o diagnóstico vem antes do conserto, e arena, lançamento e 1º choque são
  separados.
- **"Impacto válido", contato contínuo, fim por giro e a troca da perda nativa** estavam soltos. Viraram a seção 2,
  com uma definição só para dano, barra e devolução.
- **A conta das durações** virou hipótese. O dano sem teto (~7,3%), o tempo-limite × STA (45–97 s) e o lançamento
  que não alonga ficaram explícitos.
- **Os três golpes não tinham jogo entre si**, e ATK × 1,45 dava ~4% de dano pela curva M. Agora vem primeiro a
  Investida completa, com a força pelo impulso.
- **A identidade de tipo era tabela.** Agora tem comportamento descrito e 4 beys de referência antes do catálogo.
- **Entrada com escopo demais.** Agora o Arcade padrão é fechado, a pontuação é uma só, o painel J é sem
  sobreposição, e especial e torneio ficaram adiados.
- **Replay:** determinismo por versão, separado da compatibilidade entre versões.
