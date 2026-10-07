// claude---(atributos-v4)
// Camada arcade, parte 6: o Atributos v4 (arcade.atributos.modelo = 2; spec rascunhos/relatorios/balanceamento-v4.md). Só vale com o v4; com o v3 ou
// sem atributos, as chaves são resolvidas (o catálogo) e não entram nas regras. Uma subconfiguração por regra, arcade.v4.<regra>.<campo>.
import { faixa, fonte } from '../src/content/autoria.ts';

// valor de design congelado (faixa degenerada, como as âncoras dos atributos): sem tuning, sem slider
const fixo = (x: number, f: ReturnType<typeof fonte>) => faixa(x, x, f);

export default {
  v4: {
    // T1, o choque dinâmico (src/regras/arcade-v4-choque.ts): F = clamp(fRef·(μ_red/muRef)·(v_ap/vRef), fRef, fMax), só no impacto novo
    choque: {
      fRef: faixa(30, 60, fonte('design', 'v4: a força do choque de hoje (arcade.choque.forca, 45 N); também o piso: nenhum choque fica mais fraco')),
      // CONGELADOS com a medida A no v3 (docs/medidas/choque-v4/v3.md, carimbo cfdef915, commit 17178840): as medianas de hoje. Nunca se
      // recalibram com rodadas do v4 (o v4 muda as aproximações; recalibrar seria ajustar a lei ao resultado). Crítica de 07-10-2026
      muRef: fixo(0.0219, fonte('design', 'v4: μ_red de referência, a mediana medida (21,9 g; medida A no v3, cfdef915); congelado')),
      vRef: fixo(0.252, fonte('design', 'v4: aproximação de referência e mínima do impacto, a mediana medida (0,252 m/s; medida A, cfdef915); congelado')),
      fMax: faixa(100, 125, fonte('design', 'v4: o teto do choque natural; a triagem escolhe entre 100 e 125 N (spec §3.1)')),
      fAbertura: faixa(30, 60, fonte('design', 'v4: o teto no 1º impacto de cada par e antes de aberturaS (45 N: 8% de ring-out no 1º choque)')),
      aberturaS: faixa(0, 3, fonte('design', 'v4: s do começo da rodada em que todo choque fica em fAbertura (0 = só o 1º de cada par)')),
      // claude---(atributos-v4) o piso proporcional (spec §3.1b): a lei sem o clamp em fRef; o fMin sai só da segurança (penetração, atravessou)
      piso: faixa(0, 1, fonte('design', 'v4: 1 = a lei do T1 também abaixo do fRef, presa em fMin; 0 = desligado (quebra "nenhum choque mais fraco")')),
      // claude---(atributos-v4) o topo da faixa é 30 = o fundo da faixa do fRef: com fMin > fRef a compilação cai, mesmo no modelo 1 (Crivo, 07-10)
      fMin: faixa(5, 30, fonte('design', 'v4: o mínimo de segurança do piso; 30 N, o menor que passou na segurança pela velocidade (seg-*, ef730a19)')),
    },
    // claude---(atributos-v4) T3, o tombo protegido (src/regras/arcade-v4-tombo.ts): o ΔL horizontal do choque
    // × fatorEquilibrio(β_I) · clamp(1 − kD·(DEF − 1))
    tombo: {
      inclinacao: faixa(0, 4, fonte('design', 'v4: β_I, a mesma conta e faixa do arcade.equilibrio.inclinacao; varredura {2, 4} (spec §3.3)')),
      kD: faixa(0, 0.5, fonte('design', 'v4: quanto a DEF tira do tombo; 0,5 com a DEF mediana da defesa (1,231) dá −12% (spec §3.3); varredura {0,5, 0}')),
    },
  },
};
