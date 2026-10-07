<!-- claude---(vfx) -->
# visao/vfx
<!-- claude---(vfx-astra) -->
**Look opcional “Metal sob pressão”:** a tecla V o encontra depois de C (quatro toques a partir do padrão D).
O padrão permanece `impacto (arena)`. `direcoes/metal.ts` contém as receitas; `metal-estado.ts` coordena rajadas,
nível e chamadas; `metal-golpes.ts` guarda as transições dos controles por tick; `metal-tela.ts` cuida da câmera e faixa inferior.
Forte: cunha, dois crescentes aos 80 ms e seis nuvens. Fortíssimo: núcleo comprimido, ruptura aos 45 ms,
14 nuvens, oito riscos e fita por 120 ms na separação real. Até 96 sprites, sem bloom, aura permanente ou hitstop.
A câmera admite um acento a cada 250 ms e respeita o mouse por três segundos após soltar. A chamada surge aos 60 ms,
dura 320 ms, exige intervalo de seis segundos e suprime repetição seguida (sem inventar um nível diferente).
O mesmo nível do evento alimenta efeito e chamada; `?limiares=` também vale aqui. O som existente não foi alterado.
Ring out: porte da receita original Gemini `0580144`, limitado a 24 nuvens, oito detritos cinza e clarão de 40 ms;
render a 0,55× por 450 ms, “FORA!” aos 120 ms e resultado aos 600 ms. Sleep out: quatro nuvens, “SEM GIRO”/“TOMBOU” aos 180 ms.
O rastro e primeiro pouso de `2685ca8` foram adaptados aos pools de sprites. A Investida tem arcos de preparação,
mira travada, rastro da estocada e arco cinza de recuperação; chamada contextual só no contato durante a estocada ou acerto confirmado.
Bloqueio perfeito e Desvio não ganharam efeitos próprios nesta versão. Não há medição nova de custo GPU.
Verificação visual: `/src/tools/visao/vfx-demo/?direcao=M&cena=niveis` (também `choque-forte`, `ring-out`, `lancamento`).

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
- <!-- claude---(vfx-desempenho) --> Desempenho (medido na GTX 1060, monitor de 164 Hz: orçamento de ~6 ms por quadro): a trava era
  compilação de shader no 1º uso (1,0–1,2 s quando o glb entrava na rodada, 0,75–0,8 s no 1º V, a frio). `aquecer.ts` compila na carga a
  cena, os passes do bloom e cada glb (`compileAsync`, variantes de tela e de alvo HDR) e desenha uma vez cada caminho sem culling (o
  ANGLE só gera o shader D3D no 1º desenho). O composer nasce na carga. Efeito novo com material novo não precisa de nada: o aquecimento
  percorre a cena inteira. Medir: `node src/tools/diag/quadros/quadros.ts` (ver `src/tools/diag/LEIA-ME.md`).
- <!-- claude---(vfx-opus) --> **Direções de arte (`direcoes/`, proposta de 03-10-2026, o dono escolhe uma):** A anime limpo (cel), B transmissão
  realista, C grafismo de transmissão. A tecla **V** passa pelos 3 looks antigos e depois por A, B e C; o padrão não mudou. Com uma direção ativa,
  `nucleo.desvio` manda os eventos ao `motor.ts` (puro: nível, rajada de 30 ms fundida, deslize, voo e pouso, parede com respiro) em vez do emissor
  antigo; `ponte.ts` copia as poses do tick de render; `tela-direcoes.ts` desenha 3 camadas de `sprites.ts` (luz aditiva, matéria normal, frente sem
  profundidade; a forma sai do shader: disco, risco, anel, estrela, lasca) e a fita de rastro (`fita.ts`, opacidade proporcional à velocidade).
  Direção nova = um arquivo com a interface de `direcao.ts` + uma linha em `direcoes/index.ts`. `?limiares=a,b,c,d` troca só nas direções os limiares
  do impulso (prova da proposta, sem gravar `data/`). Demo e folhas: `../vfx-demo/` e `src/tools/diag/folhas/`.
- <!-- claude---(impacto-arena) --> **Padrão: direção D "impacto (arena)"** (`direcoes/impacto.ts`, sem partícula): a tecla **V** vai de D para A, B, C e
  depois para os 3 looks antigos. O efeito dela mora em `../impacto/` (ver `../LEIA-ME.md`). O `RelogioVisual` ganhou `ritmo` (câmera lenta só do
  render no fim da rodada, ignorada acima de 1,5 s de atraso: o anel de poses guarda 2,048 s; **sem uso desde 07-10-2026**: o KO não tem mais câmera lenta, nem no Metal) e o `Palco` ganhou `escurecer`, `luzDeBey` e `luzDoImpacto`.
<!-- claude---(leva-efeitos-sons) -->
- **Efeitos do 3DS (opção, desligada):** `direcoes/ds3.ts` envolve a direção D (impacto, ou o épico) com a mesma sigla (a `ponte.ts` o faz ao ativar) e, com `arcade.ds3.efeitos` ligado (janela J > Em teste, ou `?efeitos3ds=1`), pede ao `ds3/` os 13 efeitos do jogo do 3DS. `catalogo.ts`: escala 45 mm × fator, fade e rolagem de UV à mão. `obj.ts`: leitor de OBJ+MTL de `public/vfx/3ds/modelos/`. `pool.ts`: vagas fixas, puro. `gatilhos.ts`: faíscas attack01-03 nos choques, onda impact01-03 no forte e no ring out, vento wind01-03 na ponta deslizando, na parede e no pouso, rastro boost01 na corrida e no voo, aura red/blue/gold em rajada presa ao bey. `camada.ts`: three; só baixa modelos e texturas na 1ª vez que liga. Desligada, a direção só repassa à de baixo. Vale na próxima rodada. Conversão: `python acervo/dump-3ds/_scripts/bcres2obj.py acervo/dump-3ds/romfs/beyeffect acervo/vfx/3ds`.

