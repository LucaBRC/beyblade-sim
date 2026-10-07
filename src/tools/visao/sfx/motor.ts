// claude---(sfx-gemini)
import type { ManifestoSfx } from './manifesto.ts';
import { PREFIXO_BANCO } from './banco.ts'; import { baixarSons } from './baixar.ts'; // claude---(sfx-bonitos)
import { type EstadoVolume, ESTADO_VOLUME_INICIAL, calcularGanhoEfetivo } from './volume.ts';

const MAX_VOZES = 24;

export interface ControleLoop {
  definir(ganho: number, taxa: number): void;
  parar(): void;
}

export class MotorSfx {
  private contexto: AudioContext | null = null;
  private ganhoMestre: GainNode | null = null;
  private manifesto: ManifestoSfx | null = null;
  private carga: Promise<void> = Promise.resolve(); private bancoPedido = false; // claude---(sfx-bonitos) o banco CC0 espera pelo boot
  private buffersBrutos = new Map<string, ArrayBuffer>();
  private decodificados = new Map<string, AudioBuffer>();
  private vozesAtivas = new Set<AudioBufferSourceNode>();
  private decodificando = false;
  private avisouSemManifesto = false;
  private estadoVolumeAtual = ESTADO_VOLUME_INICIAL;
  private carregamentoConcluido = false;

  get pronto(): boolean {
    return this.contexto !== null && 
           this.carregamentoConcluido && 
           this.buffersBrutos.size === 0 && 
           !this.decodificando;
  }

  instalarDesbloqueio(alvo: Window): void {
    // claude---(vfx-desempenho) construir o AudioContext custa ~55 ms (medido); nasce na carga, suspenso, e o gesto só o adota
    let reserva: AudioContext | null = null;
    try { reserva = new AudioContext(); } catch { /* sem áudio: o gesto tenta de novo */ }
    const destravar = () => {
      if (!this.contexto) {
        this.contexto = reserva ?? new AudioContext();
        this.ganhoMestre = this.contexto.createGain();
        this.ganhoMestre.gain.value = calcularGanhoEfetivo(this.estadoVolumeAtual);
        this.ganhoMestre.connect(this.contexto.destination);
      }
      if (this.contexto.state === 'suspended') {
        this.contexto.resume().catch(() => {});
      }
      void this.tentarDecodificarTudo();
      alvo.removeEventListener('pointerdown', destravar);
      alvo.removeEventListener('keydown', destravar);
    };
    alvo.addEventListener('pointerdown', destravar);
    alvo.addEventListener('keydown', destravar);
  }

  carregar(): Promise<void> { return (this.carga = this.carregarBase()); } // claude---(sfx-bonitos)
  private async carregarBase(): Promise<void> {
    try {
      const res = await fetch('/sfx/manifesto.json');
      if (!res.ok) throw new Error('Manifesto não encontrado');
      this.manifesto = (await res.json()) as ManifestoSfx;
    } catch {
      if (!this.avisouSemManifesto) {
        console.warn('SFX: manifesto não encontrado (rode npm run sfx para ativar o som)');
        this.avisouSemManifesto = true;
      }
      this.carregamentoConcluido = true;
      return;
    }

    if (!this.manifesto) {
      this.carregamentoConcluido = true;
      return;
    }
    
    // claude---(sfx-bonitos) no boot, tudo menos o banco CC0 (cc0_*): ele só baixa em carregarBanco, quando a opção liga
    await baixarSons(Object.entries(this.manifesto).filter(([nome]) => !nome.startsWith(PREFIXO_BANCO)), this.buffersBrutos);
    this.carregamentoConcluido = true;
    void this.tentarDecodificarTudo();
  }

  /** claude---(sfx-bonitos) baixa e decodifica o banco CC0 na 1ª vez que a opção liga (uma vez só); com 0, nada dele é baixado nem decodificado */
  async carregarBanco(): Promise<void> {
    if (this.bancoPedido) return;
    this.bancoPedido = true;
    await this.carga;
    await baixarSons(Object.entries(this.manifesto ?? {}).filter(([nome]) => nome.startsWith(PREFIXO_BANCO)), this.buffersBrutos);
    void this.tentarDecodificarTudo();
  }

  private async tentarDecodificarTudo(): Promise<void> {
    if (!this.contexto || this.decodificando) return;
    this.decodificando = true;
    
    while (this.buffersBrutos.size > 0) {
      const [nome, bruto] = this.buffersBrutos.entries().next().value as [string, ArrayBuffer];
      this.buffersBrutos.delete(nome);
      try {
        const audioBuffer = await this.contexto.decodeAudioData(bruto);
        this.decodificados.set(nome, audioBuffer);
      } catch (e) {
        console.warn(`SFX: erro ao decodificar ${nome}`, e);
      }
    }
    
    this.decodificando = false;
  }

  definirVolume(estado: EstadoVolume): void {
    this.estadoVolumeAtual = estado;
    if (!this.contexto || !this.ganhoMestre) return;
    const efetivo = calcularGanhoEfetivo(estado);
    const agora = this.contexto.currentTime;
    this.ganhoMestre.gain.setTargetAtTime(efetivo, agora, 0.05);
  }

  // claude---(leva-efeitos-sons) o conjunto do 3DS só entra se o manifesto o trouxe; claude---(sfx-bonitos) o do banco CC0, só depois de decodificado
  tem(nome: string): boolean { return !!this.manifesto?.[nome] && (!nome.startsWith(PREFIXO_BANCO) || this.decodificados.has(nome)); }
  tocar(nome: string, params: { volume: number; taxa: number }): void {
    if (!this.contexto || !this.ganhoMestre || this.vozesAtivas.size >= MAX_VOZES) return;
    const buffer = this.decodificados.get(nome);
    const info = this.manifesto?.[nome];
    if (!buffer || !info) return;

    const fonte = this.contexto.createBufferSource();
    fonte.buffer = buffer;
    fonte.playbackRate.value = info.pitch * params.taxa;

    const ganho = this.contexto.createGain();
    ganho.gain.value = params.volume;

    fonte.connect(ganho);
    ganho.connect(this.ganhoMestre);

    this.vozesAtivas.add(fonte);
    fonte.onended = () => {
      this.vozesAtivas.delete(fonte);
      fonte.disconnect();
      ganho.disconnect();
    };

    fonte.start();
  }

  loop(nome: string): ControleLoop | null {
    if (!this.contexto || !this.ganhoMestre) return null;
    const buffer = this.decodificados.get(nome);
    const info = this.manifesto?.[nome];
    if (!buffer || !info) return null;

    const fonte = this.contexto.createBufferSource();
    fonte.buffer = buffer;
    fonte.loop = true;
    
    const ganho = this.contexto.createGain();
    ganho.gain.value = 0;
    fonte.playbackRate.value = info.pitch;

    fonte.connect(ganho);
    ganho.connect(this.ganhoMestre);
    
    this.vozesAtivas.add(fonte);
    fonte.onended = () => {
      this.vozesAtivas.delete(fonte);
      fonte.disconnect();
      ganho.disconnect();
    };
    
    fonte.start();

    return {
      definir: (novoGanho: number, novaTaxa: number) => {
        if (!this.contexto) return;
        const agora = this.contexto.currentTime;
        ganho.gain.setTargetAtTime(novoGanho, agora, 0.05);
        fonte.playbackRate.setTargetAtTime(info.pitch * novaTaxa, agora, 0.05);
      },
      parar: () => {
        if (!this.contexto) return;
        const agora = this.contexto.currentTime;
        ganho.gain.setTargetAtTime(0, agora, 0.02);
        setTimeout(() => {
          try { fonte.stop(); } catch {}
        }, 100);
      }
    };
  }

  pararTudo(): void {
    for (const voz of this.vozesAtivas) {
      try {
        voz.stop();
      } catch {}
    }
    this.vozesAtivas.clear();
  }

  suspender(): void { void this.contexto?.suspend(); }
  retomar(): void { if (this.contexto?.state === 'suspended') void this.contexto.resume(); }
}
