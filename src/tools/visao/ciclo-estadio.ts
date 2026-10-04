// claude---(arenas-codex)
// claude---(integra-assets) Os ids que entram depois do BB-10: laboratórios, depois os estádios de grade do acervo (data/estadios/estadio-*.ts).
export const idsDosEstadios = (d: { readonly estadios: ReadonlyMap<string, unknown>; readonly laboratorios: ReadonlyMap<string, unknown> }): string[] =>
  [...d.laboratorios.keys(), ...[...d.estadios.keys()].filter((id) => id !== 'bb10')];

// Seleção pura: BB-10, padrão (se carregado), outros laboratórios na ordem fornecida.
export function proximoEstadio(atual: string, ids: readonly string[]): string {
  const ciclo = [...new Set(['bb10', ...(ids.includes('lab-padrao') ? ['lab-padrao'] : []), ...ids])];
  return ciclo[(ciclo.indexOf(atual) + 1) % ciclo.length]!;
}

/** Compatibilidade com ?estadio=lab; id desconhecido ou ausente abre o BB-10. */
export function estadioDaUrl(valor: string | null, ids: readonly string[]): string {
  const id = valor === 'lab' ? 'lab-padrao' : valor;
  return id !== null && ids.includes(id) ? id : 'bb10';
}
