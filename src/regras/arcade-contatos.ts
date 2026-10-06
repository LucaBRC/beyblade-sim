// claude---(arcade-choque)
// Onde as regras arcade (arcade.ts, o contrato) entram no passo: nos contatos antes do solver e no giro depois dele.
// Sem regras, nada muda (os mesmos objetos, nenhuma conta). Por quê: vault claude/beyblade/fisica/primeiro-choque.
import { add, cross, dot, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import { eixo } from '../sim/corpo.ts';
import type { ContatoImpulso, GanchosLaco } from '../sim/impulsos.ts';
import { perdaPassiva, type RegrasArcade } from './arcade.ts'; // claude---(arcade-regras) perdaPassiva
import { energiaTotal, limitarDevolucao, limitarGiro } from './arcade-conservar.ts'; // claude---(ganho-giro) claude---(teto-devolucao)
import { fatoresDe, NEUTRO, type EstadoGolpes } from './arcade-golpes.ts'; // claude---(controles-manuais)
import { modeloStatus } from './arcade-status.ts'; // claude---(arcade-status)

/** Força do choque: os pontos do par [inicio, fim da lista) dividem um orçamento de F·dt no passo (o objeto `tetoPar`
 * é o mesmo para todos; cada ponto só pega o que os outros deixaram, na passada normal de impulsos.ts). */
// claude---(golpes-patch) golpe: o maior `teto` das janelas do par claude---(teto-primeiro-choque) choqueFeito: o 1º choque do par já passou
export function limitarChoque(contatos: ContatoImpulso[], inicio: number, regras: RegrasArcade, dt: number, golpe = 1, choqueFeito = false): void {
  if (regras.forcaChoque === null || contatos.length <= inicio || (choqueFeito && regras.soPrimeiroChoque)) return;
  const tetoPar = { teto: regras.forcaChoque * golpe * dt };
  for (let i = inicio; i < contatos.length; i++) contatos[i] = { ...(contatos[i] as ContatoImpulso), tetoPar };
}

// claude---(arcade-feel)
/** Tração da ponta: o contato da ponta leva `tracao`, que multiplica o F̂ do atrito de translação no preparar (preparar.ts).
 * O F̂ só entra no limite da translação (passadaAtrito); o atrito de giro usa o raio de giro (a·M̂), que não muda. Então
 * a translação e o giro se separam: maior tração = a ponta agarra mais o chão (anda mais e mais rápido), sem frear o giro
 * pelo μ·N·raioGiro. O giro ainda cai mais pelo atrito de translação no ponto fora do eixo (ganchosDeGiro mede o contato
 * inteiro e devolve 1 − giroPonta disso). Sem a regra, o mesmo objeto. */
// claude---(controles-manuais) golpe: o fator `atrito` da janela do corpo
export function tracionarPonta(k: ContatoImpulso, regras: RegrasArcade, golpe = 1): ContatoImpulso {
  if (golpe !== 1) return { ...k, tracao: (regras.tracaoPonta ?? 1) * golpe };
  return regras.tracaoPonta === null ? k : { ...k, tracao: regras.tracaoPonta };
}

/**
 * Regras de giro (ponta e pancada): depois das passadas, o torque em torno do eixo que cada contato aplicou em cada corpo,
 * ((r × J) + js·n)·e. Se ele tirou giro, (1 − fator) disso volta. Ponta (o contato com Contensou) → giroPonta; bey × bey →
 * giroPancada; roda e parede ficam físicas. Só L ao longo do eixo muda: o movimento, a inclinação e o empurrão não.
 * Ganho de giro (o roubo do sentido oposto) fica como está. A perda das pontas de ataque é sobretudo o atrito de
 * translação no ponto fora do eixo (a ponta inclinada encosta na borda da face), não o torque μ·N·raioGiro: por isso o
 * torque é medido no contato inteiro.
 */
// claude---(arcade-regras) a ponta por corpo: giroPonta·perdaPassiva(i) (hp e STA), até 1; sem corpos nem hp, o giroPonta de antes
export function ganchosDeGiro(regras: RegrasArcade, corpos: readonly Corpo[] = [], golpes?: EstadoGolpes, tick = 0): Pick<GanchosLaco, 'depois'> {
  const { giroPonta, giroPancada: pancada } = regras;
  // claude---(arcade-status) com o modelo: o Δv de cada corpo antes do solver (o recuo, aplicarDano) e a batida sem ATK/DEF
  const status = modeloStatus(regras) > 0;
  if (status && golpes) corpos.forEach((c, i) => { golpes.antes[i] = c.v; });
  const g = golpes?.usou ? golpes : null; // claude---(controles-manuais) só depois do 1º golpe: antes, a conta é a de sempre
  const fator = (c: Corpo) => (g ? fatoresDe(g, corpos.indexOf(c), tick) : NEUTRO);
  const porCorpo = regras.hp !== null || regras.corpos !== null || g !== null;
  const parede = regras.giroParede === true; // claude---(perda-de-giro) toggle (arcade.giro.parede): a roda na tigela devolve como a ponta
  if (giroPonta === null && pancada === null && !porCorpo && !parede) return {};
  // claude---(controles-manuais)
  const ponta = (c: Corpo): number | null => (
    porCorpo ? Math.min(1, (giroPonta ?? 1) * perdaPassiva(regras, corpos.indexOf(c)) * fator(c).giroPonta) : giroPonta
  );
  // a batida por corpo: giroPancada·ATK do outro/DEF próprio, até 1 (o ataque faz a perda física da batida assimétrica também)
  const at = regras.corpos;
  const batida = (c: Corpo, outro: Corpo): number | null => {
    // claude---(arcade-status) ATK/DEF já agem no dano e no recuo: contar de novo na batida física é a dupla contagem
    if ((!at && !g) || status) return pancada;
    const a = at?.[corpos.indexOf(outro)], d = at?.[corpos.indexOf(c)]; // claude---(controles-manuais) o ATK e a DEF do golpe
    return Math.min(1, ((pancada ?? 1) * (a?.atk ?? 1) * fator(outro).ataque) / ((d?.def ?? 1) * fator(c).defesa));
  };
  // claude---(ganho-giro) toggle (arcade.giro.conservar): este gancho nasce antes do solver, então a energia de agora é a de ANTES dele
  const conservar = regras.conservarEnergia === true;
  const orcamento = conservar ? energiaTotal(corpos) : 0;
  const inicio = regras.tetoDevolucao ? corpos.map((c) => c.L) : null; // claude---(teto-devolucao) o L de antes do solver (este gancho nasce antes dele)
  const aplicar = (p: Parameters<NonNullable<GanchosLaco['depois']>>[0][number]): void => {
    // claude---(perda-de-giro) parede: a roda no talude, o mesmo desconto da ponta
    const k = p.k, fator = k.b ? batida(k.a, k.b) : k.contensou || parede ? ponta(k.a) : null;
    if (fator === null || (p.jn === 0 && p.js === 0)) return;
    const J = add(scale(k.normal, p.jn), add(scale(p.t1, p.j1), scale(p.t2, p.j2)));
    devolver(k.a, add(cross(p.rA, J), scale(k.normal, p.js)), fator);
    if (k.b) devolver(k.b, scale(add(cross(p.rB, J), scale(k.normal, p.js)), -1), batida(k.b, k.a) as number); // claude---(arcade-regras)
  };
  return {
    depois: (ps) => {
      const sem = inicio ? corpos.map((c) => c.L) : null; // claude---(teto-devolucao) o L que o solver deixou, antes das devoluções
      devolverTudo(ps);
      if (inicio && sem) limitarGiro(corpos, inicio, sem);
    },
  };
  function devolverTudo(ps: Parameters<NonNullable<GanchosLaco['depois']>>[0]): void {
      if (conservar) { // claude---(ganho-giro) a ponta devolve como sempre; a batida só até a energia voltar à de antes do solver
        for (const p of ps) if (!p.k.b) aplicar(p);
        const antes = corpos.map((c) => c.L);
        for (const p of ps) if (p.k.b) aplicar(p);
        if (ps.some((p) => p.k.b)) limitarDevolucao(corpos, antes, orcamento);
        return;
      }
      for (const p of ps) aplicar(p);
  }
}

function devolver(c: Corpo, dL: Vec3, fator: number): void {
  const e = eixo(c), d = dot(dL, e);
  if (d * dot(c.L, e) >= 0) return; // ganhou giro (ou zero): fica
  c.L = add(c.L, scale(e, -(1 - fator) * d));
}
