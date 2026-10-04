// claude---(content-carregar)
// Valida os módulos de data/ (já importados) e monta o conjunto de dados. Não toca em disco.
import type { z } from 'zod';
import type { AlturasGeradas, ContornoGerado, Geometria } from './formatos-gerados.ts';
import type { Valor } from './autoria.ts';
import * as esq from './esquemas.ts';
import { esquemaArcade, esquemaPresetsArcade, type Arcade, type PresetArcade } from './arcade.ts'; // claude---(catalogo) claude---(preset-realista) presets
import { esquemaControles, type Controles } from './controles.ts'; // claude---(controles-manuais)
import type { Bey, ClearWheel, Estadio, Face, Fisica, MetalWheel, Regras, Tip, Track } from './tipos.ts';
import type { EstadioLab } from './tipos-lab.ts'; // claude---(arena-lab)
import { esquemaEstadioLab } from './esquema-lab.ts';
import { errosDoBey } from './referencias-bey.ts'; // claude---(sistema-4d)
import { esquemaPerfil, esquemaPerfilAtivo } from './perfis.ts'; // claude---(ajustes)

export interface Dados {
  tips: Map<string, Tip>;
  tracks: Map<string, Track>;
  metalWheels: Map<string, MetalWheel>;
  clearWheels: Map<string, ClearWheel>;
  faces: Map<string, Face>;
  beys: Map<string, Bey>;
  geometrias: Map<string, Geometria>;
  contornos: Map<string, ContornoGerado>;
  estadios: Map<string, Estadio>;
  alturas: Map<string, AlturasGeradas>;
  /** claude---(arena-lab) estádios de laboratório (data/estadios/lab-*.ts), paramétricos, sem grade */
  laboratorios: Map<string, EstadioLab>;
  fisica: Fisica | null;
  /** pontuação (data/regras.ts), números simples; null se o arquivo não existe */ // claude---(content-1b)
  regras: Regras | null;
  /** claude---(vfx) limiares dos níveis de impacto do VFX (data/vfx/impactos.ts); null se o arquivo não existe */
  vfx: esq.VfxImpactos | null;
  /** claude---(catalogo) botões de jogo (data/arcade.ts); null se o arquivo não existe */
  arcade: Arcade | null;
  controles: Controles | null; // claude---(controles-manuais) os golpes manuais do modo Arcade (data/controles.ts); null se o arquivo não existe
  /** calibração: chave → valor em SI (vale para toda faixa com essa chave) */
  tuning: Record<string, number>;
  /** claude---(ajustes) perfis (data/tuning/perfis/<nome>.ts) e o nome do ativo (`_ativo.ts`); nunca entram em `tuning` (content/perfis.ts) */
  perfis: Map<string, Record<string, number>>; perfilAtivo: string | null;
  /** `arquivo → campo: mensagem` */ erros: string[];
  presetsArcade: Map<string, PresetArcade>; // claude---(preset-realista) data/presets-arcade.ts (content/presets-arcade.ts); vazio sem o arquivo
}

interface Achado<T> { arquivo: string; valor: T }
type Mapa<T> = Map<string, Achado<T>>;
interface Achados {
  tips: Mapa<Tip>; tracks: Mapa<Track>; metalWheels: Mapa<MetalWheel>; clearWheels: Mapa<ClearWheel>;
  faces: Mapa<Face>; beys: Mapa<Bey>; geometrias: Mapa<Geometria>; contornos: Mapa<ContornoGerado>;
  estadios: Mapa<Estadio>; alturas: Mapa<AlturasGeradas>; laboratorios: Mapa<EstadioLab>; // claude---(arena-lab)
}
type ChaveMapa = keyof Achados;

// Ordem importa: `.alturas.gerado.ts` precisa vir antes de `<id>.ts` em estadios/.
const ROTAS: { re: RegExp; destino: ChaveMapa | 'fisica' | 'regras' | 'tuning' | 'vfx' | 'arcade' | 'controles' | 'presets' | 'perfil' | 'perfilAtivo'; esquema: z.ZodType }[] = [ // claude---(catalogo) claude---(ajustes)
  { re: /^data\/parts\/faces\/([^/.]+)\.ts$/, destino: 'faces', esquema: esq.esquemaFace },
  { re: /^data\/parts\/clear-wheels\/([^/.]+)\.ts$/, destino: 'clearWheels', esquema: esq.esquemaClearWheel },
  { re: /^data\/parts\/metal-wheels\/([^/.]+)\.ts$/, destino: 'metalWheels', esquema: esq.esquemaMetalWheel },
  { re: /^data\/parts\/tracks\/([^/.]+)\.ts$/, destino: 'tracks', esquema: esq.esquemaTrack },
  { re: /^data\/parts\/tips\/([^/.]+)\.ts$/, destino: 'tips', esquema: esq.esquemaTip },
  { re: /^data\/beys\/([^/.]+)\.ts$/, destino: 'beys', esquema: esq.esquemaBey },
  { re: /^data\/geometria\/([^/.]+)\.gerado\.ts$/, destino: 'geometrias', esquema: esq.esquemaGeometria },
  { re: /^data\/contornos\/([^/.]+)\.gerado\.ts$/, destino: 'contornos', esquema: esq.esquemaContorno },
  { re: /^data\/estadios\/([^/.]+)\.alturas\.gerado\.ts$/, destino: 'alturas', esquema: esq.esquemaAlturas },
  { re: /^data\/estadios\/(lab-[^/.]+)\.ts$/, destino: 'laboratorios', esquema: esquemaEstadioLab }, // claude---(arena-lab) antes da rota geral
  { re: /^data\/estadios\/([^/.]+)\.ts$/, destino: 'estadios', esquema: esq.esquemaEstadio },
  { re: /^data\/fisica\.ts$/, destino: 'fisica', esquema: esq.esquemaFisica },
  { re: /^data\/regras\.ts$/, destino: 'regras', esquema: esq.esquemaRegras }, // claude---(content-1b)
  { re: /^data\/tuning\/[^/]+\.ts$/, destino: 'tuning', esquema: esq.esquemaTuning },
  { re: /^data\/tuning\/perfis\/_ativo\.ts$/, destino: 'perfilAtivo', esquema: esquemaPerfilAtivo }, // claude---(ajustes)
  { re: /^data\/tuning\/perfis\/([a-z0-9][a-z0-9-]*)\.ts$/, destino: 'perfil', esquema: esquemaPerfil },
  { re: /^data\/vfx\/impactos\.ts$/, destino: 'vfx', esquema: esq.esquemaVfxImpactos }, // claude---(vfx)
  { re: /^data\/arcade\.ts$/, destino: 'arcade', esquema: esquemaArcade }, // claude---(catalogo)
  { re: /^data\/controles\.ts$/, destino: 'controles', esquema: esquemaControles }, // claude---(controles-manuais)
  { re: /^data\/presets-arcade\.ts$/, destino: 'presets', esquema: esquemaPresetsArcade }, // claude---(preset-realista)
];

const formatar = (arquivo: string, campo: string, mensagem: string) => `${arquivo} → ${campo}: ${mensagem}`;

function normalizar(caminho: string): string {
  return caminho.replace(/\\/g, '/').replace(/^(\.?\/)+/, '');
}

function errosDoZod(arquivo: string, erro: z.ZodError): string[] {
  return erro.issues.flatMap((i) => {
    const caminho = i.path.map(String);
    if (i.code === 'unrecognized_keys') {
      return i.keys.map((k) => formatar(arquivo, [...caminho, k].join('.'), 'campo desconhecido'));
    }
    return [formatar(arquivo, caminho.join('.') || '(raiz)', i.message)];
  });
}

/** Valor de um mapa de achados, sem os caminhos. */
function valores<T>(m: Mapa<T>): Map<string, T> {
  return new Map([...m].map(([id, a]) => [id, a.valor]));
}

export function validarModulos(modulos: Record<string, unknown>): Dados {
  const erros: string[] = [];
  const achados: Achados = {
    tips: new Map(), tracks: new Map(), metalWheels: new Map(), clearWheels: new Map(), faces: new Map(),
    beys: new Map(), geometrias: new Map(), contornos: new Map(), estadios: new Map(), alturas: new Map(), laboratorios: new Map(), // claude---(arena-lab)
  };
  let fisica: Fisica | null = null, regras: Regras | null = null; // claude---(content-1b)
  let vfx: esq.VfxImpactos | null = null, perfilAtivo: string | null = null; // claude---(vfx)
  let arcade: Arcade | null = null, controles: Controles | null = null; // claude---(catalogo) claude---(controles-manuais)
  const tuning: Record<string, number> = {}, perfis = new Map<string, Record<string, number>>(), presetsArcade = new Map<string, PresetArcade>(); // claude---(ajustes) claude---(preset-realista)

  for (const chave of Object.keys(modulos).sort()) {
    const arquivo = normalizar(chave);
    let id = '';
    const rota = ROTAS.find((r) => {
      const achou = r.re.exec(arquivo);
      id = achou?.[1] ?? '';
      return achou !== null;
    });
    if (!rota) { erros.push(formatar(arquivo, 'caminho', 'arquivo fora do lugar')); continue; }

    const mod = modulos[chave];
    if (typeof mod !== 'object' || mod === null || !('default' in mod)) {
      erros.push(formatar(arquivo, 'default', 'módulo sem export default'));
      continue;
    }
    const r = rota.esquema.safeParse(mod.default);
    if (!r.success) { erros.push(...errosDoZod(arquivo, r.error)); continue; }

    if (rota.destino === 'tuning') { Object.assign(tuning, r.data); continue; }
    if (rota.destino === 'perfil') { perfis.set(id, r.data as Record<string, number>); continue; } // claude---(ajustes)
    if (rota.destino === 'perfilAtivo') { perfilAtivo = (r.data as { nome: string | null }).nome; continue; }
    if (rota.destino === 'fisica') { fisica = r.data as Fisica; continue; }
    if (rota.destino === 'regras') { regras = r.data as Regras; continue; } // claude---(content-1b)
    if (rota.destino === 'vfx') { vfx = r.data as esq.VfxImpactos; continue; } // claude---(vfx)
    if (rota.destino === 'arcade') { arcade = r.data as Arcade; continue; } // claude---(catalogo)
    if (rota.destino === 'controles') { controles = r.data as Controles; continue; } // claude---(controles-manuais)
    if (rota.destino === 'presets') { for (const [k, p] of Object.entries(r.data as Record<string, PresetArcade>)) presetsArcade.set(k, p); continue; } // claude---(preset-realista)
    const valor = r.data as { id: string };
    if (valor.id !== id) {
      erros.push(formatar(arquivo, 'id', `id '${valor.id}' diferente do nome do arquivo '${id}'`));
      continue;
    }
    (achados[rota.destino] as Mapa<unknown>).set(id, { arquivo, valor });
  }

  conferirReferencias(achados, erros);
  return {
    tips: valores(achados.tips), tracks: valores(achados.tracks), metalWheels: valores(achados.metalWheels),
    clearWheels: valores(achados.clearWheels), faces: valores(achados.faces), beys: valores(achados.beys),
    geometrias: valores(achados.geometrias), contornos: valores(achados.contornos), estadios: valores(achados.estadios), alturas: valores(achados.alturas),
    laboratorios: valores(achados.laboratorios), // claude---(arena-lab)
    fisica, regras, vfx, arcade, controles, tuning, perfis, perfilAtivo, presetsArcade, erros, // claude---(vfx) claude---(catalogo) claude---(ajustes) claude---(preset-realista)
  };
}

/** Peça sem geometria, estádio sem alturas e bey sem peça saem do mapa, com erro. */
function conferirReferencias(a: Achados, erros: string[]): void {
  const partes: ChaveMapa[] = ['tips', 'tracks', 'metalWheels', 'clearWheels', 'faces'];
  for (const nome of partes) {
    for (const [id, { arquivo, valor }] of (a[nome] as Mapa<{ geometria: string }>)) {
      if (a.geometrias.has(valor.geometria)) continue;
      erros.push(formatar(arquivo, 'geometria', `geometria '${valor.geometria}' não existe`));
      a[nome].delete(id);
    }
  }
  for (const [id, { arquivo, valor }] of a.estadios) {
    if (a.alturas.has(valor.alturas)) continue;
    erros.push(formatar(arquivo, 'alturas', `alturas '${valor.alturas}' não existem`));
    a.estadios.delete(id);
  }
  for (const [id, { arquivo, valor }] of a.beys) { // claude---(sistema-4d) as regras em referencias-bey.ts
    const quebras = errosDoBey(valor, (mapa, pid) => a[mapa].has(pid), (pid) => a.tips.get(pid)?.valor);
    for (const [campo, msg] of quebras) erros.push(formatar(arquivo, campo, msg));
    if (quebras.length > 0) a.beys.delete(id);
  }
}

// claude---(catalogo) ouvinte opcional: o catálogo (parametros.ts) vê cada chave resolvida e o valor efetivo
export type OuvinteResolucao = (chave: string, efetivo: number) => void; let ouvinte: OuvinteResolucao | null = null;
export function observarResolucoes(f: OuvinteResolucao | null): void { ouvinte = f; }

/**
 * Medida → si. Faixa → tuning[chave] se existir (precisa estar dentro dela), senão o ponto médio.
 * O tuning está em SI, como a faixa.
 */
export function resolver(valor: Valor, chave: string, tuning: Record<string, number>): number {
  const efetivo = efetivoDe(valor, chave, tuning); // claude---(catalogo)
  ouvinte?.(chave, efetivo); // claude---(catalogo)
  return efetivo; // claude---(catalogo)
}

// claude---(catalogo) o corpo antigo do resolver, sem mudança
function efetivoDe(valor: Valor, chave: string, tuning: Record<string, number>): number {
  if ('si' in valor) return valor.si;
  const t = tuning[chave];
  if (t === undefined) return (valor.min + valor.max) / 2;
  if (t < valor.min || t > valor.max) {
    throw new Error(`tuning '${chave}' = ${t} fora da faixa [${valor.min}, ${valor.max}]`);
  }
  return t;
}
