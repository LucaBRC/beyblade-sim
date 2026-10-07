// claude---(teto-devolucao)
// O teto da devolução do giro (toggle `arcade.giro.teto`). claude---(opcoes-j) a conservação de energia da batida (`arcade.giro.conservar`,
// energiaTotal e limitarDevolucao) saiu: o teto cobre o mesmo caso (giro criado pela devolução) e vale para ponta, parede e batida.
import { add, dot, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';

// claude---(teto-devolucao) o dono viu (05-10-2026, Rock Leone × Storm Pegasus v2, semente 153359) os dois beys GANHAREM giro
// parados no centro. Medido (diag/diagnostico-batalhas/ganho-ponta.ts): sem contato bey × bey, o |L| do Storm sobe 3,4% em 2 s. A
// devolução da ponta paga (1 − fator) do torque axial que o contato do chão aplicou; com o eixo firme (alinhar gira o corpo para o L
// a cada passo), a ponta raspa e esse torque passa do que o |L| perde de fato (sem a devolução, −28% em 2 s; com ela, +3,4%).
// A regra: a devolução só repõe perda. Por corpo, o |L| final fica até max(|L| no começo do passo, |L| que o solver deixou).
/** `inicio[i]` = L antes do solver, `sem[i]` = L depois do solver e antes das devoluções; c.L = com elas. Escala a devolução de
 * cada corpo (só ao longo do eixo, ΔL = c.L − sem) para |L| não passar do alvo: |sem + λΔ|² = alvo², a raiz em [0, 1]. */
export function limitarGiro(corpos: readonly Corpo[], inicio: readonly Vec3[], sem: readonly Vec3[]): void {
  corpos.forEach((c, i) => {
    const L0 = inicio[i] as Vec3, Ls = sem[i] as Vec3, d = add(c.L, scale(Ls, -1));
    const alvo2 = Math.max(dot(L0, L0), dot(Ls, Ls)), a = dot(d, d);
    if (!c.ativo || a === 0 || dot(c.L, c.L) <= alvo2) return;
    const b = 2 * dot(Ls, d), cc = dot(Ls, Ls) - alvo2, disc = b * b - 4 * a * cc;
    const l = disc >= 0 ? (-b + Math.sqrt(disc)) / (2 * a) : 0;
    c.L = add(Ls, scale(d, l < 0 ? 0 : l > 1 ? 1 : l));
  });
}
