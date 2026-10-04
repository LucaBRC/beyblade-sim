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
  render no fim da rodada, ignorada acima de 1,5 s de atraso: o anel de poses guarda 2,048 s) e o `Palco` ganhou `escurecer`, `luzDeBey` e `luzDoImpacto`.

