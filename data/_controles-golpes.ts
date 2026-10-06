// claude---(a1-colunas)
// Os golpes manuais, parte 1: a barra de energia e a Investida (o resto está em data/controles.ts).
import { faixa, fonte } from '../src/content/autoria.ts';
import { arena, IN } from './_controles-base.ts';

export default {
  barra: {
    inicial: faixa(0, 1, fonte('design', 'escolha de design (04-10-2026): o arena começa com a barra vazia', 'medido: as rodadas daqui acabam em 4–12 s e a Investida (custo 1,0) levaria 5 s com a barra vazia; com 0,5, Bloqueio e Desvio saem logo e a Investida aos 2,5 s')),
    enchePorSegundo: faixa(0.1, 0.4, arena('constants.ts METER_GAIN_PER_SECOND', '0,20 por s: sem batidas, a Investida (custo 1) sai a cada ~5 s')),
    // claude---(batalha-ativa) toggle em teste (arcade-ativo-resultado.md): a barra do arena começa vazia
    vazia: faixa(
      0, 1,
      fonte(
        'design', 'gameplay v2, batalha ativa (04-10-2026): o arena começa com a barra vazia; regra do dono: toggle em teste',
        '0 = a barra começa em barra.inicial (padrão, 0,7); 1 = começa em 0 e a 1ª Investida sai aos ~3,3 s; vale ligado a partir de 0,5'
      )
    ),
    porBatida: faixa(0.05, 0.2, arena('constants.ts METER_GAIN_PER_HIT', '0,11 por batida, repartido pela parcela de agressor (o agressor ganha até 1,5×)')),
  },
  investida: {
    custo: faixa(0.5, 1, arena(IN, 'cost 1,0: a barra inteira')),
    // claude---(controles-manuais) a Investida em fases (plano v2 §6): preparação, estocada, recuperação
    duracao: faixa(0.3, 4, fonte('design', `${IN} (duration 2,2 s) + plano gameplay v2 §6`, 'a ESTOCADA: o teto de tempo da janela; ela acaba antes se a 1ª sequência de choque terminar. Sem contato até o teto = errou. 0,7 s: o impulso de 0,25 m/s cruza ~0,18 m')),
    preparacaoS: faixa(
      0.1, 0.5, fonte('design', 'plano gameplay v2 §6: preparação ~0,25 s', 'o bey avisa e a mira trava no começo; sem golpe nem impulso nesse tempo')
    ),
    recuperacaoS: faixa(
      0.2, 1.5, fonte('design', 'plano gameplay v2 §6: recuperação ~0,6 s', 'depois de acertar: sem golpe novo, solto (atrito e defesa menores)')
    ),
    recuperacaoErroS: faixa(
      0.3, 2.5, fonte('design', 'plano gameplay v2 §6: errar deixa o bey exposto', 'depois de errar (nenhum contato na estocada): recuperação mais longa')
    ),
    recuperacaoAtrito: faixa(
      0.2, 1, fonte('design', 'plano gameplay v2 §6: recuperação solta', 'multiplica o atrito de translação da ponta na recuperação: <1 = o bey escorrega')
    ),
    recuperacaoDefesa: faixa(
      0.4, 1,
      fonte(
        'design', 'plano gameplay v2 §6: o arena dá defesa 0,8 a quem investe',
        'a defesa na recuperação depois de acertar (a exposição saiu da estocada, que fica em 1,0)'
      )
    ),
    recuperacaoErroDefesa: faixa(
      0.3, 1, fonte('design', 'plano gameplay v2 §6: errar deixa o bey exposto', 'a defesa na recuperação depois de errar: menor que a de quem acertou')
    ),
    impulso: faixa(0.1, 0.8, arena(IN, 'speedKick 1,15 u/s × 0,217 m/u ≈ 0,25 m/s, na direção da interceptação (a estocada)')),
    custoGiro: faixa(0, 0.05, arena(IN, 'spinDrain 4/s por 2,2 s de 900 rad/s ≈ 1%')),
    ataque: faixa(1, 2, arena(IN, 'attack 1,45')),
    // claude---(golpes-patch) o teto de força do choque arcade (45 N) limitava o J da estocada a ~0,021 N·s e apagava a Investida (medida de 04-10)
    tetoChoque: faixa(
      1, 6,
      fonte(
        'design', 'gameplay v2, patch dos golpes (04-10-2026): o dono não via a Investida fazer nada',
        'multiplica o teto de força do choque arcade nos pares de quem está na estocada; 1 = o teto de sempre'
      )
    ),
    defesa: faixa(0.4, 1, arena(IN, 'defense 0,8: quem investe se expõe')),
    // claude---(investida-guiada) pedido do dono (04-10-2026): "Investida teleguiada"; toggle em teste, desligado por padrão
    teleguiada: faixa(
      0, 1,
      fonte(
        'design', 'gameplay v2, investida teleguiada (pedido do dono, 04-10-2026): a estocada segue o rival; regra do dono: toggle em teste',
        '0 = a estocada em linha reta de sempre (padrão), 1 = guiada até o 1º contato; vale ligado a partir de 0,5'
      )
    ),
    guiaCadaS: faixa(
      0.0025, 0.05,
      fonte(
        'design', 'gameplay v2, investida teleguiada: um impulso de correção a cada tanto, não por tick (a fila de comandos é o replay)',
        's entre dois impulsos da guia'
      )
    ),
    guiaAceleracao: faixa(
      0, 30,
      fonte(
        'design', 'gameplay v2, investida teleguiada: limite para o Desvio ainda escapar',
        'm/s²: o |Δv| de cada impulso da guia é no máximo isto × guiaCadaS; a guia só vira a velocidade (e repõe até o impulso), nunca acelera além dela'
      )
    ),
    // claude---(batalha-ativa) proposta A (arcade-ativo-resultado.md §2A): a Investida em duas fases; toggle em teste, desligado
    duasFases: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta A; regra do dono: toggle em teste', '0 = a mira trava no pedido (padrão); 1 = a preparação segue o rival e só trava nos últimos travaS s; um toque (tecla A) corrige a estocada se o rival saiu do cone. Com a teleguiada ligada o toque fica desligado; vale ligado a partir de 0,5')),
    travaS: faixa(
      0.02, 0.25,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta A: a mira trava 0,08 s antes da estocada', 's: o aviso final em que o rival lê a reta; ≤ preparacaoS'
      )
    ),
    coneCos: faixa(
      0.5, 1,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta A: cone de ±15° da mira',
        'cosseno do semiângulo: rival fora do cone (cos menor) pode ser corrigido pelo toque; cos 15° = 0,966 (constante, sem trigonometria no laço)'
      )
    ),
    toqueCusto: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta A: o toque gasta 0,15 da barra', 'barra gasta no toque (um por estocada)')),
    toqueSen: faixa(
      0.05, 0.7,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta A: o toque gira a direção até 20°',
        'seno do giro máximo do toque: sen 20° = 0,342 (o cosseno sai da raiz)'
      )
    ),
    // claude---(batalha-ativa) §3: os status mexem em tempo e alcance, não em dano
    statusGolpe: faixa(
      0, 1,
      fonte(
        'design', 'gameplay v2, batalha ativa, §3 dos status por golpe; regra do dono: toggle em teste',
        '0 = o golpe sai igual para todo bey (padrão); 1 = o impulso da Investida escala com o ATK e a preparação com o SPD; vale ligado a partir de 0,5'
      )
    ),
    statusK: faixa(
      0, 0.25,
      fonte(
        'design', 'gameplay v2, batalha ativa, §3: k pequeno (≤ 0,25), a curva M do dano já comprime',
        'escala 1 + k·(ATK − 1), ATK preso em 0,7–1,5: com k 0,25, ±12,5% no impulso'
      )
    ),
    statusPrepS: faixa(0, 0.1, fonte('design', 'gameplay v2, batalha ativa, §3: SPD encurta a preparação até 0,06 s', 's: SPD 1,5 encurta a preparação disto, SPD 0,7 alonga (linear, preso em 0,7–1,5); SPD só existe com o modelo dos status (arcade.statusModelo > 0), senão 1')),
    previsao: faixa(0, 0.6, arena('constants.ts SEEK (previsão da interceptação)', 'prevê até 0,3 s do movimento do rival')),
    puxada: faixa(0, 1, arena('constants.ts SEEK (puxada para o ponto de interceptação)', '55% para o ponto previsto, o resto para o rival')),
    // claude---(gameplay-v2) toggle do dono (04-10-2026): função nova entra desligada e só vira padrão quando ele aprovar
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste',
        '0 = desligado (padrão), 1 = ligado; vale ligado a partir de 0,5'
      )
    ),
  },
};
