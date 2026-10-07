// claude---(pacote-no-portao)
// O teste "o pacote tem os recursos que exige", registrado sobre uma raiz: a do repositório no pesado de verdade (pacote-recursos.pesado.test.ts) e uma
// raiz temporária na prova do contrato (pacote-recursos/pacote.fixture.ts). Com PORTAO_EXIGE_ASSETS=1 (o portão) a falta de qualquer recurso exigido
// reprova, listando o que falta; sem a variável (agente na worktree) pula, com o motivo no nome.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { expect } from 'vitest';
import { faltasDoPacote, idsDosGlbs, itAssets } from './exige-assets.ts'; // claude---(modos-malhas) idsDosGlbs: os beys e os glb de modo
import { SONS_OBRIGATORIOS } from './pacote-recursos/sons.ts';

const { conferirRecursos } = createRequire(import.meta.url)('../../electron/politica.cjs') as {
  conferirRecursos: (pasta: string, ids: readonly string[], sonsObrigatorios: readonly string[]) => { modelos: number; sons: number };
};

export function testePacote(raiz: string): void {
  const f = faltasDoPacote(raiz);
  const motivo = f.exigidas.length > 0 ? ` [pula sem PORTAO_EXIGE_ASSETS=1: faltam ${f.exigidas.length} recurso(s) do pacote em public/]` : '';
  // o que existe também tem de valer: a mesma conferência do app:pacote (glb com cabeçalho e tamanho certos, o manifesto com cada nome de som que o
  // jogo toca, cada wav)
  itAssets(`o pacote tem os recursos que exige: um glb válido por bey e por modo com malha, o manifesto e os sons${motivo}`, f, () => {
    const ids = idsDosGlbs(raiz);
    expect(conferirRecursos(join(raiz, 'public'), ids, SONS_OBRIGATORIOS).modelos).toBe(ids.length);
  });
}
