// claude---(testes-camadas)
// Quando o portão roda a camada pesada (L2, *.pesado.test.ts). Puro: recebe a lista de arquivos do diff contra o master (ou null, se não deu
// para calculá-lo) e o resultado da conferência dos glb de public/modelos (ignorado pelo git: compara o conteúdo, não o diff).
// Conservador (plano-testes-camadas.md + Astra): na dúvida, roda.

export interface Regra { readonly motivo: string; readonly casa: RegExp }

/** O que, ao mudar, pode quebrar uma prova pesada. */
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
}

const normal = (a: string): string => a.replace(/\\/g, '/').replace(/^\.\//, '');

export function decidirPesados({ arquivos, glbEmDesacordo, tudo }: EntradaGatilho): Decisao {
  const motivos: string[] = [];
  if (tudo) motivos.push('--tudo: roda sempre');
  if (arquivos === null) motivos.push('não deu para calcular o diff contra o master: roda por segurança');
  else {
    const vistas = new Set<number>();
    for (const bruto of arquivos) {
      const a = normal(bruto);
      REGRAS.forEach((r, i) => {
        if (vistas.has(i) || !r.casa.test(a)) return;
        vistas.add(i);
        motivos.push(`${a}: ${r.motivo}`);
      });
    }
  }
  for (const g of glbEmDesacordo) motivos.push(`glb de public/modelos em desacordo: ${g}`);
  if (motivos.length) return { roda: true, motivos };
  return { roda: false, motivos: [`nenhum arquivo do diff (${arquivos?.length ?? 0}) toca a camada pesada e os glb estão em acordo`] };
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
