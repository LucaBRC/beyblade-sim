// claude---(a1-colunas)
// Camada arcade, parte 5: os atributos ATK/DEF/STA (o resto está em data/arcade.ts).
import { faixa, fonte } from '../src/content/autoria.ts';

// claude---(atributos-tipo) valor de design congelado: faixa degenerada (min = max), que o esquema exige para a fonte `design`; sem tuning, sem slider
const fixo = (x: number, f: ReturnType<typeof fonte>) => faixa(x, x, f);

export default {
  // claude---(atributos-v3) ATK/DEF/STA: modelo 0 mantém as âncoras antigas; modelo 1 usa notas 0–10 das peças.
  atributos: {
    modelo: faixa(0, 1, fonte('design', 'atributos v3: 0 = atual; 1 = notas das peças e aplicação corrigida')), // claude---(atributos-v3)
    notaK: faixa(0, 0.18, fonte('design', 'v3: mult = 1 + (nota - 5) × k; padrão 0,1, faixa mantém mult positivo')), // claude---(atributos-v3)
    // claude---(coice-v3)
    coice: faixa(0, 2, fonte('design', 'v3: intensidade do empurrão por ATK/DEF (ρ = 2·ATK/(ATK+DEF) em 1 + k·(ρ − 1)); 0 = desligado, só o empurrão físico')),
    // claude---(coice-base) ganho base do coice de todo choque bey × bey, uma vez por impacto (src/regras/arcade-coice.ts); 1 = desligado = o de hoje
    coiceBase: faixa(
      1, 5, fonte('design', 'v3: ganho base g do coice: fator = clamp(g + k·(ρ − 1), max(0,5; g − 1), g + 1) no 1º passo do impacto; 1 = desligado')
    ),
    coiceRearme: faixa(1, 60, fonte('design', 'v3: passos sem impulso para o par rearmar o coice base (6 passos = 3 ms a 2 kHz)')),
    coiceVmin: faixa(0, 3, fonte('design', 'v3: aproximação mínima (m/s) para o coice base disparar; abaixo, o contato não conta como impacto')),
    // claude---(atributos-tipo) FÓRMULA NOVA (opção A do plano de gameplay v2, §5; decisão do dono em 04-10-2026), atrás do toggle
    // `formulaTipo` (0 = a fórmula de hoje, o padrão; 1 = a nova, só depois do dono testar e aprovar): atributo = base do tipo
    // oficial + amplitude · tanh((bruto − mediana)/escala), preso em [presaMin, presaMax]. Os brutos são os mesmos da fórmula
    // de hoje. Bases, amplitude, faixa e âncoras são valores fixos (`fixo`, faixa de largura zero): sem tuning nem slider.
    formulaTipo: faixa(
      0, 1,
      fonte(
        'design', 'arcade: liga a fórmula de atributos por tipo (base do tipo + tanh das peças); 0 = a de hoje',
        'toggle do dono, 04-10-2026: desligado até ele aprovar'
      )
    ),
    amplitude: fixo(
      0.2,
      fonte(
        'design', 'arcade: quanto as peças movem o atributo em volta da base do tipo (a tanh vai a ±1)',
        'decisão do dono 04-10-2026, plano gameplay v2 §5 opção A'
      )
    ),
    presaMin: fixo(0.7, fonte('design', 'arcade: o menor atributo da fórmula por tipo', 'decisão do dono 04-10-2026: faixa 0,70–1,50')),
    presaMax: fixo(1.5, fonte('design', 'arcade: o maior atributo da fórmula por tipo', 'decisão do dono 04-10-2026: faixa 0,70–1,50')),
    baseAtaqueAtk: fixo(1.3, fonte('design', 'arcade: base do tipo ataque', 'decisão do dono 04-10-2026')),
    baseAtaqueDef: fixo(0.95, fonte('design', 'arcade: base do tipo ataque', 'decisão do dono 04-10-2026')),
    baseAtaqueSta: fixo(0.9, fonte('design', 'arcade: base do tipo ataque', 'decisão do dono 04-10-2026')),
    baseDefesaAtk: fixo(0.9, fonte('design', 'arcade: base do tipo defesa', 'decisão do dono 04-10-2026')),
    baseDefesaDef: fixo(1.3, fonte('design', 'arcade: base do tipo defesa', 'decisão do dono 04-10-2026')),
    baseDefesaSta: fixo(0.95, fonte('design', 'arcade: base do tipo defesa', 'decisão do dono 04-10-2026')),
    baseStaminaAtk: fixo(0.95, fonte('design', 'arcade: base do tipo stamina', 'decisão do dono 04-10-2026')),
    baseStaminaDef: fixo(0.9, fonte('design', 'arcade: base do tipo stamina', 'decisão do dono 04-10-2026')),
    baseStaminaSta: fixo(1.3, fonte('design', 'arcade: base do tipo stamina', 'decisão do dono 04-10-2026')),
    baseEquilibrioAtk: fixo(1.05, fonte('design', 'arcade: base do tipo equilíbrio', 'decisão do dono 04-10-2026')),
    baseEquilibrioDef: fixo(1.05, fonte('design', 'arcade: base do tipo equilíbrio', 'decisão do dono 04-10-2026')),
    baseEquilibrioSta: fixo(1.05, fonte('design', 'arcade: base do tipo equilíbrio', 'decisão do dono 04-10-2026')),
    // Âncoras CONGELADAS do catálogo de 46 beys em 04-10-2026 (npm run arcade:ancoras). Beys novos não as mudam; para renormalizar, rode o script e cole.
    medianaAtk: fixo(0.7521, fonte('design', 'arcade: a mediana do ATK bruto, catálogo de 46 beys, 04-10-2026')),
    escalaAtk: fixo(0.4135, fonte('design', 'arcade: a escala (IQR/1,349) do ATK bruto, catálogo de 46 beys, 04-10-2026')),
    medianaDef: fixo(1.1338, fonte('design', 'arcade: a mediana do DEF bruto, catálogo de 46 beys, 04-10-2026')),
    escalaDef: fixo(0.3044, fonte('design', 'arcade: a escala (IQR/1,349) do DEF bruto, catálogo de 46 beys, 04-10-2026')),
    medianaSta: fixo(33.0682, fonte('design', 'arcade: a mediana do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026')),
    escalaSta: fixo(4.7025, fonte('design', 'arcade: a escala (IQR/1,349) do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026')),
    pisoAtributo: faixa(0.5, 0.8, fonte('design', 'arcade: o menor atributo', 'faixa legível 0,6–1,6')),
    tetoAtributo: faixa(1.4, 2, fonte('design', 'arcade: o maior atributo', 'faixa legível 0,6–1,6')),
    empurraoTipo: faixa(
      0, 0.3,
      fonte('design', 'arcade: o tipo oficial (Beywiki) soma isto no atributo dele (equilíbrio: um terço em cada)', 'empurrão pequeno: as peças decidem')
    ),
    limiteMin: faixa(0.2, 0.6, fonte('design', 'arcade: o menor valor que o ajuste do dono aceita', 'painel de ajuste (T4)')),
    limiteMax: faixa(2, 4, fonte('design', 'arcade: o maior valor que o ajuste do dono aceita', 'painel de ajuste (T4)')),
    // ATK bruto = μ da ponta × raio de contato (mm) [× pesoRedonda em bola e afiada] + pesoSmash × irregularidade da roda.
    // A ponta plana ou de borracha é a que anda e investe (RF, R2F, LF, Q); os dentes da roda são o que bate.
    atkBase: faixa(0, 0.5, fonte('design', 'arcade: ATK bruto que vira o piso', 'elenco: Flame Libra ~0,1')),
    atkTopo: faixa(1.2, 3, fonte('design', 'arcade: ATK bruto que vira o teto', 'elenco: Galaxy Pegasus R2F ~2,3')),
    pesoSmash: faixa(0, 10, fonte('design', 'arcade: quanto os dentes da roda somam no ATK', 'irregularidade 0,01 (Libra) a 0,12 (Lacerta)')),
    pesoRedonda: faixa(0, 1, fonte('design', 'arcade: quanto a ponta de bola ou afiada conta como agressão', 'ela não investe como a plana')),
    // DEF bruto = massa/40 g × (1 + pesoBorracha × fração de borracha do contorno) ± pesoForma (+ ponta de bola, firme;
    // − ponta afiada, que bambeia quando apanha: o dono, 03-10-2026, "o libra [...] tem pouca defesa").
    defBase: faixa(0.6, 1, fonte('design', 'arcade: DEF bruto que vira o piso', 'elenco: Flame Libra ~0,78 (afiada)')),
    defTopo: faixa(1.2, 2, fonte('design', 'arcade: DEF bruto que vira o teto', 'elenco: Diablo Nemesis 63 g ~1,6')),
    pesoBorracha: faixa(0, 2, fonte('design', 'arcade: a borracha do contorno absorve a batida', 'Rock Zurafa R145, Meteo L-Drago')),
    pesoForma: faixa(0, 0.5, fonte('design', 'arcade: a ponta de bola segura o centro; a afiada cede', 'defesa: B, WB, WD, JB, D; stamina: S, ES, MS, DS')),
    // STA bruto = vida em s (giro de 500 rad/s ÷ a perda passiva nele: ar + ponta, a mesma conta do sim).
    staBase: faixa(20, 30, fonte('design', 'arcade: vida (s) que vira o piso', 'elenco: Galaxy Pegasus R2F ~25 s')),
    staTopo: faixa(40, 50, fonte('design', 'arcade: vida (s) que vira o teto', 'elenco: Diablo Nemesis ~46 s')),
    staRelativa: faixa(0, 1, fonte('design', 'claude---(sta-relativa) arcade: STA relativo ao elenco, independente da calibração (src/content/atributos-arcade.ts) (decisão do dono, 05-10-2026: "STA relativo ao elenco")', 'desligado por padrão: o padrão do jogo não muda')),
  },
};
