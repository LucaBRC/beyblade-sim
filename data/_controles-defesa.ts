// claude---(a1-colunas)
// Os golpes manuais, parte 2: Bloqueio, Desvio, o especial e a órbita (o resto está em data/controles.ts).
import { faixa, fonte } from '../src/content/autoria.ts';
import { arena, BL, DE } from './_controles-base.ts';

export default {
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
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste',
        '0 = desligado (padrão), 1 = ligado; vale ligado a partir de 0,5'
      )
    ),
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
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste',
        '0 = desligado (padrão), 1 = ligado; vale ligado a partir de 0,5'
      )
    ),
  },
  // claude---(batalha-ativa) proposta D (§2D): o Especial, uma Investida completa que gasta giro; toggle em teste
  especial: {
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta D; regra do dono: toggle em teste',
        '0 = sem Especial (padrão); 1 = a tecla P (Num 7) faz uma Investida completa que gasta giro. Precisa da Investida ligada; vale ligado a partir de 0,5'
      )
    ),
    giroMin: faixa(
      0.3, 1,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta D: só destrava com ≥ 60% do giro',
        'fração do giro de lançamento abaixo da qual o Especial não sai (senão mataria o jogador)'
      )
    ),
    custoGiro: faixa(
      0, 0.3,
      fonte('design', 'gameplay v2, batalha ativa, proposta D: gasta ~8% do giro', 'fração do giro tirada no impulso do Especial (a Investida gasta 1%)')
    ),
    preparacaoS: faixa(
      0.1, 1,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta D: preparação mais longa, 0,45 s', 's: o aviso do Especial (a mira trava, ou segue com as duas fases)'
      )
    ),
    tetoChoque: faixa(
      1, 10,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta D: teto do choque ×5', 'multiplica o teto de força do choque no par do Especial (a Investida usa 3)'
      )
    ),
    ataque: faixa(
      1, 3,
      fonte('design', 'gameplay v2, batalha ativa, proposta D: ataque 1,6', 'multiplica o ATK no dano do choque na estocada do Especial (a Investida: 1,3)')
    ),
  },
  // claude---(batalha-ativa) proposta C (§2C): Inclinar, o controle contínuo entre os golpes (sem barra); toggle em teste
  orbita: {
    ligado: faixa(0, 1, fonte('design', 'gameplay v2, batalha ativa, proposta C; regra do dono: toggle em teste', '0 = sem Inclinar (padrão); 1 = segurar uma tecla empurra o bey para o centro ou para a borda. Só age com algum golpe ligado (sem controlador não há teclas); vale ligado a partir de 0,5')),
    aceleracao: faixa(
      0.02, 0.6,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta C: ~0,15 m/s², sem anular o ímã do centro',
        'm/s²: o empurrão radial que soma com o resto; com o status por golpe, escala com o SPD'
      )
    ),
    cadaS: faixa(
      0.0025, 0.05,
      fonte(
        'design', 'gameplay v2, batalha ativa, proposta C: limite de taxa dos comandos (a fila é o replay)',
        's entre dois impulsos enquanto a tecla está segurada'
      )
    ),
  },
};
