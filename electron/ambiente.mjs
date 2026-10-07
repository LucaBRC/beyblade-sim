// claude---(electron)
import { mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

export const SAIDA = 'D:/beyblade/app';
export function prepararAmbiente() {
  Object.assign(process.env, {
    ELECTRON_CACHE: 'D:/beyblade/cache/electron',
    // install-electron usa este nome; ELECTRON_CACHE sozinho não redireciona o download.
    electron_config_cache: 'D:/beyblade/cache/electron',
    ELECTRON_BUILDER_CACHE: 'D:/beyblade/cache/electron-builder',
    npm_config_cache: 'D:/beyblade/cache/npm',
    TEMP: 'D:/beyblade/cache/temp', TMP: 'D:/beyblade/cache/temp',
  });
  for (const pasta of [process.env.TEMP, process.env.ELECTRON_CACHE, SAIDA]) mkdirSync(pasta, { recursive: true });
}

export function executar(binario, args, limite = 590_000, env = process.env) { // claude---(testes-camadas) env: o pacote passa PORTAO_EXIGE_ASSETS aos pesados
  const resultado = spawnSync(binario, args, { stdio: 'inherit', timeout: limite, env });
  if (resultado.error || resultado.status !== 0)
    throw new Error(`Falhou: ${binario} ${args.join(' ')} (${resultado.error?.message ?? resultado.status})`);
}
