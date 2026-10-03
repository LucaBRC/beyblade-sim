const g=9.81, dt=1/2000, BETA=0.2, FOLGA=2e-5, LIM=0.05, MARGEM=0.003;
function sim(e, comp, y0=0.0008, n=40000){
  let y=y0, v=0, maxy=0, E0=g*y0;
  for(let t=0;t<n;t++){
    v-=g*dt;
    const prof=-y; // >0 penetrando
    if(y<MARGEM){
      const vn0=v;
      // compensacao estilo Jolt: soma de volta a velocidade ganha por gravidade neste tick
      const vc = comp ? vn0 + g*dt : vn0;
      const quique = vc < -LIM ? -e*vc : 0;
      const alvo = prof>=0 ? Math.max(quique, Math.min(1,(BETA/dt)*Math.max(0,prof-FOLGA))) : (quique>0 && vn0*dt<prof ? quique : prof/dt);
      if(v<alvo) v=alvo;
    }
    y+=v*dt;
    if(t>n/2) maxy=Math.max(maxy,y);
  }
  return {maxAlturaNaSegundaMetade_mm:(maxy*1000).toFixed(3), Efinal_sobre_E0:((0.5*v*v+g*Math.max(y,0))/E0).toFixed(3)};
}
// claude---(restituicao-rapier) e's pela linha de comando: node quica.mjs 0.905 0.91
const es = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [0.6, 0.9, 0.95, 0.99];
for (const e of es) console.log('e',e,'sem comp',JSON.stringify(sim(e,false)),'com comp',JSON.stringify(sim(e,true)));
