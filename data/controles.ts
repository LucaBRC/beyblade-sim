// claude---(controles-manuais)
// Os golpes manuais do modo Arcade (T3 do spec 2026-10-03-modo-arcade-design.md): Investida, Bloqueio e Desvio, com a barra de
// energia e a CPU do lado sem jogador. Só a batalha no modo Arcade usa (src/tools/controles/); o Realista e a física pura não têm golpes.
// Ponto de partida = os números do beyblade-arena (acervo/planos/inspiracao-arena-duracao-jogo.md §3, constants.ts MOVES) em SI:
// 1 unidade do arena ≈ 0,217 m (a parede dele tem raio 1,0; o BB-10 tem 0,18 m de raio de parede), 900 rad/s de giro de lançamento.
// O HP do simulador é o giro: "dano" é perda de giro (src/regras/arcade-jogo.ts). Os valores de partida moram em data/tuning/controles.ts.
// O triângulo Investida > Desvio > Bloqueio > Investida sai dos multiplicadores (ataque, defesa, devolve), sem tabela de quem ganha.
import { faixa, fonte } from '../src/content/autoria.ts';

const arena = (onde: string, nota: string) => fonte('design', `beyblade-arena: ${onde}`, nota);
const IN = 'constants.ts MOVES.charge', BL = 'constants.ts MOVES.block', DE = 'constants.ts MOVES.dodge';

export default {
  barra: {
    inicial: faixa(0, 1, fonte('design', 'escolha de design (04-10-2026): o arena começa com a barra vazia', 'medido: as rodadas daqui acabam em 4–12 s e a Investida (custo 1,0) levaria 5 s com a barra vazia; com 0,5, Bloqueio e Desvio saem logo e a Investida aos 2,5 s')),
    enchePorSegundo: faixa(0.1, 0.4, arena('constants.ts METER_GAIN_PER_SECOND', '0,20 por s: sem batidas, a Investida (custo 1) sai a cada ~5 s')),
    // claude---(batalha-ativa) toggle em teste (arcade-ativo-resultado.md): a barra do arena começa vazia
    vazia: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa (04-10-2026): o arena começa com a barra vazia; regra do dono: toggle em teste', '0 = a barra começa em barra.inicial (padrão, 0,7); 1 = começa em 0 e a 1ª Investida sai aos ~3,3 s; vale ligado a partir de 0,5')),
    porBatida: faixa(0.05, 0.2, arena('constants.ts METER_GAIN_PER_HIT', '0,11 por batida, repartido pela parcela de agressor (o agressor ganha até 1,5×)')),
  },
  investida: {
    custo: faixa(0.5, 1, arena(IN, 'cost 1,0: a barra inteira')),
    // claude---(controles-manuais) a Investida em fases (plano v2 §6): preparação, estocada, recuperação
    duracao: faixa(0.3, 4, fonte('design', `${IN} (duration 2,2 s) + plano gameplay v2 §6`, 'a ESTOCADA: o teto de tempo da janela; ela acaba antes se a 1ª sequência de choque terminar. Sem contato até o teto = errou. 0,7 s: o impulso de 0,25 m/s cruza ~0,18 m')),
    preparacaoS: faixa(0.1, 0.5, fonte('design', 'plano gameplay v2 §6: preparação ~0,25 s', 'o bey avisa e a mira trava no começo; sem golpe nem impulso nesse tempo')),
    recuperacaoS: faixa(0.2, 1.5, fonte('design', 'plano gameplay v2 §6: recuperação ~0,6 s', 'depois de acertar: sem golpe novo, solto (atrito e defesa menores)')),
    recuperacaoErroS: faixa(0.3, 2.5, fonte('design', 'plano gameplay v2 §6: errar deixa o bey exposto', 'depois de errar (nenhum contato na estocada): recuperação mais longa')),
    recuperacaoAtrito: faixa(0.2, 1, fonte('design', 'plano gameplay v2 §6: recuperação solta', 'multiplica o atrito de translação da ponta na recuperação: <1 = o bey escorrega')),
    recuperacaoDefesa: faixa(0.4, 1, fonte('design', 'plano gameplay v2 §6: o arena dá defesa 0,8 a quem investe', 'a defesa na recuperação depois de acertar (a exposição saiu da estocada, que fica em 1,0)')),
    recuperacaoErroDefesa: faixa(0.3, 1, fonte('design', 'plano gameplay v2 §6: errar deixa o bey exposto', 'a defesa na recuperação depois de errar: menor que a de quem acertou')),
    impulso: faixa(0.1, 0.8, arena(IN, 'speedKick 1,15 u/s × 0,217 m/u ≈ 0,25 m/s, na direção da interceptação (a estocada)')),
    custoGiro: faixa(0, 0.05, arena(IN, 'spinDrain 4/s por 2,2 s de 900 rad/s ≈ 1%')),
    ataque: faixa(1, 2, arena(IN, 'attack 1,45')),
    // claude---(golpes-patch) o teto de força do choque arcade (45 N) limitava o J da estocada a ~0,021 N·s e apagava a Investida (medida de 04-10)
    tetoChoque: faixa(1, 6, fonte('design', 'gameplay v2, patch dos golpes (04-10-2026): o dono não via a Investida fazer nada', 'multiplica o teto de força do choque arcade nos pares de quem está na estocada; 1 = o teto de sempre')),
    defesa: faixa(0.4, 1, arena(IN, 'defense 0,8: quem investe se expõe')),
    // claude---(investida-guiada) pedido do dono (04-10-2026): "Investida teleguiada"; toggle em teste, desligado por padrão
    teleguiada: faixa(0, 1, fonte('design', 'gameplay v2, investida teleguiada (pedido do dono, 04-10-2026): a estocada segue o rival; regra do dono: toggle em teste', '0 = a estocada em linha reta de sempre (padrão), 1 = guiada até o 1º contato; vale ligado a partir de 0,5')),
    guiaCadaS: faixa(0.0025, 0.05, fonte('design', 'gameplay v2, investida teleguiada: um impulso de correção a cada tanto, não por tick (a fila de comandos é o replay)', 's entre dois impulsos da guia')),
    guiaAceleracao: faixa(0, 30, fonte('design', 'gameplay v2, investida teleguiada: limite para o Desvio ainda escapar', 'm/s²: o |Δv| de cada impulso da guia é no máximo isto × guiaCadaS; a guia só vira a velocidade (e repõe até o impulso), nunca acelera além dela')),
    // claude---(batalha-ativa) proposta A (arcade-ativo-resultado.md §2A): a Investida em duas fases; toggle em teste, desligado
    duasFases: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta A; regra do dono: toggle em teste', '0 = a mira trava no pedido (padrão); 1 = a preparação segue o rival e só trava nos últimos travaS s; um toque (tecla A) corrige a estocada se o rival saiu do cone. Com a teleguiada ligada o toque fica desligado; vale ligado a partir de 0,5')),
    travaS: faixa(0.02, 0.25, fonte('design', 'gameplay v2, batalha ativa, proposta A: a mira trava 0,08 s antes da estocada', 's: o aviso final em que o rival lê a reta; ≤ preparacaoS')),
    coneCos: faixa(0.5, 1, fonte('design', 'gameplay v2, batalha ativa, proposta A: cone de ±15° da mira', 'cosseno do semiângulo: rival fora do cone (cos menor) pode ser corrigido pelo toque; cos 15° = 0,966 (constante, sem trigonometria no laço)')),
    toqueCusto: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta A: o toque gasta 0,15 da barra', 'barra gasta no toque (um por estocada)')),
    toqueSen: faixa(0.05, 0.7, fonte('design', 'gameplay v2, batalha ativa, proposta A: o toque gira a direção até 20°', 'seno do giro máximo do toque: sen 20° = 0,342 (o cosseno sai da raiz)')),
    // claude---(batalha-ativa) §3: os status mexem em tempo e alcance, não em dano
    statusGolpe: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, §3 dos status por golpe; regra do dono: toggle em teste', '0 = o golpe sai igual para todo bey (padrão); 1 = o impulso da Investida escala com o ATK e a preparação com o SPD; vale ligado a partir de 0,5')),
    statusK: faixa(0, 0.25, fonte('design', 'gameplay v2, batalha ativa, §3: k pequeno (≤ 0,25), a curva M do dano já comprime', 'escala 1 + k·(ATK − 1), ATK preso em 0,7–1,5: com k 0,25, ±12,5% no impulso')),
    statusPrepS: faixa(0, 0.1, fonte('design', 'gameplay v2, batalha ativa, §3: SPD encurta a preparação até 0,06 s', 's: SPD 1,5 encurta a preparação disto, SPD 0,7 alonga (linear, preso em 0,7–1,5); SPD só existe com o modelo dos status (arcade.statusModelo > 0), senão 1')),
    previsao: faixa(0, 0.6, arena('constants.ts SEEK (previsão da interceptação)', 'prevê até 0,3 s do movimento do rival')),
    puxada: faixa(0, 1, arena('constants.ts SEEK (puxada para o ponto de interceptação)', '55% para o ponto previsto, o resto para o rival')),
    // claude---(gameplay-v2) toggle do dono (04-10-2026): função nova entra desligada e só vira padrão quando ele aprovar
    ligado: faixa(0, 1, fonte('design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste', '0 = desligado (padrão), 1 = ligado; vale ligado a partir de 0,5')),
  },
  bloqueio: {
    custo: faixa(0.3, 1, arena(BL, 'cost 0,65')),
    duracao: faixa(1, 3, arena(BL, 'duration 2,0 s')),
    custoGiro: faixa(0, 0.1, arena(BL, 'spinDrain 19/s por 2 s de 900 rad/s ≈ 4%')),
    ataque: faixa(0.1, 1, arena(BL, 'attack 0,35')),
    defesa: faixa(1, 4, arena(BL, 'defense 2,4')),
    coice: faixa(0.1, 1, arena(BL, 'knockback 0,35: o Δv horizontal que o choque dá ao bey que bloqueia')),
    atrito: faixa(1, 4, arena(BL, 'friction 2,2: o bey se planta (multiplica o atrito de translação da ponta)')),
    devolve: faixa(0, 3, arena(BL, 'reflect 1,35 do dano absorvido, na parcela em que o agressor vinha para cima')),
    perfeitoS: faixa(0.1, 0.6, arena('constants.ts PERFECT_BLOCK_WINDOW', 'o choque em até 0,3 s do começo é o bloqueio perfeito')),
    perfeitoMult: faixa(1, 4, arena('constants.ts PERFECT_BLOCK_REFLECT_MULT', '×2,2 na devolução')),
    // claude---(gameplay-v2) plano aprovado pelo dono (04-10-2026): só a Investida no começo; o Bloqueio volta quando ela passar no teste do jogador
    ligado: faixa(0, 1, fonte('design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste', '0 = desligado (padrão), 1 = ligado; vale ligado a partir de 0,5')),
  },
  desvio: {
    custo: faixa(0.2, 1, arena(DE, 'cost 0,45')),
    duracao: faixa(0.8, 3, arena(DE, 'duration 1,6 s')),
    impulso: faixa(0.1, 0.8, arena(DE, 'speedKick 1,6 u/s × 0,217 m/u ≈ 0,35 m/s, para longe do rival')),
    velocidadeMax: faixa(0.4, 1.5, arena(DE, 'teto de 3,6 u/s ≈ 0,78 m/s depois do impulso')),
    afastar: faixa(0, 1, arena(DE, '60% do impulso para longe do rival')),
    bordaFracao: faixa(0.5, 0.95, arena(DE, 'passando de r 0,72 (da parede), o impulso puxa para o centro: fração do raio de fora')),
    puxadaCentro: faixa(0, 1, arena(DE, '55% do impulso para o centro perto da borda')),
    ataque: faixa(0.1, 1, arena(DE, 'attack 0,4')),
    defesa: faixa(1, 4, arena(DE, 'defense 2,0')),
    coice: faixa(0.5, 2, arena(DE, 'knockback 1,1')),
    atrito: faixa(0.2, 1, arena(DE, 'friction 0,45: o bey fica solto')),
    giroPonta: faixa(0.2, 1, arena(DE, 'spinRetention 2,0: a ponta gasta metade do giro (fração que fica: 0,5)')),
    // claude---(gameplay-v2) só a Investida no começo (como o Bloqueio)
    ligado: faixa(0, 1, fonte('design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste', '0 = desligado (padrão), 1 = ligado; vale ligado a partir de 0,5')),
  },
  // claude---(batalha-ativa) proposta D (§2D): o Especial, uma Investida completa que gasta giro; toggle em teste
  especial: {
    ligado: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta D; regra do dono: toggle em teste', '0 = sem Especial (padrão); 1 = a tecla P (Num 7) faz uma Investida completa que gasta giro. Precisa da Investida ligada; vale ligado a partir de 0,5')),
    giroMin: faixa(0.3, 1, fonte('design', 'gameplay v2, batalha ativa, proposta D: só destrava com ≥ 60% do giro', 'fração do giro de lançamento abaixo da qual o Especial não sai (senão mataria o jogador)')),
    custoGiro: faixa(0, 0.3, fonte('design', 'gameplay v2, batalha ativa, proposta D: gasta ~8% do giro', 'fração do giro tirada no impulso do Especial (a Investida gasta 1%)')),
    preparacaoS: faixa(0.1, 1, fonte('design', 'gameplay v2, batalha ativa, proposta D: preparação mais longa, 0,45 s', 's: o aviso do Especial (a mira trava, ou segue com as duas fases)')),
    tetoChoque: faixa(1, 10, fonte('design', 'gameplay v2, batalha ativa, proposta D: teto do choque ×5', 'multiplica o teto de força do choque no par do Especial (a Investida usa 3)')),
    ataque: faixa(1, 3, fonte('design', 'gameplay v2, batalha ativa, proposta D: ataque 1,6', 'multiplica o ATK no dano do choque na estocada do Especial (a Investida: 1,3)')),
  },
  // claude---(batalha-ativa) proposta C (§2C): Inclinar, o controle contínuo entre os golpes (sem barra); toggle em teste
  orbita: {
    ligado: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta C; regra do dono: toggle em teste', '0 = sem Inclinar (padrão); 1 = segurar uma tecla empurra o bey para o centro ou para a borda. Só age com algum golpe ligado (sem controlador não há teclas); vale ligado a partir de 0,5')),
    aceleracao: faixa(0.02, 0.6, fonte('design', 'gameplay v2, batalha ativa, proposta C: ~0,15 m/s², sem anular o ímã do centro', 'm/s²: o empurrão radial que soma com o resto; com o status por golpe, escala com o SPD')),
    cadaS: faixa(0.0025, 0.05, fonte('design', 'gameplay v2, batalha ativa, proposta C: limite de taxa dos comandos (a fila é o replay)', 's entre dois impulsos enquanto a tecla está segurada')),
  },
  cpu: {
    cadencia: faixa(0.12, 0.85, arena('ai.ts (decide a cada 0,85/0,35/0,12 s: novato, blader, campeão)', 'o blader: 0,35 s')),
    alcance: faixa(0.05, 0.3, arena('ai.ts (ataca quando o rival está perto)', 'escolha de design: ~2,6 diâmetros de roda; o arena decide em unidades dele')),
    perdendo: faixa(0.5, 1, arena('ai.ts (esquiva quando está perdendo)', 'perdendo = giro abaixo desta fração do giro do rival')),
    pBloqueio: faixa(0, 1, arena('ai.ts (contra-golpe ao golpe do rival)', 'contra a Investida: bloqueia com esta probabilidade, senão desvia')),
    erroLeitura: faixa(0, 0.5, arena('ai.ts (erra a leitura 45/18/3%)', 'o blader: 18% das decisões ficam sem ação')),
    // claude---(controles-manuais) a CPU joga golpes só com este toggle (ou com ?cpu= explícito): o dono testa a própria Investida sem ela
    ligado: faixa(0, 1, fonte('design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste', '0 = a CPU não usa golpes (padrão), 1 = a CPU do 2P joga; vale ligado a partir de 0,5. ?cpu= na URL ignora o toggle')),
    // claude---(cpu-esperta) a CPU que joga o triângulo (cpu-esperta.ts): nível 0 = a de sempre
    nivel: faixa(0, 3, fonte('design', 'plano gameplay v2 + brief cpu-esperta (04-10-2026); regra do dono: toggle em teste', '0 = a CPU de hoje (padrão); 1 fácil, 2 média, 3 difícil (arredonda para o inteiro mais perto)')),
    reacaoFacil: faixa(0.1, 1, arena('ai.ts (decide a cada 0,85 s: novato)', 'tempo de reação do fácil = o intervalo entre decisões, s')),
    reacaoMedio: faixa(0.1, 1, arena('ai.ts (decide a cada 0,35 s: blader)', 'tempo de reação do médio, s')),
    reacaoDificil: faixa(0.05, 1, arena('ai.ts (decide a cada 0,12 s: campeão)', 'tempo de reação do difícil, s')),
    erroFacil: faixa(0, 0.6, arena('ai.ts (erra a leitura 45/18/3%)', 'fácil: 45% das decisões ficam sem ação')),
    erroMedio: faixa(0, 0.6, arena('ai.ts (erra a leitura 45/18/3%)', 'médio: 18%')),
    erroDificil: faixa(0, 0.6, arena('ai.ts (erra a leitura 45/18/3%)', 'difícil: 3%')),
    velRapida: faixa(0.1, 2, fonte('design', 'plano gameplay v2, brief cpu-esperta: Desvio quando o rival vem rápido', 'velocidade horizontal do rival (m/s) a partir da qual ele "vem rápido"; abaixo do teto de 1,2 m/s do Desvio')),
    velLenta: faixa(0.02, 1, fonte('design', 'plano gameplay v2, brief cpu-esperta: Investida quando o rival está lento', 'velocidade do rival (m/s) abaixo da qual ele está lento/exposto')),
    cedeS: faixa(1, 10, arena('escolha de design (03-10-2026)', 'o 2P é CPU enquanto ninguém aperta as teclas dele; apertou, a CPU cede este tempo')),
  },
};
