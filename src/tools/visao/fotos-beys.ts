// claude---(janela-arcade)
// "Fotos" dos beys para os cartões da janela arcade: cada public/modelos/<id>.glb renderizado uma vez num renderer
// offscreen (vista 3/4 de cima, fundo transparente) e guardado como dataURL. Um contexto WebGL só, descartado no fim,
// em vez de 10 contextos vivos. Mora em visao/ porque usa three (a pasta painel-arcade/ não tem pacote).
import * as THREE from 'three';
import { cederQuandoEstourar } from './ceder-vez.ts'; // claude---(desempenho-boot)
import { Modelos } from './modelos-batalha.ts';

/** Elevação da câmera (rad): 3/4 de cima. */
const ELEVACAO = (35 * Math.PI) / 180;
/** Giro em torno do eixo, para a face não ficar de frente chapada. */
const AZIMUTE = (25 * Math.PI) / 180;
const FOV = 30;

/**
 * Renderiza um a um (na ordem de `ids`) e chama `aoFoto(id, url)` a cada um; url null = sem .glb (o cartão fica sem foto).
 * `lado` em pixels (quadrado). claude---(selecao-c) `folga`: quanto da esfera envolvente cabe na distância da câmera (0,85 = a foto de sempre, que
 * enche o quadro; 1,1 = o bey inteiro com margem, para a grade larga do layout C).
 */
export async function fotografarBeys(
  ids: readonly string[], aoFoto: (id: string, url: string | null) => void, lado = 192, folga = 0.85
): Promise<void> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(lado, lado, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setClearColor(0x000000, 0);
    const modelos = new Modelos(renderer);
    const cena = new THREE.Scene();
    cena.add(new THREE.HemisphereLight(0xffffff, 0x334455, 1.1));
    const sol = new THREE.DirectionalLight(0xffffff, 1.6);
    sol.position.set(0.3, 1, 0.4);
    cena.add(sol);
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.001, 5);
    const ceder = cederQuandoEstourar(8); // claude---(desempenho-boot) um bey por tarefa: o jogo pinta entre as fotos
    for (const id of ids) {
      await ceder();
      const glb = await modelos.carregar(id);
      if (!glb) { aoFoto(id, null); continue; }
      const obj = glb.clone(true);
      cena.add(obj);
      const esfera = new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere());
      // a esfera envolve o disco com folga (o bey é baixo e largo): 0,85 dela enche o quadro sem cortar a roda na vista 3/4
      const dist = (esfera.radius / Math.sin(((FOV / 2) * Math.PI) / 180)) * folga;
      camera.position.set(
        esfera.center.x + dist * Math.cos(ELEVACAO) * Math.sin(AZIMUTE),
        esfera.center.y + dist * Math.sin(ELEVACAO),
        esfera.center.z + dist * Math.cos(ELEVACAO) * Math.cos(AZIMUTE),
      );
      camera.lookAt(esfera.center);
      camera.updateProjectionMatrix();
      await renderer.compileAsync(obj, camera, cena); // claude---(desempenho-boot) o shader novo compila fora da thread (medido: 1,7 s parado num glb)
      renderer.render(cena, camera);
      aoFoto(id, renderer.domElement.toDataURL('image/png'));
      cena.remove(obj);
    }
  } finally {
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
