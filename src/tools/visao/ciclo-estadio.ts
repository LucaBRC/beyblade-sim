// claude---(arenas-codex)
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
