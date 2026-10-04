// claude---(diag-fins)
// Observador OPCIONAL do giro: só lê. Nulo por padrão (Mundo.observador); com ele, o passo avisa em quatro pontos e o
// estado, o resultado e o hash são os mesmos (tests/sim/observador-giro.test.ts). Serve ao diagnóstico de onde vem a
// perda de giro (src/tools/diag/fins/): separa, por contato, o giro que o solver deu a cada corpo (bruto) do que a
// regra arcade devolveu, sem mudar a conta de nenhum.
//  - pre: contatos coletados, antes do solver (o estado que o solver vê: aproximação normal pré-impacto);
//  - contato: um por ponto resolvido, entre as passadas e a devolução do giro e depois dela;
//  - etapa 'contatos' (depois do solver), 'dano' (depois do dano extra) e 'fim' (depois do ar, do fluxo livre e da firmeza).
import { add, cross, dot, scale } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { eixo, giro } from './corpo.ts';
import type { ContatosDoPasso } from './contatos-passo.ts';
import type { ContatoImpulso, GanchosLaco } from './impulsos.ts';
import type { Mundo } from './mundo.ts';

export type TipoContatoGiro = 'bey' | 'ponta' | 'outro';

/** Um ponto resolvido. Objeto REUSADO a cada chamada: quem observa copia o que precisa na hora. Variações de giro em
 * rad/s, com sinal (o giro do corpo, não o módulo). b = −1: o outro lado é o chão (ou a parede). */
export interface ContatoGiro {
  tipo: TipoContatoGiro;
  jn: number;
  a: number; b: number;
  /** o que o solver deu ao giro de a e de b neste ponto (antes da devolução) */
  brutoA: number; brutoB: number;
  /** o que a devolução das regras de giro (giroPonta, giroPancada, hp, STA) mudou depois */
  devA: number; devB: number;
  /** claude---(giro-ldrago) o contato do solver (só leitura): o diagnóstico acha o rótulo (ponta, roda, parede) e o material pelo índice em coleta.contatos */
  k: ContatoImpulso;
}

export type EtapaGiro = 'contatos' | 'dano' | 'fim';

export interface ObservadorGiro {
  pre(m: Mundo, coleta: ContatosDoPasso): void;
  contato(c: ContatoGiro): void;
  etapa(nome: EtapaGiro, m: Mundo): void;
}

/** Os ganchos do laço com o observador por cima: sem ele (undefined), o mesmo objeto. A devolução de base roda ponto a ponto,
 * na mesma ordem (cada ponto só mexe no L dos seus corpos), então o resultado é bit a bit o de uma chamada só. */
export function extraObservado<T extends Pick<GanchosLaco, 'depois'>>(obs: ObservadorGiro | undefined, corpos: readonly Corpo[], base: T): T {
  if (!obs) return base;
  const c: ContatoGiro = { tipo: 'outro', jn: 0, a: 0, b: -1, brutoA: 0, brutoB: 0, devA: 0, devB: 0, k: undefined as unknown as ContatoImpulso };
  const depois: GanchosLaco['depois'] = (ps) => {
    for (const p of ps) {
      const { a, b, normal: n } = p.k;
      const J = add(scale(n, p.jn), add(scale(p.t1, p.j1), scale(p.t2, p.j2)));
      c.k = p.k; // claude---(giro-ldrago)
      c.tipo = b ? 'bey' : p.k.contensou ? 'ponta' : 'outro';
      c.jn = p.jn; c.a = corpos.indexOf(a); c.b = b ? corpos.indexOf(b) : -1;
      c.brutoA = dot(add(cross(p.rA, J), scale(n, p.js)), eixo(a)) / a.spec.I3;
      c.brutoB = b ? -dot(add(cross(p.rB, J), scale(n, p.js)), eixo(b)) / b.spec.I3 : 0;
      if (base.depois) {
        const ga = giro(a), gb = b ? giro(b) : 0;
        base.depois([p]);
        c.devA = giro(a) - ga;
        c.devB = b ? giro(b) - gb : 0;
      } else c.devA = c.devB = 0;
      obs.contato(c);
    }
  };
  return { ...base, depois };
}
