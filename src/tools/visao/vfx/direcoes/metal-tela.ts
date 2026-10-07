// claude---(vfx-astra)
// Câmera e chamada do look. Remove o próprio deslocamento antes dos controles: não acumula deriva. Sem câmera lenta no KO (ux-efeitos).
import * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Vfx } from '../vfx.ts';
import type { Rodada } from '../../batalha.ts';
import './metal.css';

export class MetalTela {
  private readonly call = document.createElement('div');
  private readonly deslocamento = new THREE.Vector3();
  private readonly eixo = new THREE.Vector3();
  private fovAplicado = 0;
  private serial = -1;
  private cameraSerial = -1;
  private idade = Infinity;
  private fimIdade = 0;
  private chamadaIdade = Infinity;
  private mexendo = false;
  private solto = Infinity;
  private estava = false;
  private rodada: Rodada | null = null;
  private readonly vfx: Vfx;
  private readonly camera: THREE.PerspectiveCamera;
  private fimChamou = false;

  constructor(vfx: Vfx, camera: THREE.PerspectiveCamera, controles: OrbitControls) {
    this.vfx = vfx; this.camera = camera;
    this.call.className = 'metal-chamada'; document.body.append(this.call);
    controles.addEventListener('start', () => { this.mexendo = true; this.antes(); });
    controles.addEventListener('end', () => { this.mexendo = false; this.solto = 0; });
  }

  get ativo(): boolean { return this.vfx.ponte.motor.direcao?.sigla === 'M'; }
  get vencedorLiberado(): boolean { return !this.ativo || this.fimIdade >= 0.6; }

  antes(): void {
    this.camera.position.sub(this.deslocamento); this.deslocamento.set(0, 0, 0);
    if (this.fovAplicado !== 0) {
      this.camera.fov -= this.fovAplicado; this.fovAplicado = 0; this.camera.updateProjectionMatrix();
    }
  }

  quadro(dt: number, rodada: Rodada, parado: boolean): void {
    const ativo = this.ativo, m = this.vfx.ponte.motor.metal, n = this.vfx.nucleo;
    if (rodada !== this.rodada || ativo !== this.estava) {
      this.rodada = rodada; this.idade = Infinity; this.fimIdade = 0; this.chamadaIdade = Infinity;
      this.call.textContent = ''; this.call.style.opacity = '0'; this.estava = ativo;
      this.cameraSerial = -1; this.serial = -1;
      this.fimChamou = false;
    }
    if (!ativo) return;
    // Trocar V depois do resultado não reencena a saída nem oculta o vencedor já conhecido.
    if (rodada.resultado && n.tickRender >= rodada.resultado.tick && !m.fim) this.fimIdade = 0.6;
    // Nenhuma via deste look congela o relógio, mesmo se o hitstop de outro look foi ligado manualmente.
    n.relogio.congelado = 0; n.sinais.hitstop = 0;
    const passo = parado ? 0 : dt;
    this.solto += dt; this.idade += passo; this.chamadaIdade += passo;
    if (m.fim) this.fimIdade += passo;
    // claude---(ux-efeitos) sem câmera lenta no KO (07-10-2026): o relógio do render não recebe mais `ritmo` deste look
    if (m.acento && m.acento.serial !== this.cameraSerial) {
      this.cameraSerial = m.acento.serial;
      if (this.idade >= 0.25) {
        this.idade = 0; this.eixo.set(m.acento.l.nx, 0, m.acento.l.nz).normalize();
      }
    }
    const s = m.sequencia, luz = s && s.nivel >= 3 ? Math.max(0, 1 - s.idade / (s.nivel === 4 ? 0.09 : 0.06)) : 0;
    const local = s?.l;
    this.vfx.palco.luzDoImpacto(0.002 * luz, local?.x ?? 0, (local?.y ?? 0) + 0.015, local?.z ?? 0);
    if (!parado && !this.mexendo && this.solto >= 3) {
      const forte = m.acento?.nivel === 4, u = Math.max(0, (this.idade - 0.025) / 0.235);
      const pulso = this.idade >= 0.025 && u < 1 ? Math.sin(Math.PI * u) * (1 - u) : 0;
      const distancia = this.camera.position.length();
      const largura = 2 * distancia * Math.tan(this.camera.fov * Math.PI / 360) * this.camera.aspect;
      this.deslocamento.copy(this.eixo).multiplyScalar(-largura * (forte ? 0.007 : 0.003) * pulso);
      this.camera.position.add(this.deslocamento);
      const saida = m.fim?.tipo === 'saiu' ? Math.sin(Math.PI * Math.min(1, this.fimIdade / 0.65)) : 0;
      this.fovAplicado = (forte ? 2 : 0) * pulso + 5 * saida;
      this.camera.fov += this.fovAplicado; this.camera.updateProjectionMatrix();
    }
    if (!m.fim && m.chamada.serial !== this.serial) {
      this.serial = m.chamada.serial; this.chamadaIdade = 0;
      this.call.textContent = m.chamada.texto;
      this.call.classList.toggle('grande', m.chamada.grande);
    }
    // O sim pode parar no resultado: a encenação do fim usa tempo de tela, inclusive sem pós-rodada.
    if (m.fim && !this.fimChamou) {
      this.call.textContent = '';
      if (this.fimIdade >= (m.fim.tipo === 'saiu' ? 0.12 : 0.18)) {
        this.fimChamou = true; this.chamadaIdade = 0; this.call.classList.add('grande');
        const tombou = rodada.fatos.some((f) => f.tipo === 'parou' && f.motivo === 'tombou' && f.tick <= n.tickRender);
        this.call.textContent = m.fim.tipo === 'saiu' ? 'FORA!' : tombou ? 'TOMBOU' : 'SEM GIRO';
      }
    }
    const t = this.chamadaIdade;
    this.call.style.opacity = String(t < 0.06 ? t / 0.06 : t < 0.23 ? 1 : Math.max(0, 1 - (t - 0.23) / 0.09));
    this.call.style.transform = `translate(-50%, ${12 * Math.max(0, 1 - t / 0.06)}px)`;
  }
}
