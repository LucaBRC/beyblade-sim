// claude---(testes-camadas)
// Quando o portão roda a camada pesada (L2, *.pesado.test.ts). Puro: recebe a lista de arquivos do diff contra o master (ou null, se não deu
// para calculá-lo) e o resultado da conferência dos glb de public/modelos (ignorado pelo git: compara o conteúdo, não o diff).
// Conservador (plano-testes-camadas.md + Astra): na dúvida, roda. Duas fontes de "o que os pesados usam", e basta uma delas casar:
//   - o FECHO de imports dos *.pesado.test.ts (fecho.ts): arquivo → o pesado que o alcança; ninguém precisa lembrar de listar o que um pesado passa a importar;
//   - as REGRAS: pastas inteiras (física, dados, pipeline, public, electron, configs) e o que os pesados leem sem importar (data/, public/, o acervo).
// tests/tools/portao-fecho.test.ts exige que cada arquivo do fecho dispare a camada pesada.

/** arquivo (relativo à raiz, com /) → o teste pesado pelo qual o fecho de imports o alcançou. */
export type Fecho = ReadonlyMap<string, string>;

export interface Regra { readonly motivo: string; readonly casa: RegExp }

/** O que, ao mudar, pode quebrar uma prova pesada (pastas inteiras e o que os pesados leem sem importar). */
export const REGRAS: readonly Regra[] = [
  { motivo: 'pipeline, acervo e a lista de glb prontos (pipeline/modelos-prontos.ts)', casa: /^pipeline\// },
  { motivo: 'geometrias e contornos gerados', casa: /^data\/(geometria|contornos)\// },
  { motivo: 'public/ (glb, sons)', casa: /^public\// },
  { motivo: 'electron/ e o pacote', casa: /^electron\// },
  {
    motivo: 'configuração do vite/vitest, tsconfig, dependências e scripts pipeline:* (package.json)',
    casa: /^(vite[\w.-]*\.config\.ts|tsconfig[\w.-]*\.json|package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/,
  },
  { motivo: 'dados dos beys, das peças e do tuning (pilha, geometria, batalha do amortecimento)', casa: /^data\// },
  { motivo: 'física, regras, núcleo e compilação dos dados (a pilha e as batalhas longas)', casa: /^src\/(sim|regras|core|content)\// },
  { motivo: 'a batalha e a bancada que os pesados usam', casa: /^src\/tools\/(visao\/batalha\.ts|bancada\/|node\/)/ },
  { motivo: 'o próprio portão e o gatilho', casa: /^src\/tools\/portao\// },
  { motivo: 'os testes pesados e os de pipeline', casa: /^tests\/(pipeline\/|.*\.pesado\.test\.ts$)/ },
];

export interface Decisao { readonly roda: boolean; readonly motivos: readonly string[] }

export interface EntradaGatilho {
  /** arquivos do diff contra o master (caminhos relativos); null = não deu para calcular */
  readonly arquivos: readonly string[] | null;
  /** o que `compararGlb` achou em desacordo (vazio = em acordo) */
  readonly glbEmDesacordo: readonly string[];
  readonly tudo: boolean;
  /** o fecho de imports dos testes pesados (fecho.ts); obrigatório para ninguém esquecer de passá-lo */
  readonly fecho: Fecho;
}

const normal = (a: string): string => a.replace(/\\/g, '/').replace(/^\.\//, '');
const MOTIVOS_DO_FECHO = 3;

export function decidirPesados({ arquivos, glbEmDesacordo, tudo, fecho }: EntradaGatilho): Decisao {
  const motivos: string[] = [];
  if (tudo) motivos.push('--tudo: roda sempre');
  if (arquivos === null) motivos.push('não deu para calcular o diff contra o master: roda por segurança');
  else {
    const vistas = new Set<number>(), doFecho: string[] = [];
    for (const bruto of arquivos) {
      const a = normal(bruto);
      let casou = false;
      for (const [i, r] of REGRAS.entries()) {
        if (!r.casa.test(a)) continue;
        casou = true;
        if (vistas.has(i)) continue;
        vistas.add(i);
        motivos.push(`${a}: ${r.motivo}`);
      }
      const via = fecho.get(a);
      if (!casou && via !== undefined) doFecho.push(`${a}: importado pelos testes pesados (via ${via})`);
    }
    motivos.push(...doFecho.slice(0, MOTIVOS_DO_FECHO));
    if (doFecho.length > MOTIVOS_DO_FECHO) motivos.push(`… e mais ${doFecho.length - MOTIVOS_DO_FECHO} arquivo(s) que os testes pesados importam`);
  }
  for (const g of glbEmDesacordo) motivos.push(`glb de public/modelos em desacordo: ${g}`);
  if (motivos.length) return { roda: true, motivos };
  return {
    roda: false,
    motivos: [
      `nenhum arquivo do diff (${arquivos?.length ?? 0}) toca o que os pesados importam (${fecho.size} arquivos) `
      + 'nem o que eles leem (as pastas das regras), e os glb estão em acordo',
    ],
  };
}

export interface GlbAtual { readonly valido: boolean; readonly hash: string }

/**
 * Os glb de public/modelos contra data/beys e contra o registro da última pesada verde (hash por bey).
 * `atual` null = a pasta não existe nesta máquina (nada a comparar: os testes de glb pulam sozinhos). `registro` null = nunca houve pesada verde aqui.
 */
export function compararGlb(
  ids: readonly string[], atual: ReadonlyMap<string, GlbAtual> | null, registro: Readonly<Record<string, string>> | null,
): string[] {
  if (atual === null) return [];
  const faltam = ids.filter((id) => !atual.has(id));
  const invalidos = ids.filter((id) => atual.get(id) && !atual.get(id)!.valido);
  const mudaram = registro === null ? [] : ids.filter((id) => atual.get(id)?.valido && atual.get(id)!.hash !== registro[id]);
  const out: string[] = [];
  const mais = (l: string[]): string => `${l.slice(0, 3).join(', ')}${l.length > 3 ? '…' : ''}`;
  if (faltam.length) out.push(`${faltam.length} bey(s) sem glb: ${mais(faltam)}`);
  if (invalidos.length) out.push(`glb inválido: ${mais(invalidos)}`);
  if (mudaram.length) out.push(`${mudaram.length} glb mudou desde a última pesada verde (ou é novo): ${mais(mudaram)}`);
  if (registro === null) out.push('sem registro da última pesada verde nesta worktree (.portao/pesados-ok.json)');
  return out;
}

export const SEM_PUBLIC = 'sem public/modelos: os pesados exigem o checkout principal';

/** O estado dos assets nesta máquina: public/modelos, os recursos que o pacote exige (electron/politica.cjs) e a pasta de peças (fora do pacote). */
export interface SituacaoAssets { readonly temPublic: boolean; readonly presentes: number; readonly total: number; readonly pecas: boolean }

/**
 * As linhas que o portão (e o --explicar) imprimem sobre a decisão: por que os pesados rodam ou pulam e o estado dos assets. Puro.
 * Sem public/modelos (worktree) não há desacordo de glb a contar: o portão só avisa que os pesados exigem o checkout principal.
 */
export function relatorioDoGatilho(d: Decisao, s: SituacaoAssets): string[] {
  const linhas = [`pesados: ${d.roda ? 'RODAM' : 'pulados'}`, ...d.motivos.map((m) => `  - ${m}`)];
  if (!s.temPublic) {
    linhas.push(`  ${SEM_PUBLIC}${d.roda ? ' (aqui eles não rodam: use o portão no principal)' : ''}`);
    return linhas;
  }
  const falta = s.presentes < s.total ? ' (com PORTAO_EXIGE_ASSETS=1, a falta falha)' : '';
  linhas.push(`  recursos que o pacote exige em public/: ${s.presentes}/${s.total}${falta}`);
  if (!s.pecas) linhas.push('  fora do pacote (a Oficina tem fallback): public/modelos/pecas ausente; os testes de glb de peça (pecas-glb) pulam');
  return linhas;
}

/** Os pesados rodam por decisão do gatilho, mas sem public/modelos não há como: o portão marca a etapa como falha, sem gastar a máquina. */
export const pesadosBloqueados = (d: Decisao, s: SituacaoAssets): boolean => d.roda && !s.temPublic;
