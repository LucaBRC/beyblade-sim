// claude---(electron)
// Electron atual separa o download do pacote npm; também mantém npm ci reprodutível.
import { existsSync } from 'node:fs';
import { prepararAmbiente, executar } from './ambiente.mjs';

prepararAmbiente();
if (!existsSync('node_modules/electron/dist/electron.exe'))
  executar(process.execPath, ['node_modules/electron/install.js']);
