// claude---(a1-colunas)
// Camada arcade, parte 5: os atributos ATK/DEF/STA (o resto está em data/arcade.ts).
import { faixa, fonte } from '../src/content/autoria.ts';

// claude---(atributos-tipo) valor de design congelado: faixa degenerada (min = max), que o esquema exige para a fonte `design`; sem tuning, sem slider
const fixo = (x: number, f: ReturnType<typeof fonte>) => faixa(x, x, f);

export default {
  // claude---(atributos-v3) ATK/DEF/STA: modelo 0 mantém as âncoras antigas; modelo 1 usa notas 0–10 das peças.
  atributos: {
    // claude---(atributos-v3) claude---(atributos-v4) 2 = v4 (o v3 mais as regras do v4, com as subconfigurações próprias em arcade.v4.*)
    modelo: faixa(0, 2, fonte(
      'design',
      'atributos: 0 = atual; 1 = v3 (notas das peças e aplicação corrigida); '
        + '2 = v4: v3 + choque dinâmico, coice por tipo, tombo protegido e triângulo v4'
    )),
    notaK: faixa(0, 0.18, fonte('design', 'v3: mult = 1 + (nota - 5) × k; padrão 0,1, faixa mantém mult positivo')), // claude---(atributos-v3)
    // claude---(coice-base) ganho base do coice de todo choque bey × bey, uma vez por impacto (src/regras/arcade-coice.ts); 1 = desligado = o de hoje
    coiceBase: faixa(
      1, 5, fonte('design', 'v3: ganho base g do coice: o Δv horizontal × g no 1º passo do impacto; 1 = desligado')
    ),
    coiceRearme: faixa(1, 60, fonte('design', 'v3: passos sem impulso para o par rearmar o coice base (6 passos = 3 ms a 2 kHz)')),
    coiceVmin: faixa(0, 3, fonte('design', 'v3: aproximação mínima (m/s) para o coice base disparar; abaixo, o contato não conta como impacto')),
    // claude---(opcoes-j) a fórmula por tipo (formulaTipo, amplitude, presaMin/Max e as 12 bases) e o coice por ATK/DEF (coice) saíram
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
