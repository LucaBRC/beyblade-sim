// claude---(catalogo)
// Lista cada número físico ou de jogo de data/: chave (a do tuning), valor efetivo, unidade, faixa, fonte, arquivo.
// Anda sobre Dados e roda as compilações com o ouvinte do resolver para pegar o valor efetivo de cada chave
// (o do arFormato é a média geométrica, não o meio da faixa). Não toca em disco: quem escreve o markdown é
// src/tools/catalogo/. Fora da lista, de propósito: os *.gerado.ts (geometria, contornos, alturas), saída do pipeline.
import type { Fonte, Valor } from './autoria.ts';
import { observarResolucoes, resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { compilarArena } from './compilar-arena.ts';
import { compilarMesa } from './compilar-mesa.ts'; // claude---(pos-rodada)
import { compilarBey } from './compilar-bey.ts';
import { compilarLancador, compilarForca } from './compilar-lancador.ts'; // claude---(lancamento-forca) compilarForca
import { compilarArcade, compilarParamsAtributos, ds3Ligado, oficinaLigada, partidaLigada } from './compilar-arcade.ts'; import { cenarioEscolhido, lancador3dLigado } from './visual-ligado.ts'; /* claude---(leva-lancador-cenario) */ // claude---(leva-efeitos-sons) ds3Ligado claude---(batalha-serie-relogio) partidaLigada claude---(arcade-choque) claude---(arcade-regras) claude---(oficina-tela) oficinaLigada
import { compilarControles } from './compilar-controles.ts'; // claude---(controles-manuais)
import { compilarMateriais } from './compilar-materiais.ts';
import { compilarEstadioLab } from './compilar-lab.ts'; // claude---(arena-lab)
import type { ParMaterial } from './tipos.ts';
import { folhasDaPonta, folhasDosModos } from './parametros-ponta.ts'; // claude---(sistema-4d)
import { modosParaCompilar } from './modos-bey.ts'; // claude---(sistema-4d)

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

/** Unidade SI por campo. Campo novo sem unidade aqui = erro (obriga a escolher). `1` = adimensional. */
const UNIDADES: Record<string, string> = {
  massa: 'kg', raio: 'm', raioGiro: 'm', estabilidadeLivre: '1', altura: 'm', flancoDentro: 'm', flancoFora: 'm', alturaDaRoda: 'm', clearWheelSobARoda: 'm', trackSobARoda: 'm', faceSobARoda: 'm', margemFora: 'm', // claude---(crista-ressalto) claude---(integra-assets)
  atrito: '1', restituicao: '1', escoamento: 'm/s', arFormato: '1', contatoBolaExato: '0/1', choqueSemQuiqueEspeculativo: '0/1', choqueFechamentoGeometrico: '0/1', correcaoChaoMaxima: 'm/s', normalGradienteExato: '0/1', arSoNoEixo: '0/1', choqueNormalLimitada: '0/1', choqueTangenteMax: '1', choqueNormalPorForca: '0/1', choqueQuiqueGeometrico: '0/1', choqueVelocidadeForte: 'm/s', cristaSegura: '0/1', cristaSeguraVelocidade: 'm/s', paradoSegue: '0/1', escala: '1', escalaAltura: '1',
  lancadorRpm: 'rad/s', forcaMin: '1', forcaMax: '1', forcaJogador: '1', forca: 'N', aceleracao: 'm/s²', inicio: '1', ar: '1', ponta: '1', pancada: '1', conservar: '1', parede: '1', modelo: '0/1/2', notaK: '1/nota', /* claude---(atributos-v3) */ handicapMassa: '1', recuo: '1', inclinacao: '1', elastico: '1/s', tetoElastico: '1', /* claude---(balanceamento-v3) */ ganho: '1', pressao: '1', desgaste: '1', janela: 's', /* claude---(triangulo-tipos-2) */ /* claude---(triangulo-tipos) */ firmeza: '1/s', amortecimento: '1/s', folga: '°', tracao: '1', velocidade: '1', hp: '1', escalaDano: 'rad/s/(N·s)', tetoDano: '1', rampa: 's', pisoAtributo: '1', tetoAtributo: '1', empurraoTipo: '1', limiteMin: '1', limiteMax: '1', atkBase: '1', atkTopo: '1', defBase: '1', defTopo: '1', staBase: 's', staTopo: 's', pesoSmash: '1', pesoRedonda: '1', pesoForma: '1', pesoBorracha: '1', formulaTipo: '1', amplitude: '1', presaMin: '1', presaMax: '1', baseAtaqueAtk: '1', baseAtaqueDef: '1', baseAtaqueSta: '1', baseDefesaAtk: '1', baseDefesaDef: '1', baseDefesaSta: '1', baseStaminaAtk: '1', baseStaminaDef: '1', baseStaminaSta: '1', baseEquilibrioAtk: '1', baseEquilibrioDef: '1', baseEquilibrioSta: '1', medianaAtk: '1', escalaAtk: '1', medianaDef: '1', escalaDef: '1', medianaSta: 's', escalaSta: 's', staRelativa: '1' /* claude---(sta-relativa) */, familia: '1' /* claude---(busca-familia) */, teto: '1' /* claude---(teto-devolucao) */, // claude---(atributos-tipo) claude---(arcade-regras) claude---(ponta-johnson) sem anguloTransicaoFlat; claude---(arcade-choque) forca, ar; claude---(arcade-feel) firmeza claude---(cambaleio-folga) folga claude---(ima-centro) aceleracao, inicio claude---(ganho-giro) conservar claude---(arcade-status) modelo claude---(lancamento-forca) for
  inicial: '1', enchePorSegundo: '1/s', porBatida: '1', custo: '1', duracao: 's', impulso: 'm/s', custoGiro: '1', ataque: '1', defesa: '1', coice: '1', devolve: '1', giroPonta: '1', perfeitoS: 's', perfeitoMult: '1', previsao: 's', puxada: '1', velocidadeMax: 'm/s', afastar: '1', bordaFracao: '1', puxadaCentro: '1', cadencia: 's', alcance: 'm', perdendo: '1', pBloqueio: '1', erroLeitura: '1', cedeS: 's', ligado: '0/1', soPrimeiro: '0/1', tetoChoque: '1', preparacaoS: 's', recuperacaoS: 's', recuperacaoErroS: 's', recuperacaoAtrito: '1', recuperacaoDefesa: '1', recuperacaoErroDefesa: '1', nivel: '1', reacaoFacil: 's', reacaoMedio: 's', reacaoDificil: 's', erroFacil: '1', erroMedio: '1', erroDificil: '1', velRapida: 'm/s', velLenta: 'm/s', teleguiada: '0/1', guiaCadaS: 's', guiaAceleracao: 'm/s²', vazia: '0/1', duasFases: '0/1', travaS: 's', coneCos: '1', toqueCusto: '1', toqueSen: '1', statusGolpe: '0/1', statusK: '1', statusPrepS: 's', cadaS: 's', giroMin: '1', serie: '0/1', relogioS: 's', folgaGiro: '1', // claude---(investida-guiada) claude---(cpu-esperta) claude---(teto-primeiro-choque) soPrimeiro claude---(batalha-serie-relogio) claude---(batalha-ativa)
  // claude---(gameplay-v2) ligado: toggle; claude---(ponta-johnson) sem anguloTransicaoFlat; claude---(arcade-choque) forca, ar; claude---(arcade-feel) firmeza claude---(controles-manuais) os golpes manuais
  pontosRingOut: 'pontos', pontosSleepOut: 'pontos', pontosParaVencer: 'pontos',
  E: 'Pa', escolha: '0 a 7', nu: '1', vReferencia: 'm/s', massaReferencia: 'kg', raioBorracha: 'm', largura: 'm', profundidade: 'm', queda: 'm', efeitos: '0/1', sons: '0/1', /* claude---(leva-efeitos-sons) toggles dos efeitos e dos sons do 3DS; claude---(leva-lancador-cenario) escolha do cenário */ // claude---(f2b-ligar) contato macio; claude---(pos-rodada) mesa
};
export function unidadeDe(campo: string): string {
  const u = UNIDADES[campo];
  if (u === undefined) throw new Error(`catálogo: campo '${campo}' sem unidade em UNIDADES (src/content/parametros.ts)`);
  return u;
}

const PASTA_PECA = { tips: 'tips', tracks: 'tracks', metalWheels: 'metal-wheels', clearWheels: 'clear-wheels', faces: 'faces' } as const;

/** Valor efetivo de cada chave que as compilações resolvem (todos os beys, estádios, materiais e o lançador). */
function efetivosDasCompilacoes(dados: Dados): Map<string, number> {
  const vistos = new Map<string, number>();
  observarResolucoes((chave, v) => vistos.set(chave, v));
  try {
    for (const [id, b] of dados.beys) for (const modo of modosParaCompilar(b)) compilarBey(id, dados, modo); // claude---(sistema-4d) cada modo
    for (const id of dados.estadios.keys()) { compilarArena(id, dados); compilarMesa(id, dados); } // claude---(pos-rodada)
    for (const e of dados.laboratorios.values()) compilarEstadioLab(e, dados.tuning); // claude---(arena-lab)
    if (dados.fisica) compilarMateriais(dados);
    // claude---(f2b-ligar) o contato macio vem desligado (contatoMacio.ligado = false): as chaves dele contam como usadas
    // pela compilação com ele ligado, a que o resolve quando o botão vira
    const cm = dados.fisica?.contatoMacio;
    if (dados.fisica && cm && !cm.ligado) compilarMateriais({ ...dados, fisica: { ...dados.fisica, contatoMacio: { ...cm, ligado: true } } });
    if (dados.arcade) { compilarLancador(dados); compilarForca(dados); // claude---(lancamento-forca)
    compilarArcade(dados); compilarParamsAtributos(dados); oficinaLigada(dados); partidaLigada(dados); ds3Ligado(dados); lancador3dLigado(dados); cenarioEscolhido(dados); /* claude---(batalha-serie-relogio) claude---(leva-efeitos-sons) claude---(leva-lancador-cenario) */ } compilarControles(dados); // // claude---(arcade-choque) claude---(arcade-regras) claude---(oficina-tela) o toggle da Oficina
  } finally { observarResolucoes(null); }
  return vistos;
}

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
    add(`${base}.escala`, e.escala, 'estadio', arq, 'escala'); if (e.escalaAltura) add(`${base}.escalaAltura`, e.escalaAltura, 'estadio', arq, 'escalaAltura'); // claude---(estadios-ajuste)
    add(`${base}.margemFora`, e.margemFora, 'estadio', arq, 'margemFora'); if (e.soleira) add(`${base}.soleira`, e.soleira, 'estadio', arq, 'soleira', [], 'm'); // claude---(soleira-ajuste)
    if (e.crista) {
      add(`${base}.crista.raio`, e.crista.raio, 'estadio', arq, 'raio'); add(`${base}.crista.altura`, e.crista.altura, 'estadio', arq, 'altura');
      for (const k of ['flancoDentro', 'flancoFora'] as const) add(`${base}.crista.${k}`, e.crista[k], 'estadio', arq, k); // claude---(crista-ressalto) claude---(bacia-bb10) numa linha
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
      (c.entalhes ?? []).forEach((n, j) => { rad(`${k}.entalhes.${j}.angulo`, n.angulo); rad(`${k}.entalhes.${j}.largura`, n.largura); rad(`${k}.entalhes.${j}.borda`, n.borda); });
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
    add('fisica.arFormato', f.arFormato, 'fisica', 'data/fisica.ts', 'arFormato'); if (f.contatoBolaExato) add('fisica.contatoBolaExato', f.contatoBolaExato, 'fisica', 'data/fisica.ts', 'contatoBolaExato'); if (f.correcaoChaoMaxima) add('fisica.correcaoChaoMaxima', f.correcaoChaoMaxima, 'fisica', 'data/fisica.ts', 'correcaoChaoMaxima'); if (f.choqueFechamentoGeometrico) add('fisica.choqueFechamentoGeometrico', f.choqueFechamentoGeometrico, 'fisica', 'data/fisica.ts', 'choqueFechamentoGeometrico'); if (f.choqueSemQuiqueEspeculativo) add('fisica.choqueSemQuiqueEspeculativo', f.choqueSemQuiqueEspeculativo, 'fisica', 'data/fisica.ts', 'choqueSemQuiqueEspeculativo'); if (f.choqueNormalLimitada) add('fisica.choqueNormalLimitada', f.choqueNormalLimitada, 'fisica', 'data/fisica.ts', 'choqueNormalLimitada'); if (f.choqueTangenteMax) add('fisica.choqueTangenteMax', f.choqueTangenteMax, 'fisica', 'data/fisica.ts', 'choqueTangenteMax'); for (const k of ['choqueQuiqueGeometrico', 'choqueNormalPorForca', 'choqueVelocidadeForte', 'cristaSegura', 'cristaSeguraVelocidade', 'paradoSegue', 'normalGradienteExato', 'arSoNoEixo'] as const) if (f[k]) add(`fisica.${k}`, f[k], 'fisica', 'data/fisica.ts', k); // claude---(wd-crista) claude---(calibrar-pontas) claude---(f3-normal)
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
    for (const [campo, x] of Object.entries(f.contatoMacio ?? {})) if (typeof x !== 'boolean') add(`fisica.contatoMacio.${campo}`, x, 'materiais', 'data/fisica.ts', campo);
    for (const [mat, p] of Object.entries(f.madeira ?? {})) par(`fisica.madeira.${mat}`, p, 'materiais', 'data/fisica.ts'); // claude---(pos-rodada)
    for (const [campo, x] of Object.entries(f.mesa ?? {})) add(`fisica.mesa.${campo}`, x, 'fisica', 'data/fisica.ts', campo);
  }
  if (dados.arcade) {
    for (const c of ['forcaMin', 'forcaMax', 'ligado', 'forcaJogador'] as const) { const x = dados.arcade.lancador[c]; if (x) add(`arcade.lancador.${c}`, x, 'arcade', 'data/arcade.ts', c); } // claude---(lancamento-forca) ligado, forcaJogador
    // claude---(arcade-choque) claude---(arcade-feel) os botões da batalha (choque, giro, estabilidade...): arcade.<grupo>.<campo>
    for (const [grupo, campos] of Object.entries(dados.arcade)) if (grupo !== 'lancador') for (const [campo, x] of Object.entries(campos ?? {})) if (x) add(`arcade.${grupo}.${campo}`, x as Valor, 'arcade', 'data/arcade.ts', campo);
  }
  for (const [campo, v] of Object.entries(dados.regras ?? {})) addCru(`regras.${campo}`, v, 'regras', 'data/regras.ts', unidadeDe(campo), null);
  for (const [g, campos] of Object.entries(dados.controles ?? {})) for (const [campo, x] of Object.entries(campos)) add(`controles.${g}.${campo}`, x as Valor, 'arcade', 'data/controles.ts', campo);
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
