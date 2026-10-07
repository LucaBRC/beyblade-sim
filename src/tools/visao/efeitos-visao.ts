// claude---(a1-colunas)
// Os efeitos da tela de batalha: marcas de depuração (C), VFX, Impacto (câmera viva), MetalTela e o som, ligados entre si. Saiu de main.ts pelo
// limite de 200 linhas; o que depende da rodada ou da interface chega por função (raio, enquadrar, bloqueado), porque a interface nasce depois.
import * as THREE from 'three';
import type { Dados } from '../../content/carregar.ts';
import { CHAVE_CAMERA_ORBITAL, CHAVE_EFEITO } from '../../content/efeito-ligado.ts'; // claude---(ux-efeitos)
import { DT } from '../../sim/mundo.ts';
import { AvisoCanto, type TextoAviso } from './aviso-canto.ts'; // claude---(ux-efeitos) claude---(modos-ui)
import { CADA_CONTATO } from './batalha.ts';
import type { Rodada } from './batalha.ts';
import { Depuracao } from './depuracao.ts'; // claude---(debug-c) o C virou o modo de depuração inteiro
import { Impacto } from './impacto/impacto.ts';
import type { Modelos } from './modelos-batalha.ts';
import type { PalcoBatalha } from './palco-batalha.ts';
import type { Painel } from './painel.ts';
import { Sfx } from './sfx/sfx.ts';
import { MetalTela } from './vfx/direcoes/metal-tela.ts'; // claude---(vfx-astra)
import { guardarPaleta } from './selecao/paleta.ts'; // claude---(ux-efeitos)
import { guardarNoPainel } from './painel-guardar.ts'; // claude---(ux-efeitos)
import { EFEITOS, indiceDoValor, valorDoIndice } from './vfx/efeitos-lista.ts'; // claude---(ux-efeitos)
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
  // claude---(ux-efeitos) o efeito (V) e a câmera orbital (O) ficam no painel: a J os mostra e salva, e a tela segue o que a J mudar na hora;
  // o aviso do canto diz o nome
  const aviso = new AvisoCanto(), agora = (): number => performance.now() / 1000;
  let efeitoVisto: number | undefined;
  vfx.aoLook = (i) => { // o V trocou o look: o painel acompanha e o aviso diz qual entrou
    efeitoVisto = guardarNoPainel(painel, CHAVE_EFEITO, valorDoIndice(i), false); // a J salva (o V só mostra)
    aviso.mostrar({ titulo: EFEITOS[i]!.titulo, linha: EFEITOS[i]!.descricao }, agora());
  };
  const efeitoDaJ = (): void => { // a J (ou o disco) mudou o número: a tela troca na hora
    const v = painel.valorDe(CHAVE_EFEITO) ?? 0;
    if (v === efeitoVisto) return;
    efeitoVisto = v;
    vfx.escolherLook(indiceDoValor(v));
  };
  const cameraOrbital = {
    ligada: (): boolean => (painel.valorDe(CHAVE_CAMERA_ORBITAL) ?? 1) >= 0.5,
    gravar: (ligada: boolean): boolean => {
      const ficou = guardarNoPainel(painel, CHAVE_CAMERA_ORBITAL, ligada ? 1 : 0, true) >= 0.5; // a tecla O salva, como a paleta
      const titulo = `Câmera orbital ${ficou ? 'ligada' : 'desligada'}`;
      aviso.mostrar({ titulo, linha: 'A tecla O liga e desliga; a escolha fica salva (e aparece na J, em Visual da batalha).' }, agora());
      return ficou;
    },
  };
  // claude---(impacto-arena)
  const impacto = new Impacto({
    vfx, camera, controles, cena, limiares: limiaresDe(dados.vfx), raio, enquadrar, ocupado: (e) => painel.digitando(e) || bloqueado(), cameraOrbital,
  });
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
  /** a cada quadro: ponto verde do contato, marcas de choque e rastro da trajetória, só no C; claude---(ux-efeitos) e o efeito da J e o aviso do canto */
  const quadroDepuracao = (rodada: Rodada, beys: readonly THREE.Group[]): void => {
    efeitoDaJ(); aviso.desenhar(agora()); // claude---(ux-efeitos)
    rodada.mundo.corpos.forEach((c, lado) => {
      const m = marcadores[lado]!;
      m.visible = depuracao.ligado && c.contato !== null && vfx.nucleo.poses.ultimo <= vfx.nucleo.tickRender; // claude---(debug-c) ponto verde só no C
      if (c.contato) m.position.set(c.contato.ponto.x, c.contato.ponto.y, c.contato.ponto.z);
    });
    depuracao.quadro(vfx.nucleo.tickRender, beys, rodada.mundo.corpos); // claude---(debug-c)
    vfx.rastros.forEach((r) => { r.linha.visible = depuracao.ligado; }); // claude---(debug-c) rastro da trajetória só no C
  };
  const avisar = (t: TextoAviso): void => aviso.mostrar(t, agora()); // claude---(modos-ui) o K da batalha usa a mesma caixa do V
  return { quadroDepuracao, depuracao, vfx, impacto, metal, sfx, aquecida, escolherPaleta: guardarPaleta(painel), avisar }; // claude---(ux-efeitos)
}
