// claude---(a1-colunas)
// Camada arcade, parte 3: ímã do centro, status, equilíbrio de massa e triângulo de tipos (o resto está em data/arcade.ts).
import { faixa, fonte } from '../src/content/autoria.ts';

export default {
  // claude---(ima-centro) "ímã do centro" (queixa do dono em 04-10-2026: "L drago destroy vs fusion hades 973229 (BB-10). o L drago
  // sempre está girando com tudo pra fora do stadium. e aquilo lá do imã não está funcionando direito"). Só a batalha aplica
  // (src/regras/arcade-ima.ts); DESLIGADO por padrão (regra dele, 04-10-2026: função nova só vira padrão depois que ele aprovar).
  // a = aceleracao · s² · (1 + v_t/vReferencia), s = (r/R − inicio)/(1 − inicio) em [0, 1], R = raio de fora do estádio.
  imaCentro: {
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'arcade: liga o ímã do centro (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar',
        'toggle: desligado, o jogo é o de antes (mesmos hashes)'
      )
    ),
    // m/s²: puxão para o centro na parede com v_t = 0. O ímã bey × bey de hoje (atracao.forca = 0,02 N) dá ~0,5 m/s² e não
    // segura nada: o L-Drago de ponta plana corre colado na borda (r 136–146 mm) a 1,4–1,9 m/s, curva que pede v²/r ≈ 14 m/s².
    aceleracao: faixa(
      0, 40,
      fonte(
        'design', 'arcade: o puxão para o centro na parede (queixa dele em 04-10-2026)',
        'medida na semente 973229 (L-Drago Destroy F:S × Fusion Hades): v 1,4–1,9 m/s a r 136–146 mm'
      )
    ),
    // fração do raio de fora do estádio (arena.raioFora, BB-10: 185 mm) abaixo da qual não há força: o meio da arena fica livre.
    inicio: faixa(0.3, 0.9, fonte('design', 'arcade: onde o ímã começa, fração do raio do estádio', 'o L-Drago corre a 0,74–0,79 do raio de fora (BB-10)')),
    // m/s: velocidade tangencial que dobra a força (o que segura o bey correndo na borda sem frear quem está no meio).
    vReferencia: faixa(0.3, 3, fonte('design', 'arcade: a força cresce com a velocidade em volta do centro', 'o L-Drago corre a 1,4–1,9 m/s na borda')),
  },
  // claude---(arcade-status) TOGGLE em teste (04-10-2026), desligado: o modelo dos status ATK/DEF/STA/SPD (src/regras/arcade-status.ts). 0 = hoje; 1 = razão
  // ATK/DEF contada uma vez (dano e recuo), STA só pelo ajuste do dono; 2 = parcela do impulso 2·ATK/(ATK+DEF), STA = a vida em s, ATK sem o termo da ponta. Em
  // 1 e 2 o SPD (da ponta) liga a marcha. 3 e 4 existem só no documento.
  status: {
    modelo: faixa(
      0, 2, fonte('design', 'toggle em teste (04-10-2026): 0 = hoje; 1 e 2 = os protótipos dos status', 'medida: docs/agentes/nuvem/arcade-status-resultado.md')
    ),
    // claude---(balanceamento-diag) TOGGLE em teste, desligado (0): handicap de massa no dano, f = 1 + β·(m_i − m_j)/(m_i + m_j)
    // (src/regras/arcade-handicap.ts)
    handicapMassa: faixa(
      0, 4,
      fonte(
        'design', 'toggle em teste (04-10-2026): 0 = hoje; β > 0 faz o bey leve tomar menos dano de giro e o pesado mais',
        'medida: docs/agentes/nuvem/balanceamento-diag-resultado.md'
      )
    ),
  },
  // claude---(balanceamento-v3) TOGGLE em teste, desligado (0): equilibrio de massa no choque (src/regras/arcade-equilibrio.ts); o leve toma menos recuo e
  // menos inclinação, o pesado mais (por massa e |L|, sem nome de bey)
  equilibrio: { recuo: faixa(
    0, 4,
    fonte(
      'design', 'toggle em teste (04-10-2026): β do Δv horizontal do choque, f = 1 + β·(m_i − m_j)/(m_i + m_j); 0 = hoje',
      'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md'
    )
  ),
    inclinacao: faixa(
      0, 4,
      fonte(
        'design', 'toggle em teste (04-10-2026): β do ΔL horizontal do choque, g = 1 + β·(|L_i| − |L_j|)/(|L_i| + |L_j|); 0 = hoje',
        'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md'
      )
    ),
    elastico: faixa(
      0, 50,
      fonte(
        'design', 'toggle em teste (04-10-2026): κ (1/s) do teto de vantagem: quem passa do teto de giro sobre o outro perde giro; 0 = hoje',
        'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md'
      )
    ),
    tetoElastico: faixa(
      0, 1, fonte('design', 'fração acima do giro médio dos outros a partir da qual o elástico age', 'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md')
    ) },
  // claude---(triangulo-tipos) TOGGLE em teste (04-10-2026), desligado: o dano de giro cresce com a velocidade com que o atacante vinha (arcade-triangulo.ts):
  // ×(1 + ganho·min(2, v/vReferencia)). Medida: docs/agentes/nuvem/triangulo-tipos-resultado.md
  triangulo: { ligado: faixa(
    0, 1,
    fonte(
      'design', 'toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = o triângulo ataque > stamina > defesa > ataque',
      'toggle: desligado, o jogo é o de antes (mesmos hashes)'
    )
  ),
    ganho: faixa(
      0, 4,
      fonte(
        'design', 'triângulo: quanto a velocidade de aproximação soma no dano de giro (0 = nada)', 'medida: docs/agentes/nuvem/triangulo-tipos-resultado.md'
      )
    ),
    vReferencia: faixa(0.2, 2, fonte('design', 'triângulo: m/s de aproximação que somam `ganho` no dano', 'o L-Drago corre a 0,9–1,9 m/s; Storm RF 0,7 m/s')),
    // claude---(triangulo-tipos-2) duas regras novas, chaves próprias (0 = desligada, hash e replays iguais; arcade-pressao.ts): pressão = choques repetidos
    // furam a DEF; desgaste = contato lento/raso tira giro pela DEF própria
    pressao: faixa(
      0, 2,
      fonte(
        'design', 'triângulo: ganho do dano por choque recente tomado (×(1 + ganho·choques na janela, até 3)); 0 = desligada',
        'medida: docs/agentes/nuvem/triangulo-tipos-2-resultado.md'
      )
    ),
    janela: faixa(0.3, 4, fonte('design', 'triângulo: s em que um choque tomado ainda conta na pressão', 'choques do Arcade se repetem em ~1 s')),
    desgaste: faixa(
      0, 1,
      fonte(
        'design', 'triângulo: fração do dano de giro que o contato lento tira de cada lado × DEF própria; 0 = desligada',
        'medida: docs/agentes/nuvem/triangulo-tipos-2-resultado.md'
      )
    ),
    },
};
