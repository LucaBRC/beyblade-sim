// claude---(arena-lab)
// Contato do contorno do bey com a parede analítica do laboratório (parede-lab.ts). Mesma busca do
// manifold-roda.ts (32 amostras por círculo do casco, máximos locais, refino até a tangência), mas a
// profundidade é a distância exata ao sólido, não a do plano local de um campo de altura: vale para face
// vertical e não pula para o topo quando a penetração passa da largura da face. Tem contato especulativo
// (folga até |v|·dt + 0,2 mm): no choque forte a parede segura no tick certo, sem afundar v·dt.
// Só + − × ÷ e √: tabela do círculo e ângulo do material por trig-poli.ts.

import { v, add, sub, scale, dot, len, cross, norm } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import type { FaixaContorno } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { eixo } from './corpo.ts';
import { cascoDoPerfil, materialNoAngulo } from './contorno.ts';
import type { ContatoRoda } from './contato-roda-chao.ts';
import type { Candidato, ConfigContato } from './manifold.ts';
import { escolher, ganha } from './manifold.ts';
import type { ParedeLab, PontoParede } from './parede-lab.ts';
import { penetracaoParede } from './parede-lab.ts';
import { atan2Poli, circuloPoli } from './trig-poli.ts';

const AMOSTRAS = 32;
/** o refino converge com fator ~R/Rw ≈ 0,08 por volta: do erro da amostra (π/32 no círculo) a 1e-13 m em ~10 */
const REFINOS = 12;
/** mais raso que o anterior por menos que isso é arredondamento: o refino segue (m) */
const ARREDONDAMENTO = 1e-14;
/** folga especulativa além do que o bey anda no tick, m */
export const FOLGA_ESPECULATIVA = 0.0002;
const { cos: COS, sen: SEN } = circuloPoli(AMOSTRAS);
const PROFUNDIDADES = new Float64Array(AMOSTRAS);
const P: PontoParede = { g: 0, nx: 0, ny: 1, nz: 0 };

interface PontoCirculo extends Candidato {
  readonly ponto: Vec3;
  readonly normal: Vec3;
  readonly faixa: FaixaContorno;
}

const pen = (w: ParedeLab, p: Vec3): number => penetracaoParede(w, p.x, p.y, p.z, P).g;

/** Até cfg.maxPontos pontos do contorno na parede (1 com o manifold desligado), do mais fundo ao mais raso. */
export function contatosParede(c: Corpo, w: ParedeLab, cfg: ConfigContato, dt: number): ContatoRoda[] {
  const janela = len(c.v) * dt + FOLGA_ESPECULATIVA;
  const u = eixo(c);
  const ex = rotate(c.q, v(1, 0, 0));
  const ez = rotate(c.q, v(0, 0, 1));
  const candidatos: PontoCirculo[] = [];
  cascoDoPerfil(c.spec).forEach((circulo, ci) => {
    const centro = add(c.p, scale(u, circulo.y - c.spec.l));
    const R = circulo.raio;
    // nenhum ponto do círculo chega a menos da janela do pé da parede: nada a fazer
    if (Math.sqrt(centro.x * centro.x + centro.z * centro.z) + R < w.raio - janela) return;
    const naBorda = (k: number): Vec3 => add(centro, add(scale(ex, R * (COS[k] as number)), scale(ez, R * (SEN[k] as number))));
    const d = PROFUNDIDADES;
    for (let k = 0; k < AMOSTRAS; k++) d[k] = pen(w, naBorda(k));
    for (let k = 0; k < AMOSTRAS; k++) {
      const antes = (k + AMOSTRAS - 1) % AMOSTRAS, depois = (k + 1) % AMOSTRAS;
      const dk = d[k] as number;
      if (dk < -janela || !ganha(dk, k, d[antes] as number, antes) || !ganha(dk, k, d[depois] as number, depois)) continue;
      let fundo = dk, ponto = naBorda(k);
      pen(w, ponto);
      let normal = v(P.nx, P.ny, P.nz);
      // refino até a tangência: o ponto do círculo mais oposto à normal da face ali
      for (let it = 0; it < REFINOS; it++) {
        const lateral = sub(normal, scale(u, dot(normal, u)));
        const s = len(lateral);
        if (s <= 1e-9) break;
        const refinado = sub(centro, scale(lateral, R / s));
        const dr = pen(w, refinado);
        if (dr < fundo - ARREDONDAMENTO) break;
        const passo = len(sub(refinado, ponto));
        fundo = dr; ponto = refinado; normal = v(P.nx, P.ny, P.nz);
        if (passo < 1e-13) break;
      }
      if (fundo < -janela) continue;
      const b = rotate(conj(c.q), sub(ponto, c.p));
      candidatos.push({ ponto, normal, faixa: circulo.faixa, valor: fundo, ordem: ci * AMOSTRAS + k, ang: atan2Poli(b.z, b.x), y: circulo.y });
    }
  });
  if (!candidatos.length) return [];
  return escolher([], candidatos, cfg.manifold ? cfg : { ...cfg, maxPontos: 1 }).map((k) => {
    // a borda é um círculo: tira da normal a parte na tangente dela (como em contato-roda-chao.ts)
    const tangente = cross(u, sub(k.ponto, c.p));
    const t = len(tangente);
    const normal = t > 1e-12 ? norm(sub(k.normal, scale(tangente, dot(k.normal, tangente) / (t * t)))) : k.normal;
    return { ponto: k.ponto, normal, profundidade: k.valor, material: materialNoAngulo(k.faixa, k.ang) };
  });
}
