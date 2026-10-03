// claude---(arcade-choque)
// Regras arcade que o sim aplica (decisão dele em 03-10-2026: "vamos testar o arcade primeiro"). Sem elas, a física
// pura: a bancada, a calibração, a fidelidade e os replays rodam sem regras; quem liga é a batalha (src/tools/visao/).
// Hoje são duas. A força máxima do choque bey × bey: O impulso normal do par num passo fica ≤ forcaChoque·dt, dividido
// igual pelos pontos do par. O atrito (μ·jn), o Δv e o ΔL saem do mesmo jn, então o choque fica mais macio por inteiro
// (cortar só a velocidade depois do passo deixava a perda de giro do choque cheio e os beys grudavam). O choque deixa de
// ser instantâneo: dura ~J/F, e nesse tempo a roda gira e o ponto sai do flanco do dente. Em N: não depende do dt.
// E a escala do atrito de giro da ponta (giroPonta): multiplica o raio de giro do tick (o torque μ·N·raioGiro que gasta o
// giro no chão); o atrito de translação da ponta (como ela anda) não muda.
// Por quê: vault claude/beyblade/fisica/primeiro-choque.
import type { ContatoImpulso } from './impulsos.ts';

export interface RegrasArcade {
  /** N: força normal máxima do par bey × bey; null = sem teto (a física pura) */
  readonly forcaChoque: number | null;
  /** multiplicador do torque de atrito de giro da ponta no chão; null = 1 (a física pura) */
  readonly giroPonta: number | null;
}

export const SEM_ARCADE: RegrasArcade = { forcaChoque: null, giroPonta: null };

export function regrasArcade(sobre: Partial<RegrasArcade> = {}): RegrasArcade {
  const r = { ...SEM_ARCADE, ...sobre };
  if (r.forcaChoque !== null && !(r.forcaChoque > 0 && Number.isFinite(r.forcaChoque))) {
    throw new Error(`forcaChoque ${r.forcaChoque}: tem de ser > 0 e finita (ou null, sem teto)`);
  }
  if (r.giroPonta !== null && !(r.giroPonta > 0 && Number.isFinite(r.giroPonta))) {
    throw new Error(`giroPonta ${r.giroPonta}: tem de ser > 0 e finito (ou null, a física pura)`);
  }
  return r;
}

/** Põe o teto do impulso normal nos pontos do par, os contatos [inicio, fim da lista) (troca o objeto de cada ponto). */
export function limitarChoque(contatos: ContatoImpulso[], inicio: number, regras: RegrasArcade, dt: number): void {
  if (regras.forcaChoque === null || contatos.length <= inicio) return;
  const teto = (regras.forcaChoque * dt) / (contatos.length - inicio);
  for (let i = inicio; i < contatos.length; i++) contatos[i] = { ...(contatos[i] as ContatoImpulso), tetoNormal: teto };
}

/** O contato da ponta com a escala do atrito de giro (o mesmo objeto sem a regra). */
export const escalarGiroPonta = (k: ContatoImpulso, regras: RegrasArcade): ContatoImpulso =>
  regras.giroPonta === null ? k : { ...k, escalaGiro: regras.giroPonta };

/** Os números das regras que entram no hash; vazio sem regras (os hashes da física pura não mudam). */
export const numerosArcade = (r: RegrasArcade): number[] =>
  r.forcaChoque === null && r.giroPonta === null ? [] : [r.forcaChoque ?? -1, r.giroPonta ?? -1];
