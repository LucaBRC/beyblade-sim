// claude---(leva-v2-a)
// glb pintados dos beys v2 da leva 8a (acervo/modelagem/<bey>/<bey>.glb), do STL do dono: os nós raiz levam o id da geometria da v1.
const v2 = (id: string): [string, string] => [id, `modelagem/${id}/${id}.glb`];

export const MODELOS_V2A: Readonly<Record<string, string>> = Object.fromEntries([
  v2('galaxy-pegasus-w105r2f-v2'),
  v2('meteo-l-drago-lw105lf-v2'),
  v2('ray-unicorno-d125cs-v2'),
  v2('vulcan-horuseus-145d-v2'),
  v2('gravity-destroyer-ad145wd-v2'),
  v2('storm-capricorn-m145q-v2'),
  v2('hades-kerbecs-bd145ds-v2'),
  v2('storm-aquario-100hf-s-v2'),
]);
