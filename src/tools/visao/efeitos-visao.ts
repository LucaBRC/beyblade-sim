// claude---(a1-colunas)
// Os efeitos da tela de batalha: marcas de depuração (C), VFX, Impacto (câmera viva), MetalTela e o som, ligados entre si. Saiu de main.ts pelo
// limite de 200 linhas; o que depende da rodada ou da interface chega por função (raio, enquadrar, bloqueado), porque a interface nasce depois.
import * as THREE from 'three';
import type { Dados } from '../../content/carregar.ts';
import { DT } from '../../sim/mundo.ts';
import { CADA_CONTATO } from './batalha.ts';
import type { Rodada } from './batalha.ts';
import { Depuracao } from './depuracao.ts'; // claude---(debug-c) o C virou o modo de depuração inteiro
import { Impacto } from './impacto/impacto.ts';
import type { Modelos } from './modelos-batalha.ts';
import type { PalcoBatalha } from './palco-batalha.ts';
import type { Painel } from './painel.ts';
import { Sfx } from './sfx/sfx.ts';
import { MetalTela } from './vfx/direcoes/metal-tela.ts'; // claude---(vfx-astra)
import { limiaresDe } from './vfx/niveis.ts';
import { fonteDaUrl } from './vfx/rastro-fonte.ts'; // claude---(rastro-visao)
import { Vfx } from './vfx/vfx.ts';

export interface EntradaEfeitos {
  readonly palco: PalcoBatalha; readonly dados: Dados; readonly cores: readonly number[]; readonly modelos: Modelos; readonly painel: Painel;
  /** raio de saída do estádio atual, m */
  readonly raio: () => number;
  readonly enquadrar: () => void;
  /** a seleção ou a transição estão abertas (a interface, criada depois, responde) */
  readonly bloqueado: () => boolean;
}

export function montarEfeitos({ palco, dados, cores, modelos, painel, raio, enquadrar, bloqueado }: EntradaEfeitos) {
  const { renderer, cena, hemi, sol, camera, controles } = palco;
  const marcadores = cores.map(() => new THREE.Mesh(new THREE.SphereGeometry(0.0015), new THREE.MeshBasicMaterial({ color: 0x33ff88 })));
  const depuracao = new Depuracao(cores); // claude---(debug-c) marcas de choque, vetores, rastro e ponto verde só no C
  cena.add(...marcadores, depuracao.grupo);
  // claude---(vfx) os rastros de linha agora são do Vfx (alimentados no tempo do render)
  if (!dados.vfx) throw new Error('data/vfx/impactos.ts não carregou: ' + dados.erros.join('; '));
  const vfx = new Vfx({ cena, camera, renderer, hemi, sol, limiares: limiaresDe(dados.vfx), cores: cores, dtContato: CADA_CONTATO * DT });
  // claude---(impacto-arena)
  const impacto = new Impacto(
    { vfx, camera, controles, cena, limiares: limiaresDe(dados.vfx), raio, enquadrar, ocupado: (e) => painel.digitando(e) || bloqueado() }
  );
  const metal = new MetalTela(vfx, camera, controles); // claude---(vfx-astra)
  modelos.preparar = (o) => vfx.aquecer(o); // claude---(vfx-desempenho) shaders do glb compilados antes de ele aparecer
  // claude---(impacto-arena) as malhas das ondas entram no aquecimento // claude---(vfx-desempenho) cena e bloom, em paralelo com o carregamento
  impacto.preparar(); const aquecida = vfx.aquecer();
  const sfx = new Sfx(limiaresDe(dados.vfx), window); // claude---(sfx-gemini)
  vfx.nucleo.aoEvento = (ev) => { sfx.aoEvento(ev); impacto.aoEvento(ev); }; // claude---(sfx-gemini) claude---(impacto-arena)
  // claude---(debug-c)
  {
    const aoTick = vfx.nucleo.aoTick.bind(vfx.nucleo);
    vfx.nucleo.aoTick = (r, ch) => {
      depuracao.registrar(r, ch); if (metal.ativo) vfx.ponte.motor.golpesMetal.registrar(r.mundo.tick, r.controle?.controles.ver()); aoTick(r, ch);
    };
}
  vfx.fonte = fonteDaUrl(location.search); // claude---(rastro-visao)
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    vfx.redimensionar(window.innerWidth, window.innerHeight); // claude---(vfx)
  });
  /** a cada quadro: ponto verde do contato, marcas de choque e rastro da trajetória, só no C */
  const quadroDepuracao = (rodada: Rodada, beys: readonly THREE.Group[]): void => {
    rodada.mundo.corpos.forEach((c, lado) => {
      const m = marcadores[lado]!;
      m.visible = depuracao.ligado && c.contato !== null && vfx.nucleo.poses.ultimo <= vfx.nucleo.tickRender; // claude---(debug-c) ponto verde só no C
      if (c.contato) m.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
    });
    depuracao.quadro(vfx.nucleo.tickRender, beys, rodada.mundo.corpos); // claude---(debug-c)
    vfx.rastros.forEach((r) => { r.linha.visible = depuracao.ligado; }); // claude---(debug-c) rastro da trajetória só no C
  };
  return { quadroDepuracao, depuracao, vfx, impacto, metal, sfx, aquecida };
}
