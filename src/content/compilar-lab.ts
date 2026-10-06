// claude---(arena-lab)
// Estádio de laboratório: dado (tipos-lab.ts) → números prontos para o sim (src/sim/chao-lab.ts, que o
// content não importa: a forma é a mesma, e o tsc confere onde as ferramentas ligam um no outro) e a Arena.
// Todo seno, cosseno e tangente é feito aqui, uma vez; o resultado é JSON e vai inteiro para o replay.
import type { Arena, Saida } from '../sim/arena.ts';
import type { Material } from '../sim/bey-spec.ts';
import type { ParContato } from '../sim/materiais.ts';
import { resolver } from './carregar.ts';
import { compilarPar } from './compilar-materiais.ts';
import type { ParMaterial } from './tipos.ts';
import type { EstadioLab, SetoresDado } from './tipos-lab.ts';
// claude---(troca-trig) trig própria; o `senCos` local (90° exato) fica com o nome, a de src/core/trig vira senCosTrig
import { cos, tan, senCos as senCosTrig } from '../core/trig/index.ts';

export interface SetorCompilado { mx: number; mz: number; cosMeia: number; ax: number; az: number; bx: number; bz: number }
export interface SegmentoCompilado { altura: number; setor: SetorCompilado | null }
export interface EntalheCompilado { cx: number; cz: number; t1: number; t2: number }
export interface CristaCompilada {
  raio: number; altura: number; perfil: 'cosseno' | 'degrau'; largura: number; subida: number; descida: number; entalhes: EntalheCompilado[];
}
export interface ParametrosLabCompilados {
  perfil: { raioDisco: number; tangente: number; concordancia: number; raioPiso: number };
  cristas: CristaCompilada[];
  parede: { sen: number; cos: number; externo: number; segmentos: SegmentoCompilado[]; contato: Record<Material, ParContato> } | null;
}
/** Tudo o que monta o estádio no sim: parâmetros do chão e da parede e a Arena (raio de fora, saídas, piso). */
export interface LaboratorioCompilado { parametros: ParametrosLabCompilados; arena: Arena }

const DOIS_PI = 2 * Math.PI;

/** Setor que começa em `inicio` (rad, de +x para +z) e tem `largura` (0 < largura < 2π). */
export function setorLab(inicio: number, largura: number): SetorCompilado {
  const meio = inicio + largura / 2, fim = inicio + largura;
  const m = senCosTrig(meio), a = senCosTrig(inicio), b = senCosTrig(fim); // claude---(troca-trig)
  return { mx: m.cos, mz: m.sen, cosMeia: cos(largura / 2), ax: a.cos, az: a.sen, bx: b.cos, bz: b.sen };
}

export function entalheLab(angulo: number, largura: number, borda: number): EntalheCompilado {
  const c = senCosTrig(angulo); // claude---(troca-trig)
  return { cx: c.cos, cz: c.sen, t1: tan(largura / 4), t2: tan((largura / 2 + borda) / 2) };
}

/** sen e cos da inclinação; 90° sai exato (1 e 0), sem o 6e-17 do cos(π/2). */
export function senCos(beta: number): { sen: number; cos: number } {
  return Math.abs(beta - Math.PI / 2) < 1e-12 ? { sen: 1, cos: 0 } : senCosTrig(beta); // claude---(troca-trig)
}

const normalizar = (a: number): number => ((a % DOIS_PI) + DOIS_PI) % DOIS_PI;

export function compilarEstadioLab(e: EstadioLab, tuning: Record<string, number>): LaboratorioCompilado {
  const r = (v: Parameters<typeof resolver>[0], campo: string): number => resolver(v, `estadios.${e.id}.${campo}`, tuning);
  const pares = (c: Readonly<Record<Material, ParMaterial>>, campo: string) => Object.fromEntries((['metal', 'plastico', 'borracha'] as const)
    .map((m) => [m, compilarPar(c[m], `estadios.${e.id}.${campo}.${m}`, tuning)])) as Record<Material, ParContato>;
  const raioPiso = r(e.raioPiso, 'raioPiso');
  const p = e.perfil;
  const perfil = p.tipo === 'plano' ? { raioDisco: 0, tangente: 0, concordancia: raioPiso, raioPiso }
    : {
      raioDisco: p.tipo === 'disco' ? r(p.raioDisco, 'perfil.raioDisco') : 0, tangente: tan(r(p.inclinacao, 'perfil.inclinacao')),
      concordancia: r(p.concordancia, 'perfil.concordancia'), raioPiso
    };
  const cristas = (e.cristas ?? []).map((c, i): CristaCompilada => {
    const k = `cristas.${i}`;
    return {
      raio: r(c.raio, `${k}.raio`), altura: r(c.altura, `${k}.altura`), perfil: c.perfil.tipo, largura: r(c.largura, `${k}.largura`),
      subida: c.perfil.tipo === 'degrau' ? r(c.perfil.subida, `${k}.subida`) : 0, descida: c.perfil.tipo === 'degrau' ? r(c.perfil.descida, `${k}.descida`) : 0,
      entalhes: (c.entalhes ?? []).map(
        (n, j) => entalheLab(r(n.angulo, `${k}.entalhes.${j}.angulo`), r(n.largura, `${k}.entalhes.${j}.largura`), r(n.borda, `${k}.entalhes.${j}.borda`))
      ),
    };
  });
  const contato = pares(e.contato, 'contato');
  const w = e.parede;
  if (!w) {
    const raioFora = raioPiso + r(e.margemFora!, 'margemFora'); // o esquema garante a margem sem parede
    return { parametros: { perfil, cristas, parede: null }, arena: { raioFora, saidas: [], contato } };
  }
  const altura = r(w.altura, 'parede.altura');
  const { sen, cos } = senCos(r(w.inclinacao, 'parede.inclinacao'));
  const setores = (s: SetoresDado, campo: string) => {
    const largura = r(s.largura, `${campo}.largura`), fase = r(s.fase, `${campo}.fase`);
    return Array.from({ length: s.numero }, (_, k) => ({ centro: fase + (DOIS_PI * k) / s.numero, largura }));
  };
  const aberturas = w.aberturas ? setores(w.aberturas, 'parede.aberturas') : [];
  const segmentos: SegmentoCompilado[] = aberturas.length === 0 ? [{ altura, setor: null }]
    : aberturas.map((a, k) => {
      const prox = aberturas[(k + 1) % aberturas.length]!;
      const inicio = a.centro + a.largura / 2;
      const fim = prox.centro - prox.largura / 2 + (k + 1 === aberturas.length ? DOIS_PI : 0);
      return { altura, setor: setorLab(inicio, fim - inicio) };
    });
  let topo = altura;
  if (w.blocos) {
    const hb = r(w.blocos.altura, 'parede.blocos.altura');
    topo = hb;
    for (const b of setores(w.blocos, 'parede.blocos')) segmentos.push({ altura: hb, setor: setorLab(b.centro - b.largura / 2, b.largura) });
  }
  const externo = raioPiso + (topo * cos) / sen + r(w.espessura, 'parede.espessura');
  const saidas: Saida[] = aberturas.map((a) => ({ angulo: normalizar(a.centro), largura: a.largura })).sort((x, y) => x.angulo - y.angulo);
  return {
    parametros: { perfil, cristas, parede: { sen, cos, externo, segmentos, contato: pares(w.contato, 'parede.contato') } },
    arena: { raioFora: externo, saidas, contato },
  };
}
