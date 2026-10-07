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
      inclinacao: faixa(0, 4, fonte('design', 'v4: β_I, a mesma conta e faixa do arcade.equilibrio.inclinacao; 1 pela regra do β_I (REGRA-BETA.md)')),
      kD: faixa(0, 0.5, fonte('design', 'v4: quanto a DEF tira do tombo; 0,5 com a DEF mediana da defesa (1,231) dá −12% (spec §3.3); varredura {0,5, 0}')),
      // claude---(atributos-v4) o teto do g (Crivo, 2ª rodada da janela 2): o p99 medido era 1,529 (3 de 204 impactos acima de 1,5)
      gMax: faixa(1, 2.24, fonte('design', 'v4: o teto do g = fatorEquilibrio × fatorDefesa; 1,5 corta só a cauda; 2,24 = sem teto')),
    },
    // claude---(atributos-v4) T4, o triângulo v4 (spec §3.4): o objeto inteiro; os do v3 (arcade.triangulo.*) ficam sem efeito com o modelo 2.
    // vRef, pressão e janela: os medidos (docs/agentes/nuvem/triangulo-tipos-2-resultado.md), sem slider
    triangulo: {
      ganho: faixa(0, 1.5, fonte('design', 'v4: o ganho do dano pela velocidade; o T1 já põe a velocidade no jn (até 2,5×); varredura {0, 1,5}')),
      vRef: fixo(0.5, fonte('design', 'v4: aproximação de referência do triângulo, a medida (triangulo-tipos-2-resultado.md)')),
      pressao: fixo(0.4, fonte('design', 'v4: a pressão de choques seguidos, a medida; com 1, defesa > ataque cai a 42% (triagem c1)')),
      janela: fixo(1.5, fonte('design', 'v4: s da janela da pressão, a medida (triangulo-tipos-2-resultado.md)')),
      desgaste: faixa(0.3, 0.5, fonte('design', 'v4: o desgaste do contato lento; 0,3 medido na final (52,7%), 0,5 na triagem (70,8%); varredura {0,5, 0,3}')),
    },
    // claude---(atributos-v4) T2 (spec §3.2): o coice por tipo (kE, no disparo, quem apanha) e o rebote (kR, quem bateu numa DEF alta)
    coice: {
      // claude---(atributos-v4) as faixas com o 0 (o T2 neutro, f = r = 1 exatos): a referência da energia relativa (Crivo, 07-10)
      kE: faixa(0, 2, fonte('design', 'v4: ataque → stamina +16% (1) ou +33% (2): os ±10–20% do triângulo do Fire Emblem; varredura {1, 2}; 0 = sem o T2')),
      kR: faixa(0, 1, fonte('design', 'v4: o rebote do ataque na defesa mediana, +12% (0,5) ou +23% (1); varredura {0,5, 1}; 0 = sem o rebote')),
    },
    // claude---(atributos-v4) T5 (spec §3.5): o k da nota → multiplicador só da STA; 0,1 = hoje; 0,14 dá 0,3–1,7 nos extremos (faixa segura 0–0,18)
    notaKSta: faixa(0.1, 0.14, fonte('design', 'v4: a STA dura mais; varredura {0,1, 0,14}')),
  },
};
