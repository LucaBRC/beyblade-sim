// claude---(catalogo)
// Lista cada número físico ou de jogo de data/: chave (a do tuning), valor efetivo, unidade, faixa, fonte, arquivo.
// Anda sobre Dados e roda as compilações com o ouvinte do resolver para pegar o valor efetivo de cada chave
// (o do arFormato é a média geométrica, não o meio da faixa). Não toca em disco: quem escreve o markdown é
// src/tools/catalogo/. Fora da lista, de propósito: os *.gerado.ts (geometria, contornos, alturas), saída do pipeline.
import type { Fonte, Valor } from './autoria.ts';
import { resolver } from './carregar.ts';
import { efetivosDasCompilacoes } from './parametros-efetivos.ts'; // claude---(a1-colunas)
import type { Dados } from './carregar.ts';
import type { ParMaterial } from './tipos.ts';
import { folhasDaPonta, folhasDosModos } from './parametros-ponta.ts'; // claude---(sistema-4d)
import { unidadeDe } from './parametros-unidades.ts'; // claude---(a1-colunas)
export { unidadeDe }; // o catálogo e o teste dele importam daqui

export const BLOCOS = ['beys', 'materiais', 'estadio', 'fisica', 'regras', 'vfx', 'arcade'] as const;
export type Bloco = (typeof BLOCOS)[number];

export interface Parametro {
  /** chave do tuning (a que o `resolver` recebe); para o que não passa pelo resolver, o mesmo padrão */
  chave: string;
  /** outros nomes do mesmo número (ex.: `arcade.estadio.escala`) */
  aliases: string[];
  bloco: Bloco;
  /** efetivo: tuning, se houver, senão o padrão (meio da faixa); em SI */
  valor: number;
  unidade: string;
  faixa: { min: number; max: number } | null;
  fonte: Fonte | null;
  arquivo: string;
  /** faixa: pode receber tuning. Medida e número cru: não */
  calibravel: boolean;
  tuning: boolean;
  /** só faixa: alguma compilação resolveu esta chave (falso = chave morta) */
  usada: boolean;
}


const PASTA_PECA = { tips: 'tips', tracks: 'tracks', metalWheels: 'metal-wheels', clearWheels: 'clear-wheels', faces: 'faces' } as const;


export function listarParametros(dados: Dados): Parametro[] {
  const efetivos = efetivosDasCompilacoes(dados);
  const lista: Parametro[] = [];
  const valorDe = (v: Valor, chave: string): number => efetivos.get(chave) ?? resolver(v, chave, dados.tuning);

  // claude---(arena-lab) `unidade`: para campo cujo nome não decide a unidade (a largura de um setor é ângulo)
  const add = (chave: string, v: Valor, bloco: Bloco, arquivo: string, campo: string, aliases: string[] = [], unidade = unidadeDe(campo)): void => {
    const faixa = 'min' in v;
    lista.push({
      chave, aliases, bloco, valor: valorDe(v, chave), unidade, arquivo, fonte: v.fonte,
      faixa: faixa ? { min: v.min, max: v.max } : null,
      calibravel: faixa, tuning: faixa && dados.tuning[chave] !== undefined, usada: faixa && efetivos.has(chave),
    });
  };
  const addCru = (chave: string, valor: number, bloco: Bloco, arquivo: string, unidade: string, fonte: Fonte | null): void => {
    lista.push({ chave, aliases: [], bloco, valor, unidade, faixa: null, fonte, arquivo, calibravel: false, tuning: false, usada: false });
  };
  const par = (base: string, p: ParMaterial, bloco: Bloco, arquivo: string): void => {
    add(`${base}.atrito`, p.atrito, bloco, arquivo, 'atrito');
    add(`${base}.restituicao`, p.restituicao, bloco, arquivo, 'restituicao');
    if (p.escoamento) add(`${base}.escoamento`, p.escoamento, bloco, arquivo, 'escoamento');
  };

  for (const nome of Object.keys(PASTA_PECA) as (keyof typeof PASTA_PECA)[]) {
    for (const [id, p] of dados[nome]) {
      const arq = `data/parts/${PASTA_PECA[nome]}/${id}.ts`;
      add(`${nome}.${id}.massa`, p.massa, 'beys', arq, 'massa');
      if (nome === 'tracks') add(`tracks.${id}.altura`, dados.tracks.get(id)!.altura, 'beys', arq, 'altura');
      const ext = nome === 'tracks' ? dados.tracks.get(id)!.faixaDeAltura : undefined; // claude---(modos-motor) os limites do alturaDoTrack
      if (ext) for (const k of ['de', 'ate'] as const) add(`tracks.${id}.faixaDeAltura.${k}`, ext[k], 'beys', arq, 'altura');
    }
  }
  // claude---(sistema-4d) contato, troca, variantes e fundo 4D em parametros-ponta.ts
  for (const [id, t] of dados.tips) folhasDaPonta(id, t, (k, v, campo, u) => add(k, v, 'beys', `data/parts/tips/${id}.ts`, campo, [], u ?? unidadeDe(campo)));
  for (const [id, b] of dados.beys) {
    add(`${id}.alturaDaRoda`, b.alturaDaRoda, 'beys', `data/beys/${id}.ts`, 'alturaDaRoda');
    folhasDosModos(id, b, (k, v, campo, u) => add(k, v, 'beys', `data/beys/${id}.ts`, campo, [], u ?? unidadeDe(campo))); // claude---(sistema-4d)
  }

  for (const [id, e] of dados.estadios) {
    const arq = `data/estadios/${id}.ts`, base = `estadios.${id}`;
    // claude---(estadios-ajuste)
    add(`${base}.escala`, e.escala, 'estadio', arq, 'escala'); if (e.escalaAltura) add(`${base}.escalaAltura`, e.escalaAltura, 'estadio', arq, 'escalaAltura');
    // claude---(soleira-ajuste)
    add(`${base}.margemFora`, e.margemFora, 'estadio', arq, 'margemFora'); if (e.soleira) add(`${base}.soleira`, e.soleira, 'estadio', arq, 'soleira', [], 'm');
    if (e.crista) {
      add(`${base}.crista.raio`, e.crista.raio, 'estadio', arq, 'raio'); add(`${base}.crista.altura`, e.crista.altura, 'estadio', arq, 'altura');
      // claude---(crista-ressalto) claude---(bacia-bb10) numa linha
      for (const k of ['flancoDentro', 'flancoFora'] as const) add(`${base}.crista.${k}`, e.crista[k], 'estadio', arq, k);
    }
    // claude---(bacia-bb10) rebaixo central
    if (e.bacia) for (const k of ['raioDisco', 'raio', 'profundidade'] as const) add(`${base}.bacia.${k}`, e.bacia[k], 'estadio', arq, k, [], 'm');
    for (const mat of ['metal', 'plastico', 'borracha'] as const) par(`${base}.contato.${mat}`, e.contato[mat], 'estadio', arq);
  }

  // claude---(arena-lab) estádios de laboratório (data/estadios/lab-*.ts): as mesmas chaves que compilar-lab.ts resolve
  for (const e of dados.laboratorios.values()) {
    const arq = `data/estadios/${e.id}.ts`, base = `estadios.${e.id}`;
    const m = (campo: string, v: Valor, unidade = 'm'): void => add(`${base}.${campo}`, v, 'estadio', arq, '', [], unidade);
    const rad = (campo: string, v: Valor): void => m(campo, v, 'rad');
    m('raioPiso', e.raioPiso);
    if (e.perfil.tipo !== 'plano') { rad('perfil.inclinacao', e.perfil.inclinacao); m('perfil.concordancia', e.perfil.concordancia); }
    if (e.perfil.tipo === 'disco') m('perfil.raioDisco', e.perfil.raioDisco);
    (e.cristas ?? []).forEach((c, i) => {
      const k = `cristas.${i}`;
      m(`${k}.raio`, c.raio); m(`${k}.altura`, c.altura); m(`${k}.largura`, c.largura);
      if (c.perfil.tipo === 'degrau') { m(`${k}.subida`, c.perfil.subida); m(`${k}.descida`, c.perfil.descida); }
      (c.entalhes ?? []).forEach(
        (n, j) => { rad(`${k}.entalhes.${j}.angulo`, n.angulo); rad(`${k}.entalhes.${j}.largura`, n.largura); rad(`${k}.entalhes.${j}.borda`, n.borda); }
      );
    });
    if (e.margemFora) m('margemFora', e.margemFora);
    for (const mat of ['metal', 'plastico', 'borracha'] as const) par(`${base}.contato.${mat}`, e.contato[mat], 'estadio', arq);
    const w = e.parede;
    if (!w) continue;
    m('parede.altura', w.altura); rad('parede.inclinacao', w.inclinacao); m('parede.espessura', w.espessura);
    for (const nome of ['aberturas', 'blocos'] as const) {
      const s = w[nome];
      if (!s) continue;
      addCru(`${base}.parede.${nome}.numero`, s.numero, 'estadio', arq, '1', s.largura.fonte); // a fonte do setor
      rad(`parede.${nome}.largura`, s.largura); rad(`parede.${nome}.fase`, s.fase);
    }
    if (w.blocos) m('parede.blocos.altura', w.blocos.altura);
    for (const mat of ['metal', 'plastico', 'borracha'] as const) par(`${base}.parede.contato.${mat}`, w.contato[mat], 'estadio', arq);
  }

  const f = dados.fisica;
  if (f) {
    // claude---(wd-crista) claude---(calibrar-pontas) claude---(f3-normal)
    add('fisica.arFormato', f.arFormato, 'fisica', 'data/fisica.ts', 'arFormato');
    if (f.contatoBolaExato) add('fisica.contatoBolaExato', f.contatoBolaExato, 'fisica', 'data/fisica.ts', 'contatoBolaExato');
    if (f.pontaCsComposta) add('fisica.pontaCsComposta', f.pontaCsComposta, 'fisica', 'data/fisica.ts', 'pontaCsComposta'); // claude---(ray-striker)
    if (f.correcaoChaoMaxima) add('fisica.correcaoChaoMaxima', f.correcaoChaoMaxima, 'fisica', 'data/fisica.ts', 'correcaoChaoMaxima');
    if (f.choqueFechamentoGeometrico) add(
      'fisica.choqueFechamentoGeometrico', f.choqueFechamentoGeometrico, 'fisica', 'data/fisica.ts', 'choqueFechamentoGeometrico'
    );
    if (f.choqueSemQuiqueEspeculativo) add(
      'fisica.choqueSemQuiqueEspeculativo', f.choqueSemQuiqueEspeculativo, 'fisica', 'data/fisica.ts', 'choqueSemQuiqueEspeculativo'
    );
    if (f.choqueNormalLimitada) add('fisica.choqueNormalLimitada', f.choqueNormalLimitada, 'fisica', 'data/fisica.ts', 'choqueNormalLimitada');
    if (f.choqueTangenteMax) add('fisica.choqueTangenteMax', f.choqueTangenteMax, 'fisica', 'data/fisica.ts', 'choqueTangenteMax');
    for (
      const k of [
        'choqueQuiqueGeometrico', 'choqueNormalPorForca', 'choqueVelocidadeForte', 'cristaSegura', 'cristaSeguraVelocidade', 'paradoSegue',
        'normalGradienteExato', 'arSoNoEixo'
      ] as const
    ) if (f[k]) add(`fisica.${k}`, f[k], 'fisica', 'data/fisica.ts', k);
    add('fisica.restituicao', f.restituicao, 'fisica', 'data/fisica.ts', 'restituicao');
    // o giro do lançador mora em data/arcade.ts (fisica.ts aponta para ele); a chave do tuning continua a de fisica
    if (dados.arcade) add('fisica.lancadorRpm', f.lancadorRpm, 'arcade', 'data/arcade.ts', 'lancadorRpm', ['arcade.lancador.rpmMax']);
    else add('fisica.lancadorRpm', f.lancadorRpm, 'fisica', 'data/fisica.ts', 'lancadorRpm');
    for (const [chave, p] of Object.entries(f.materiais)) par(`fisica.materiais.${chave}`, p, 'materiais', 'data/fisica.ts');
    // claude---(f2b-ligar) contato macio: elasticidade por material e o choque de referência (compilar-materiais.ts)
    for (const [mat, el] of Object.entries(f.elasticidade ?? {})) {
      add(`fisica.elasticidade.${mat}.E`, el.E, 'materiais', 'data/fisica.ts', 'E');
      add(`fisica.elasticidade.${mat}.nu`, el.nu, 'materiais', 'data/fisica.ts', 'nu');
    }
    for (const [campo, x] of Object.entries(f.contatoMacio ?? {})) if (typeof x !== 'boolean') add(
      `fisica.contatoMacio.${campo}`, x, 'materiais', 'data/fisica.ts', campo
    );
    for (const [mat, p] of Object.entries(f.madeira ?? {})) par(`fisica.madeira.${mat}`, p, 'materiais', 'data/fisica.ts'); // claude---(pos-rodada)
    for (const [campo, x] of Object.entries(f.mesa ?? {})) add(`fisica.mesa.${campo}`, x, 'fisica', 'data/fisica.ts', campo);
  }
  if (dados.arcade) {
    // claude---(lancamento-forca) ligado, forcaJogador
    for (const c of ['forcaMin', 'forcaMax', 'ligado', 'forcaJogador'] as const) {
      const x = dados.arcade.lancador[c]; if (x) add(`arcade.lancador.${c}`, x, 'arcade', 'data/arcade.ts', c);
    }
    // claude---(arcade-choque) claude---(arcade-feel) os botões da batalha (choque, giro, estabilidade...): arcade.<grupo>.<campo>
    for (const [grupo, campos] of Object.entries(dados.arcade)) if (grupo !== 'lancador') for (const [campo, x] of Object.entries(campos ?? {})) {
      if (!x) continue;
      // claude---(atributos-v4) um nível a mais (arcade.v4.<regra>.<campo>): o objeto sem `fonte` é uma subconfiguração, não um valor
      if (!('fonte' in (x as object))) {
        for (const [sub, y] of Object.entries(x as Record<string, Valor>)) add(`arcade.${grupo}.${campo}.${sub}`, y, 'arcade', 'data/arcade.ts', sub);
      } else add(`arcade.${grupo}.${campo}`, x as Valor, 'arcade', 'data/arcade.ts', campo);
    }
  }
  for (const [campo, v] of Object.entries(dados.regras ?? {})) addCru(`regras.${campo}`, v, 'regras', 'data/regras.ts', unidadeDe(campo), null);
  for (const [g, campos] of Object.entries(dados.controles ?? {})) for (const [campo, x] of Object.entries(campos)) add(
    `controles.${g}.${campo}`, x as Valor, 'arcade', 'data/controles.ts', campo
  );
  const v = dados.vfx;
  if (v) {
    const grupo = (nome: 'impulsoBeyBey' | 'forcaEstadio', unidade: string): void => {
      for (const [nivel, x] of Object.entries(v[nome])) addCru(`vfx.${nome}.${nivel}`, x, 'vfx', 'data/vfx/impactos.ts', unidade, v.fonte);
    };
    grupo('impulsoBeyBey', 'N·s');
    grupo('forcaEstadio', 'N');
    addCru('vfx.deslizamentoMinimoMs', v.deslizamentoMinimoMs, 'vfx', 'data/vfx/impactos.ts', 'm/s', v.fonte);
  }
  const ordem = (p: Parametro): string => `${BLOCOS.indexOf(p.bloco)}|${p.chave}`;
  return lista.sort((a, b) => (ordem(a) < ordem(b) ? -1 : 1));
}

/** Chaves que as compilações resolveram (para o teste cruzar com o catálogo). */
export function chavesResolvidas(dados: Dados): string[] {
  return [...efetivosDasCompilacoes(dados).keys()].sort();
}
