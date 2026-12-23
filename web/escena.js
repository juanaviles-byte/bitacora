// Motor de escenas: anima una imagen fija con WebGL (agua, hojas, luces, personajes)
// y dibuja encima partículas en un canvas 2D. Coordenadas en píxeles de la imagen (1449 de ancho).
'use strict';
const ANCHO=1449;
const m=(x,y,rx,ry,tipo,amp,vel,fase=0)=>({x,y,rx,ry,tipo,amp,vel,fase}); // tipo 0 sube y baja, 1 cuelga y ondea
const gente=(l,a=3)=>l.map(([x,y],i)=>m(x,y,54,62,0,a,1.7+(i%3)*.35,i*1.9));
const ESCENAS={
 valle:{alto:612,agua:1,hojas:1,exterior:1,flujo:[.9,.5],
  luces:[[367,497,60,.9,1],[470,440,55,.9,1],[603,430,55,.9,1],[700,462,55,.9,1],[990,395,60,.8,1]],
  mov:[[416,525],[477,508],[507,488],[543,485],[573,490],[605,506],[512,533],[579,526]].map(([x,y],i)=>m(x,y,17,25,0,2.6,2.2+(i%3)*.5,i*1.7))},
 mapa:{alto:2366,agua:1,hojas:1,exterior:.9,flujo:[.25,1.1],
  luces:[[412,945,60,.9,1],[482,945,60,.9,1],[1210,1300,60,.9,1],[1282,1265,60,.9,1],[1180,1853,75,1,1],[1030,1745,60,.9,1],[1235,785,55,.9,1],[1298,772,55,.9,1]],
  mov:[[373,2085],[435,2055],[503,2097],[447,2132]].map(([x,y],i)=>m(x,y,34,56,0,4,1.9+(i%3)*.4,i*1.7))},
 biblioteca:{alto:1920,luces:[[300,370,330,.22,0],[1105,790,120,.25,0]],mov:[m(370,770,150,150,1,3,1.1)]},
 castillo:{alto:346,luces:[[721,244,130,.75,0],[909,235,130,.75,0],[1166,205,150,.8,0]],
  mov:[m(828,222,52,100,1,7,1.6),m(1325,168,78,130,1,9,1.4,1),m(721,238,16,26,0,3,9),m(909,228,16,26,0,3,10,2),m(1166,194,18,30,0,4,8,4)]},
 patio:{alto:1644,hojas:1,exterior:.5,luces:[],
  mov:[...gente([[312,370],[482,365],[300,490],[505,490],[248,890],[420,885],[235,1010],[447,1010],[985,890],[1157,885],[975,1010],[1180,1010],[630,1320],[808,1316],[623,1445],[830,1445]]),
   m(615,310,72,105,1,7,1.5),m(554,838,72,105,1,7,1.5,1),m(1287,838,72,105,1,7,1.4,2),m(941,1282,72,105,1,7,1.6,3)]},
 cielo:{alto:1462,hojas:1,luces:[[1050,1262,90,.55,0],[1138,1242,75,.55,0]],mov:[]},
 mina:{alto:1920,luces:[[320,430,260,.3,0],[298,405,120,.6,0],[740,305,120,.6,0],[1043,255,110,.6,0],[681,870,120,.6,0],[263,1520,120,.6,0],[621,1420,120,.6,0]],
  mov:[m(298,390,44,80,1,5,1.2),m(740,290,44,80,1,5,1.3,1),m(1043,240,44,80,1,5,1.1,2),m(681,855,44,80,1,5,1.2,3),m(263,1505,44,80,1,5,1.3,4),m(621,1405,44,80,1,5,1.1,5)]},
 imprenta:{alto:964,luces:[[300,370,330,.22,0]],mov:[m(500,740,190,120,1,5,1.3)]},
};
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D T;uniform vec2 S,F;uniform float t,W,H,D;
uniform vec4 M[24],K[24],L[8];uniform float LN[8];uniform int nM,nL;
float h(vec2 p){return fract(sin(dot(mod(p,997.),vec2(12.99,78.23)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 g(vec2 p){return texture2D(T,clamp(p/S,.001,.999)).rgb;}
float verde(vec3 c){return smoothstep(.04,.12,c.g-max(c.r,c.b));}
void main(){vec2 p=v*S,d=vec2(0.);
 for(int i=0;i<24;i++){if(i>=nM)break;vec2 q=(p-M[i].xy)/M[i].zw;float r=dot(q,q);if(r<1.){float f=1.-smoothstep(.35,1.,r);vec4 k=K[i];
  if(k.x<.5)d.y+=k.y*sin(t*k.z+k.w)*f;else{float c=clamp(q.y*.5+.5,0.,1.);d.x+=k.y*sin(t*k.z+k.w-c*2.6)*c*f;}}}
 vec3 c=g(p+d);
 if(H>0.){vec2 s=vec2(sin(t*1.25+p.x*.017+p.y*.009)+.5*sin(t*2.3+p.x*.05),0.)*2.4*H;vec3 b=g(p+d+s);c=mix(c,b,min(verde(c),verde(b)));}
 if(W>0.){float a=smoothstep(.19,.3,c.b-c.r)*W;vec2 q=floor(p/vec2(8.,5.));float z=n(q*vec2(.2,.55)-F*t*1.3);
  c+=a*(step(.7,z)*.15-step(z,.27)*.05);}
 c=mix(c,c*vec3(.34,.42,.72)+vec3(.01,.015,.05),D);
 for(int i=0;i<8;i++){if(i>=nL)break;vec2 q=(p-L[i].xy)/L[i].z;float o=mix(1.,D,LN[i]);
  float fl=.8+.2*sin(t*7.+float(i)*2.)*sin(t*3.1+float(i));c*=1.+exp(-dot(q,q)*2.)*L[i].w*o*fl*vec3(1.,.74,.34)*(1.+D);}
 gl_FragColor=vec4(c,1.);}`;

class Motor{
 constructor(){
  this.gl3=document.createElement('canvas');this.fx=document.createElement('canvas');
  this.gl3.className='capa gl';this.fx.className='capa';
  this.im={};this.quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;this.part=[];this.t0=performance.now();this.nivel=0;this.auto=0;this.toque=0;this.sum=0;this.n=0;
  addEventListener('pointerdown',()=>this.toque=performance.now(),{passive:true});
  navigator.getBattery?.().then(b=>{const v=()=>{if(b.level<.2&&!b.charging)this.baja()};v();b.addEventListener('levelchange',v)}).catch(()=>{});
  const gl=this.gl=this.gl3.getContext('webgl',{antialias:false,alpha:false});
  if(gl){try{
   const c=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
   const p=gl.createProgram();gl.attachShader(p,c(gl.VERTEX_SHADER,VS));gl.attachShader(p,c(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   this.u={};for(const k of['T','S','F','t','W','H','D','M','K','L','LN','nM','nL'])this.u[k]=gl.getUniformLocation(p,k);
   this.tex={};
  }catch(e){console.warn('WebGL',e);this.gl=null}}
  this.gl3.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;this.gl3.style.display='none'});
  let pre=0;const b=ah=>{requestAnimationFrame(b);const d=ah-pre;pre=ah;if(!document.hidden&&!this.quieto&&d<250){this.sum+=d;if(++this.n===120){if(this.sum/120>30&&performance.now()-this.t0>4000)this.baja();this.sum=this.n=0}}this.cuadro(ah)};requestAnimationFrame(b);
 }
 // Ahorro: si el equipo no alcanza o queda poca batería, menos cuadros y menos resolución
 baja(){if(this.auto<2){this.auto++;this.nivel=Math.max(this.nivel,this.auto);this.nuevo=true}}
 pausa(){return this.nivel===2?66:this.nivel===1?40:performance.now()-this.toque>20000?33:0}
 cargar(n){return this.im[n]??=new Promise((ok)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=`img/${n}.jpg`})}
 async mostrar(nombre,caja,pintar){
  const e=ESCENAS[nombre];this.pide=nombre;
  caja.style.backgroundImage=`url(img/${nombre}.jpg)`;
  const im=await this.cargar(nombre);if(this.pide!==nombre)return;
  this.e=e;this.caja=caja;this.part=[];this.pintar=pintar;this.nuevo=true;
  caja.prepend(this.gl3,this.fx);
  const gl=this.gl;if(gl&&im){
   if(!this.tex[nombre]){const x=this.tex[nombre]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
    for(const[k,w]of[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[w])}
   gl.bindTexture(gl.TEXTURE_2D,this.tex[nombre]);const u=this.u,M=[],K=[],L=[],N=[];
   e.mov.forEach(o=>{M.push(o.x,o.y,o.rx,o.ry);K.push(o.tipo,o.amp,o.vel,o.fase)});e.luces.forEach(l=>{L.push(l[0],l[1],l[2],l[3]);N.push(l[4])});
   while(M.length<96){M.push(0,0,1,1);K.push(0,0,0,0)}while(L.length<32){L.push(0,0,1,0);N.push(0)}
   gl.uniform4fv(u.M,M);gl.uniform4fv(u.K,K);gl.uniform4fv(u.L,L);gl.uniform1fv(u.LN,N);gl.uniform1i(u.nM,e.mov.length);gl.uniform1i(u.nL,e.luces.length);
   gl.uniform2f(u.S,ANCHO,e.alto);gl.uniform2f(u.F,...(e.flujo||[1,0]));gl.uniform1f(u.W,e.agua||0);gl.uniform1f(u.H,e.hojas||0);
  }
 }
 noche(){if(this.forzar!=null)return this.forzar;const d=new Date,h=d.getHours()+d.getMinutes()/60;const s=(a,b)=>Math.min(1,Math.max(0,(h-a)/(b-a)));return .8*(h<12?1-s(5.5,7.5):s(19.5,21.5))}
 // Con una hoja abierta la escena se detiene y queda la imagen fija
 quieta(si){this.tapada=si;this.gl3.style.visibility=this.fx.style.visibility=si?'hidden':'';this.nuevo=true}
 cuadro(ah=0){
  if(this.tapada)return;  if(!this.nuevo&&ah-(this.uc||0)<this.pausa()-4)return;this.uc=ah;
  if(!this.e||!this.caja?.isConnected||document.hidden)return;if(this.quieto&&!this.nuevo&&!this.part.length)return;
  const ahora=performance.now(),t=this.quieto?2:(ahora-this.t0)/1000,dt=Math.min(.05,(ahora-(this.ult||ahora))/1000);this.ult=ahora;
  const r=Math.min(devicePixelRatio||1,this.nivel===2?1:this.nivel===1?1.25:2,1700/(this.caja.clientWidth||1)),w=Math.round(this.caja.clientWidth*r),h=Math.round(this.caja.clientHeight*r);if(!w||!h)return;
  for(const c of[this.gl3,this.fx])if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  this.nuevo=false;const D=this.e.exterior?this.noche()*this.e.exterior:0;
  const gl=this.gl;if(gl){gl.viewport(0,0,w,h);gl.uniform1f(this.u.t,t%3600);gl.uniform1f(this.u.D,D);gl.drawArrays(gl.TRIANGLES,0,3)}
  const c=this.fx.getContext('2d'),k=w/ANCHO;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,ANCHO,this.e.alto);c.imageSmoothingEnabled=true;
  this.pintar?.(c,t,dt,D,this);
  this.part=this.part.filter(p=>{p.v-=dt;if(p.v<=0)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;c.globalAlpha=Math.min(1,p.v/p.d*1.6)*(p.a??1);c.fillStyle=p.c;const s=p.s*(p.crece?1+(1-p.v/p.d)*p.crece:1);c.fillRect(Math.round(p.x-s/2),Math.round(p.y-s/2),s,s);return true});c.globalAlpha=1;
 }
 soltar(o){if(this.part.length<260)this.part.push({vx:0,vy:0,d:o.v,...o})}
 explota(x,y,cs,n=16,f=260){if(this.quieto)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,b=f*(.4+Math.random()*.8);this.soltar({x,y,vx:Math.cos(a)*b,vy:Math.sin(a)*b-f*.5,g:900,s:10+Math.random()*12,v:.5+Math.random()*.4,c:cs[i%cs.length]})}}
}
const azar=(a,b)=>a+Math.random()*(b-a);
// Cubo isométrico: centro x,y y ancho w
function cubo(c,x,y,w,col){const a=w/2,b=w*.27,h=w*.55;const f=(pts,s)=>{c.fillStyle=s;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};
 f([[x,y-h/2-b],[x+a,y-h/2],[x,y-h/2+b],[x-a,y-h/2]],col[0]);f([[x-a,y-h/2],[x,y-h/2+b],[x,y+h/2+b],[x-a,y+h/2]],col[1]);f([[x+a,y-h/2],[x,y-h/2+b],[x,y+h/2+b],[x+a,y+h/2]],col[2]);
 c.strokeStyle='rgba(50,28,14,.55)';c.lineWidth=3;c.beginPath();c.moveTo(x,y-h/2-b);c.lineTo(x+a,y-h/2);c.lineTo(x+a,y+h/2);c.lineTo(x,y+h/2+b);c.lineTo(x-a,y+h/2);c.lineTo(x-a,y-h/2);c.closePath();c.stroke()}
