// claude---(sfx-gemini)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { DIRECAO_A, gerarA } from './direcao-a.ts';
import { DIRECAO_B, gerarB } from './direcao-b.ts';
import { EVENTOS, type Evento } from './eventos.ts';
import { normalizar } from './mix.ts';
import { TAXA, gravarWav } from './wav.ts';
import { medir, type Medida } from './medidas.ts';
import { pagina } from './pagina.ts';
import { linhaDoTempo } from './linha-do-tempo.ts';
import { mixarDemo } from './demo.ts';

import { aparar, filtrar, somar, saturar, type Sinal, dbParaLin } from './dsp.ts';
import { somDoAcervo as som } from './acervo.ts';
import { rng, entre, novo } from './dsp.ts';
import { reamostrar } from './wav.ts';

/** Toca `x` com outro pitch (fator > 1 = mais agudo e mais curto), como o playbackRate. */
const pitch = (x: Sinal, f: number) => reamostrar(x, TAXA, TAXA, f);

/** Realce de transiente: soma a diferenÃ§a entre envoltÃ³ria rÃ¡pida e lenta (sÃ³ nos primeiros ms do ataque). */
function transiente(x: Sinal, quanto: number): Sinal {
  const y = x.slice();
  let rap = 0, len = 0;
  const kr = Math.exp(-1 / (0.0008 * TAXA)), kl = Math.exp(-1 / (0.02 * TAXA));
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]!);
    rap = Math.max(a, rap * kr); len = len * kl + a * (1 - kl);
    const g = 1 + quanto * Math.max(0, rap - len) / (rap + 1e-6);
    y[i] = x[i]! * g;
  }
  return y;
}

/** O EQ comum dos choques: corta o grave embolado, tira caixa em 450 Hz e abre a presenÃ§a. */
const eqChoque = (x: Sinal) => filtrar(filtrar(filtrar(x, 'hp', 140), 'pico', 450, 1.2, -3), 'agudos', 4500, 0.7, 3);

/** Camada: som do jogo + procedural, cortados, com a variaÃ§Ã£o da semente (pitch Â±4%, ganho Â±1,5 dB). */
function camada(nomes: readonly string[], semente: number, ganhos: readonly number[], grave = 0): Sinal {
  const p = rng(semente);
  let x = novo(0.05);
  nomes.forEach((n, i) => {
    const v = pitch(aparar(som(n)), entre(p, 0.96, 1.04));
    x = somar(x, v, 0, (ganhos[i] ?? 1) * dbParaLin(entre(p, -1.5, 1.5)));
  });
  if (grave > 0) x = somar(x, filtrar(pitch(x, 0.75), 'lp', 1200), 0, grave);
  return transiente(eqChoque(x), 1.5);
}

// A list of final events to generate
export const EVENTOS_FINAIS = [
  { id: 'contagem_321', alvo: -19 }, { id: 'contagem_go', alvo: -17 }, { id: 'lancamento', alvo: -18 },
  { id: 'ringout', alvo: -17 }, { id: 'parou', alvo: -24 },
  { id: 'choque_leve_1', alvo: -27 }, { id: 'choque_leve_2', alvo: -27 }, { id: 'choque_leve_3', alvo: -27 },
  { id: 'choque_medio_1', alvo: -22 }, { id: 'choque_medio_2', alvo: -22 }, { id: 'choque_medio_3', alvo: -22 },
  { id: 'choque_forte_1', alvo: -18 }, { id: 'choque_forte_2', alvo: -18 }, { id: 'choque_forte_3', alvo: -18 },
  { id: 'choque_fortissimo_1', alvo: -15 }, { id: 'choque_fortissimo_2', alvo: -15 }, { id: 'choque_fortissimo_3', alvo: -15 },
  { id: 'borracha_leve_1', alvo: -26 }, { id: 'borracha_leve_2', alvo: -26 }, { id: 'borracha_leve_3', alvo: -26 },
  { id: 'borracha_forte_1', alvo: -19 }, { id: 'borracha_forte_2', alvo: -19 }, { id: 'borracha_forte_3', alvo: -19 },
];

export function gerarFinal(id: string): Sinal {
  if (id === 'contagem_321') return gerarB('contagem_321');
  if (id === 'contagem_go') return gerarA('contagem_go');
  if (id === 'lancamento') return gerarB('lancamento');
  if (id === 'ringout') return gerarB('ringout');
  if (id === 'parou') return gerarB('parou');
  
  if (id.startsWith('choque_leve_')) {
    const i = parseInt(id.split('_').pop()!);
    return camada(['bey_hit_mm_soft', 'impacto_leve'], i * 11, [1, 0.7]);
  }
  if (id.startsWith('choque_medio_')) {
    const i = parseInt(id.split('_').pop()!);
    // MÃ©dio also used 'impacto_medio_1/2/3' originally, let's keep one generic or mix
    // The original B had: 'impacto_medio_1' for 1, 2 for 2, 3 for 3.
    const suf = 1 + (i % 3);
    return camada(['bey_hit_mm_mid', `impacto_medio_${suf}`], i * 22, [1, 0.7]);
  }
  if (id.startsWith('choque_forte_')) {
    const i = parseInt(id.split('_').pop()!);
    return camada(['bey_hit_mm_hard', 'impacto_forte'], i * 33, [1, 0.8], 0.3);
  }
  if (id.startsWith('choque_fortissimo_')) {
    // "odiei todas as faÃ­scas" - so we remove 'faisca' from the layer
    const i = parseInt(id.split('_').pop()!);
    return saturar(camada(['bey_hit_mm_hard', 'impacto_fortissimo'], i * 44, [1, 0.9], 0.45), 1.6);
  }
  if (id.startsWith('borracha_leve_')) {
    const i = parseInt(id.split('_').pop()!);
    return camada(['borracha_leve', 'bey_hit_mm_soft'], i * 55, [1, 0.25]);
  }
  if (id.startsWith('borracha_forte_')) {
    const i = parseInt(id.split('_').pop()!);
    return saturar(filtrar(camada(['borracha_forte', 'bey_hit_mm_mid'], i * 66, [1, 0.25], 0.3), 'lp', 3500), 3);
  }
  
  throw new Error(`Sem gerador para ${id}`);
}

async function principal() {
  const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');
  const SAIDA = 'D:\\beyblade\\acervo\\sons\\final-gemini';
  mkdirSync(SAIDA, { recursive: true });

  const sons = new Map<string, Float32Array>();
  const linhas: any[] = [];
  
  // Create an object acting like Direcao for the demo
  const mockDirecao = {
    letra: 'F', nome: 'Final', resumo: '', gerar: gerarFinal,
    giroContinuo: () => new Float32Array(0) // No giro in demo
  };

  for (const e of EVENTOS_FINAIS) {
    const x = normalizar(gerarFinal(e.id), e.alvo);
    sons.set(e.id, x);
    writeFileSync(join(SAIDA, `${e.id}.wav`), gravarWav({ taxa: TAXA, canais: [x] }));
    linhas.push({ direcao: 'F', arquivo: `${e.id}.wav`, evento: e.id, alvo: e.alvo, m: medir([x]) });
  }

  // To mix demo we need events with standard names (choque_leve, choque_medio_1, etc)
  const mapDemo = new Map<string, Float32Array>();
  // map generic event names to specific variations for the demo
  for (const e of EVENTOS) {
    if (e.id === 'faisca' || e.id === 'raspao_loop' || e.id === 'tombou' || e.id === 'mesa_madeira' || e.id === 'vitoria' || e.id.startsWith('giro_')) {
      mapDemo.set(e.id, new Float32Array(0)); // silence
      continue;
    }
    if (e.id === 'parede') {
      mapDemo.set(e.id, sons.get('choque_fortissimo_1')!);
      continue;
    }
    // Mapping base events to variation 1
    const t = sons.get(e.id) || sons.get(e.id + '_1') || sons.get(e.id.replace(/_\d+$/, '_1'));
    if (t) {
      mapDemo.set(e.id, t);
    } else {
      mapDemo.set(e.id, new Float32Array(0)); // silence missing ones
    }
  }

  const lt = await linhaDoTempo(RAIZ);
  const demo = mixarDemo(mockDirecao as any, lt, mapDemo);
  writeFileSync(join(SAIDA, `demo-final.wav`), gravarWav({ taxa: TAXA, canais: demo.canais }));
  
  const mDemo = medir(demo.canais);
  
  const fmt = (v: number, c = 1) => (Number.isFinite(v) ? v.toFixed(c) : 'âˆ’âˆž');

  // Generate HTML directly
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>Sons Finais</title><style>
body{font-family:sans-serif;max-width:800px;margin:20px auto;line-height:1.6}
button{margin:4px;padding:8px 16px;cursor:pointer}
</style></head><body>
<h1>Sons Finais do Jogo</h1>
<p>
  <button data-src="demo-final.wav">â–¶ Batalha Demo (${mDemo.duracao.toFixed(1)}s)</button>
</p>
<h2>Eventos</h2>
${EVENTOS_FINAIS.map(e => `
  <div>
    <strong>${e.id}</strong> (alvo: ${e.alvo}):
    <button data-src="${e.id}.wav">â–¶ Ouvir</button>
  </div>
`).join('')}
<script>
let atual=null;
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-src]');if(!b)return;
  if(atual) atual.pause();
  atual = new Audio(b.dataset.src);
  atual.play();
});
</script></body></html>`;
  
  writeFileSync(join(SAIDA, 'ouvir.html'), html);
  
  for (const l of linhas) {
    const med = l.m;
    console.log([l.arquivo.padEnd(28), `pico ${fmt(med.pico)}`, `rms ${fmt(med.rms)}`, `I ${fmt(med.lufsI)}`, `M ${fmt(med.lufsM)}`,
      `alvo ${l.alvo ?? ''}`, `cent ${Math.round(med.centroide)}`, `dom ${Math.round(med.dominante)}`, `sat ${med.saturadas}`, `${med.duracao.toFixed(2)} s`].join('  '));
  }
  console.log(`saÃ­da: ${SAIDA}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await principal();
}
