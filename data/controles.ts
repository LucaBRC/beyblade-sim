// claude---(controles-manuais)
// Os golpes manuais do modo Arcade (T3 do spec 2026-10-03-modo-arcade-design.md): Investida, Bloqueio e Desvio, com a barra de
// energia e a CPU do lado sem jogador. Só a batalha no modo Arcade usa (src/tools/controles/); o Realista e a física pura não têm golpes.
// Ponto de partida = os números do beyblade-arena (acervo/planos/inspiracao-arena-duracao-jogo.md §3, constants.ts MOVES) em SI:
// 1 unidade do arena ≈ 0,217 m (a parede dele tem raio 1,0; o BB-10 tem 0,18 m de raio de parede), 900 rad/s de giro de lançamento.
// O HP do simulador é o giro: "dano" é perda de giro (src/regras/arcade-jogo.ts). Os valores de partida moram em data/tuning/controles.ts.
// O triângulo Investida > Desvio > Bloqueio > Investida sai dos multiplicadores (ataque, defesa, devolve), sem tabela de quem ganha.
import { faixa, fonte } from '../src/content/autoria.ts';
import { arena } from './_controles-base.ts';
import golpes from './_controles-golpes.ts';
import defesa from './_controles-defesa.ts';

export default {
  ...golpes,
  ...defesa,
  cpu: {
    cadencia: faixa(0.12, 0.85, arena('ai.ts (decide a cada 0,85/0,35/0,12 s: novato, blader, campeão)', 'o blader: 0,35 s')),
    alcance: faixa(0.05, 0.3, arena('ai.ts (ataca quando o rival está perto)', 'escolha de design: ~2,6 diâmetros de roda; o arena decide em unidades dele')),
    perdendo: faixa(0.5, 1, arena('ai.ts (esquiva quando está perdendo)', 'perdendo = giro abaixo desta fração do giro do rival')),
    pBloqueio: faixa(0, 1, arena('ai.ts (contra-golpe ao golpe do rival)', 'contra a Investida: bloqueia com esta probabilidade, senão desvia')),
    erroLeitura: faixa(0, 0.5, arena('ai.ts (erra a leitura 45/18/3%)', 'o blader: 18% das decisões ficam sem ação')),
    // claude---(controles-manuais) a CPU joga golpes só com este toggle (ou com ?cpu= explícito): o dono testa a própria Investida sem ela
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'plano gameplay v2 (docs/superpowers/specs/2026-10-04-gameplay-v2-design.md §6); regra do dono: toggle em teste',
        '0 = a CPU não usa golpes (padrão), 1 = a CPU do 2P joga; vale ligado a partir de 0,5. ?cpu= na URL ignora o toggle'
      )
    ),
    // claude---(cpu-esperta) a CPU que joga o triângulo (cpu-esperta.ts): nível 0 = a de sempre
    nivel: faixa(
      0, 3,
      fonte(
        'design', 'plano gameplay v2 + brief cpu-esperta (04-10-2026); regra do dono: toggle em teste',
        '0 = a CPU de hoje (padrão); 1 fácil, 2 média, 3 difícil (arredonda para o inteiro mais perto)'
      )
    ),
    reacaoFacil: faixa(0.1, 1, arena('ai.ts (decide a cada 0,85 s: novato)', 'tempo de reação do fácil = o intervalo entre decisões, s')),
    reacaoMedio: faixa(0.1, 1, arena('ai.ts (decide a cada 0,35 s: blader)', 'tempo de reação do médio, s')),
    reacaoDificil: faixa(0.05, 1, arena('ai.ts (decide a cada 0,12 s: campeão)', 'tempo de reação do difícil, s')),
    erroFacil: faixa(0, 0.6, arena('ai.ts (erra a leitura 45/18/3%)', 'fácil: 45% das decisões ficam sem ação')),
    erroMedio: faixa(0, 0.6, arena('ai.ts (erra a leitura 45/18/3%)', 'médio: 18%')),
    erroDificil: faixa(0, 0.6, arena('ai.ts (erra a leitura 45/18/3%)', 'difícil: 3%')),
    velRapida: faixa(
      0.1, 2,
      fonte(
        'design', 'plano gameplay v2, brief cpu-esperta: Desvio quando o rival vem rápido',
        'velocidade horizontal do rival (m/s) a partir da qual ele "vem rápido"; abaixo do teto de 1,2 m/s do Desvio'
      )
    ),
    velLenta: faixa(
      0.02, 1,
      fonte(
        'design', 'plano gameplay v2, brief cpu-esperta: Investida quando o rival está lento', 'velocidade do rival (m/s) abaixo da qual ele está lento/exposto'
      )
    ),
    cedeS: faixa(1, 10, arena('escolha de design (03-10-2026)', 'o 2P é CPU enquanto ninguém aperta as teclas dele; apertou, a CPU cede este tempo')),
  },
};
