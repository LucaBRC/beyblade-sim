// claude---(sistema-4d) claude---(diablo) entrou com o OK do dono (03-10-2026)
// X:D (Xtreme Drive), fundo 4D: ponta e track numa peça só.
// Três pontas de plástico: Extreme Flat (XF), Sharp/Spike (S) e Stealth Semi-Defense (S²D) (Fandom, Performance Tip -
// X Drive; Beywiki, Diablo_Nemesis_X:D). A malha BO_X_D está em XF: anel plano embaixo e a S recolhida no furo do meio.
// claude---(integra-stl) a geometria agora é a do STL do dono (bo-x-d--plastico.stl), também em XF (anel r 1,72–2,77 mm)
import { faixa, faixaMm, faixaRpm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

const atrito = faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço'));
const xf = {
  forma: 'flat' as const,
  raio: faixaMm(2.62, 2.78, fonte('dump-3ds', 'BO_X_D', 'XF: borda do anel plano do fundo (y 0), 2,62–2,78 mm conforme o ângulo')),
  atrito,
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
};
const s = {
  forma: 'afiada' as const,
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'a S do X:D: sem malha própria (recolhida na BO_X_D); a faixa da S (data/parts/tips/s.ts)')),
  atrito,
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
};
const s2d = {
  forma: 'bola' as const,
  raio: faixaMm(6.32, 6.68, fonte('estimativa', 'S²D (Stealth Semi-Defense): sem medida publicada; a faixa da SD (data/parts/tips/sd.ts)')),
  atrito,
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
};

export default tip({
  id: 'x-d',
  nome: '4D Bottom X:D (Xtreme Drive)',
  massa: g(7.2, fonte('fandom', 'Performance Tip - X Drive: https://beyblade.fandom.com/wiki/Performance_Tip_-_X_Drive',
    'Beywiki dá 7,19 g (Diablo_Nemesis_X:D); lido da cópia local do wikitext (D:\\searchbeyblade\\lote-3)')),
  geometria: 'bo-x-d',
  ...xf,
  fundo4d: {
    // claude---(integra-stl) conferido na malha do STL do dono (bo-x-d--plastico.stl): até y 3 o raio vai a 4,19 mm; de 3 a 4 mm, 7,08–8,09
    contornoAcimaDe: mm(3.0, fonte('dump-3ds', 'BO_X_D', 'o perfil da ponta vai até r 3,5 mm (y 2,46); o corpo largo começa em y 3,49 (r 7,3)')),
  },
  variantes: {
    s,
    s2d,
    // UB: a ponta muda sozinha XF → S²D → S (Beywiki: pelo impacto no frame, que para em 3 posições e empurra os pinos;
    // Fandom: "as the spin velocity slows"). Aproximação sem estado pelo giro; limiares sem número publicado
    ub: {
      ...xf,
      troca: {
        abaixoDe: faixaRpm(2500, 3500, fonte('design', 'sem número publicado', 'o lançador dá 4000–5500 rpm; a S²D entra no meio da queda')),
        ponta: { ...s2d, troca: { abaixoDe: faixaRpm(1200, 2000, fonte('design', 'sem número publicado', 'a S no fim do giro')), ponta: s } },
      },
    },
  },
});
