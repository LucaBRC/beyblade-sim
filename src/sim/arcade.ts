// claude---(arcade-choque)
// Regras arcade que o sim aplica (decisão dele em 03-10-2026: "vamos testar o arcade primeiro"). Sem elas, a física
// pura: a bancada, a calibração, a fidelidade e os replays rodam sem regras; quem liga é a batalha (src/tools/visao/).
// Este arquivo é o contrato (o content conhece); onde cada regra entra no passo: arcade-contatos.ts. São três:
// - forcaChoque (N): o impulso normal somado dos pontos do par bey × bey num passo fica ≤ F·dt. O atrito (μ·jn), o Δv e
//   o ΔL saem do mesmo jn, então a batida fica mais macia por inteiro (cortar só a velocidade depois do passo deixava a
//   perda de giro da batida cheia e os beys grudavam). O que o teto não aplica vira sobreposição, que a correção de
//   posição desfaz (sem virar energia): a sequência de contato dura poucos ticks e as rodas entram ~0,2 mm a 75 N
//   (~5 mm a 25 N, por isso a faixa não desce tanto).
// - giroPonta: do giro que o contato da ponta tira num passo (todo o atrito dela, não só o μ·N·raioGiro), só esta
//   fração fica; o resto volta. Como a ponta anda não muda.
// - giroPancada: o mesmo para o contato bey × bey (a batida). O empurrão e o roubo de giro ficam físicos.
// Por quê: vault claude/beyblade/fisica/primeiro-choque.
// claude---(arcade-feel) e uma de estabilidade (onde entra: arcade-estabilidade.ts):
// - firmeza (1/s): depois de cada passo, o L de cada bey gira para a vertical a essa taxa (× |giro|/ω_ref, até 1).
// - tracaoPonta: multiplica o limite do atrito de translação da ponta (μ·jn·F̂ de Contensou); o atrito de giro fica.

export interface RegrasArcade {
  /** N: força normal máxima do par bey × bey; null = sem teto (a física pura) */
  readonly forcaChoque: number | null;
  /** fração do giro tirado pelo contato da ponta que fica (1 = todo, a física); null = 1 */
  readonly giroPonta: number | null;
  /** fração da perda de giro por batida bey × bey que fica (1 = toda, a física); null = 1 */
  readonly giroPancada: number | null;
  /** claude---(arcade-feel) 1/s: taxa com que o L vai para a vertical no giro alto; null = sem (a física) */
  readonly firmeza: number | null;
  /** claude---(arcade-feel) multiplica o limite do atrito de translação da ponta no chão (1 = a física); null = 1 */
  readonly tracaoPonta: number | null;
}

export const SEM_ARCADE: RegrasArcade = { forcaChoque: null, giroPonta: null, giroPancada: null, firmeza: null, tracaoPonta: null };

export function regrasArcade(sobre: Partial<RegrasArcade> = {}): RegrasArcade {
  const r = { ...SEM_ARCADE, ...sobre };
  if (r.forcaChoque !== null && !(r.forcaChoque > 0 && Number.isFinite(r.forcaChoque))) {
    throw new Error(`forcaChoque ${r.forcaChoque}: tem de ser > 0 e finita (ou null, sem teto)`);
  }
  if (r.giroPonta !== null && !(r.giroPonta >= 0 && r.giroPonta <= 1)) {
    throw new Error(`giroPonta ${r.giroPonta}: tem de estar em [0, 1] (ou null, a física pura)`);
  }
  if (r.giroPancada !== null && !(r.giroPancada >= 0 && r.giroPancada <= 1)) {
    throw new Error(`giroPancada ${r.giroPancada}: tem de estar em [0, 1] (ou null, a física pura)`);
  }
  if (r.firmeza !== null && !(r.firmeza >= 0 && Number.isFinite(r.firmeza))) { // claude---(arcade-feel)
    throw new Error(`firmeza ${r.firmeza}: tem de ser ≥ 0 e finita (ou null, a física pura)`);
  }
  if (r.tracaoPonta !== null && !(r.tracaoPonta > 0 && Number.isFinite(r.tracaoPonta))) { // claude---(arcade-feel)
    throw new Error(`tracaoPonta ${r.tracaoPonta}: tem de ser > 0 e finita (ou null, a física pura)`);
  }
  return r;
}

/** Os números das regras que entram no hash; vazio sem regras (os hashes da física pura não mudam). */
export const numerosArcade = (r: RegrasArcade): number[] => { // claude---(arcade-feel) firmeza, tracaoPonta
  const n = [r.forcaChoque, r.giroPonta, r.giroPancada, r.firmeza, r.tracaoPonta];
  return n.every((x) => x === null) ? [] : n.map((x) => x ?? -1);
};
