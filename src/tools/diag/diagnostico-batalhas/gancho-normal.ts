// claude---(diagnostico-batalhas)
// Gancho de carregamento (como trig-args-gancho.ts): SÓ EM MEMÓRIA, embrulha normalDoContato de src/sim/normal-contato.ts
// e limita o ângulo entre a parte horizontal da normal bey × bey e o radial de A no ponto a DIAG_PHI graus (a parte
// vertical, o upper e o smash, fica). Testa a hipótese "o giro entra pela normal do flanco" sem mudar o sim no disco.
// Registro: DIAG_PHI=10 node src/tools/diag/diagnostico-batalhas/medir.ts ... (medir.ts registra se a variável existe).

const EMBRULHO = `
const __PHI_COS = ${'${COS}'}, __PHI_SEN = ${'${SEN}'};
export function normalDoContato(A: Corpo, P: Corpo, yA: number, phi: number, qx: number, qz: number, f: FaixaContorno, theta: number): Normal3 {
  const n = normalDoContatoBase(A, P, yA, phi, qx, qz, f, theta);
  const rho = Math.sqrt(qx * qx + qz * qz), h = Math.sqrt(n.x * n.x + n.z * n.z);
  if (rho < 1e-12 || h < 1e-12) return n;
  const rx = qx / rho, rz = qz / rho, c = (n.x * rx + n.z * rz) / h;
  if (c >= __PHI_COS) return n;
  const tx = -rz, tz = rx, s = n.x * tx + n.z * tz >= 0 ? 1 : -1;
  return { x: h * (__PHI_COS * rx + s * __PHI_SEN * tx), y: n.y, z: h * (__PHI_COS * rz + s * __PHI_SEN * tz) };
}
`;

interface Carregado { format?: string | null; source?: string | ArrayBuffer | Uint8Array | null; shortCircuit?: boolean }
type ProximoLoad = (url: string, ctx: unknown) => Promise<Carregado>;

export async function load(url: string, ctx: unknown, proximo: ProximoLoad): Promise<Carregado> {
  const r = await proximo(url, ctx);
  if (!url.endsWith('/src/sim/normal-contato.ts') || r.source == null) return r;
  const graus = Number(process.env.DIAG_PHI), a = (graus * Math.PI) / 180;
  const texto = typeof r.source === 'string' ? r.source : new TextDecoder().decode(r.source);
  const base = texto.replace('export function normalDoContato(', 'function normalDoContatoBase(');
  if (base === texto) throw new Error('gancho-normal: normalDoContato não achada (o sim mudou?)');
  return { ...r, source: base + EMBRULHO.replace('${COS}', String(Math.cos(a))).replace('${SEN}', String(Math.sin(a))) };
}
