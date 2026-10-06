// claude---(leva-thingiverse)
// Cor real de cada peça do Thingiverse (o STL não tem cor) e o render de conferência (cima e lado):
//   node pipeline/cores-thingiverse.ts [id ...]   -> D:/beyblade/renders/levas-tudo/<id>/cima.png e lado.png (Blender sem janela)
// É arte, não física. `fonte` diz de onde veio a cor. Emblema do face bolt: nenhuma destas peças é face (não se aplica).
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { PECAS_THINGIVERSE, arquivoFisica } from './pecas-thingiverse.ts';

type Acabamento = 'metal' | 'plastico' | 'translucido' | 'borracha';
interface Cor { readonly cor: readonly [number, number, number]; readonly acabamento: Acabamento }
interface CorDaPeca { readonly partes: readonly Cor[]; readonly fonte: string }

const FANDOM = 'foto oficial da peça (Takara Tomy, via beyblade.fandom.com)';
export const CORES: Record<string, CorDaPeca> = {
  'tr-160': { partes: [{ cor: [0.48, 0.18, 0.82], acabamento: 'plastico' }], fonte: `${FANDOM}: Track_160_img1.jpg (violeta)` },
  'tr-sr200': { partes: [{ cor: [0.05, 0.55, 0.38], acabamento: 'plastico' }], fonte: `${FANDOM}: Track_sr200_img.jpg (verde esmeralda)` },
  'bo-bsf': { partes: [{ cor: [0.85, 0.18, 0.08], acabamento: 'plastico' }], fonte: `${FANDOM}: Bottom_bsf_img.jpg (vermelho)` },
  'bo-bwd': { partes: [{ cor: [0.07, 0.62, 0.52], acabamento: 'plastico' }], fonte: `${FANDOM}: Bottom_bwd_img.jpg (verde-água)` },
  'bo-gf': { partes: [{ cor: [0.20, 0.20, 0.22], acabamento: 'plastico' }], fonte: `${FANDOM}: Bottom_gf_img.jpg (cinza-escuro; o miolo é cinza mais claro)` },
  'bo-sb': { partes: [{ cor: [0.50, 0.16, 0.88], acabamento: 'plastico' }], fonte: `${FANDOM}: Bottom_sb_img1.jpg (violeta)` },
  'bo-wsf': { partes: [{ cor: [0.30, 0.62, 0.85], acabamento: 'plastico' }], fonte: `${FANDOM}: Bottom_wsf_img.jpg (azul-claro)` },
  'bo-lrf': {
    partes: [{ cor: [0.20, 0.78, 0.90], acabamento: 'translucido' }, { cor: [0.82, 0.12, 0.40], acabamento: 'borracha' }],
    fonte: `${FANDOM}: Bottom_lrf_img.jpg (corpo ciano translúcido, borracha rosa-magenta)`
  },
  'bo-cf-thingiverse': { partes: [{ cor: [0.30, 0.20, 0.78], acabamento: 'plastico' }], fonte: `${FANDOM}: Bottom_cf_img.jpg (violeta-azulado)` },
  'bo-pf-thingiverse': {
    partes: [{ cor: [0.55, 0.14, 0.10], acabamento: 'plastico' }], fonte: `${FANDOM}: Performance_Tip_-_PF.png (render do jogo, vermelho-escuro)`
  },
  'mw-clay': { partes: [{ cor: [0.92, 0.92, 0.92], acabamento: 'plastico' }], fonte: `${FANDOM}: Clay.png e LightWheelClay.jpg (Light Wheel branca)` },
  'mw-mad': { partes: [{ cor: [0.92, 0.92, 0.92], acabamento: 'plastico' }], fonte: `${FANDOM}: Mad.png e LightWheelMad.jpg (Light Wheel branca)` },
  'mw-cyber': {
    partes: [{ cor: [0.70, 0.03, 0.07], acabamento: 'metal' }],
    fonte:
      'Beywiki (Metal_Fight_Beyblade_-_Wheel_List): "original release ... painted a crimson red"; a foto da Fandom (CYBER.png) é a versão cromada, sem tinta'
  },
  'mw-khaosx': {
    partes: [{ cor: [0.66, 0.68, 0.72], acabamento: 'metal' }],
    fonte: 'sem foto nem página (a roda não existe na Fandom nem na Beywiki): zinco claro, o acabamento padrão das rodas do jogo (paleta.py, Cosmic)'
  },
  'cw-gemios': {
    partes: [{ cor: [0.90, 0.75, 0.20], acabamento: 'translucido' }],
    fonte: `${FANDOM}: GEMIOS.jpg (amarelo-dourado translúcido; os detalhes vermelhos e azuis pintados não entram)`
  },
  'cw-pisces': {
    partes: [{ cor: [0.14, 0.18, 0.28], acabamento: 'translucido' }],
    fonte: `${FANDOM}: PISCES.jpg (fumê azul-escuro translúcido; os dentes de tubarão prateados não entram)`
  },
};

/** O comando do Blender para uma peça: um STL por parte (as de várias malhas usam os STL `<id>-<parte>.stl`). */
export function partesDoRender(id: string): { stl: string; cor: readonly number[]; acabamento: Acabamento }[] {
  const p = PECAS_THINGIVERSE.find((x) => x.id === id)!;
  const cores = CORES[id]!.partes;
  const arqs = p.partes ? p.partes.map((n) => join(ACERVO, `${arquivoFisica(p).replace(/[^/]*$/, '')}${id}-${n}.stl`)) : [join(ACERVO, arquivoFisica(p))];
  return arqs.map((stl, k) => ({ stl, cor: cores[k]!.cor, acabamento: cores[k]!.acabamento }));
}

if (process.argv[1]?.endsWith('cores-thingiverse.ts')) {
  const BLENDER = process.env.BLENDER_EXE ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe';
  const script = join(import.meta.dirname, 'blender/render-peca-stl.py');
  const ids = process.argv.slice(2).length > 0 ? process.argv.slice(2) : PECAS_THINGIVERSE.map((p) => p.id);
  for (const id of ids) {
    const r = spawnSync(
      BLENDER, ['-b', '--factory-startup', '-t', '2', '-P', script, '--', `D:/beyblade/renders/levas-tudo/${id}`, JSON.stringify(partesDoRender(id)), '48'],
      { encoding: 'utf8', timeout: 300_000, windowsHide: true }
    );
    const ok = r.status === 0 && !`${r.stdout}${r.stderr}`.includes('Traceback');
    console.log(`${id}: ${ok ? 'ok' : `FALHOU\n${`${r.stdout}${r.stderr}`.slice(-800)}`}`);
  }
}
