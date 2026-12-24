// Pantallas de Bitácora. Cada una devuelve su HTML y luego conecta sus animaciones.
'use strict';
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#main'),mo=new Motor();
const NIV=['MB','B','S','I'],CN={MB:'#2a7480',B:'#437d38',S:'#96610e',I:'#b03a22'},CG=['#b83f2b','#2f6a9e','#4c742b','#94650f'];
// Dentro de la app Android existe window.Nativo: guarda en un archivo privado, respalda, imprime y actualiza el widget
const N=window.Nativo||null,VERSION='1.2.0';
let ir=null,ocupado=false,limpiar=()=>{};
const toca=()=>{try{N?N.vibrar():navigator.vibrate?.(8)}catch{}};
const lista=()=>Object.keys(CURSOS);
const chips=(sel,at='curso')=>`<div class="chips">${lista().map(c=>`<button class="t" data-${at}="${c}" aria-pressed="${c===sel}">${c}</button>`).join('')}</div>`;
const esc=s=>String(s).replace(/[&<>"']/g,x=>`&#${x.charCodeAt(0)};`);
const caja=(n,ex='',dentro='')=>`<div class="escena" data-e="${n}" style="aspect-ratio:1449/${ESCENAS[n].alto};--ar:${(1449/ESCENAS[n].alto).toFixed(4)};${ex}">${dentro}</div>`;
/* ---------- historial: cada cambio guarda cómo estaba todo antes ---------- */
let ta,tg,tc;const CLAVE='bitacora-viva-3',PILA='bitacora-viva-3-historial';
let pila=[];try{pila=JSON.parse(localStorage.getItem(PILA))||[]}catch{}
const foto=()=>JSON.stringify(E),hora=()=>new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit',hour12:false});
function apila(f,l){pila.push({f,l,h:hora()});if(pila.length>30)pila.shift();$$('.des').forEach(b=>b.disabled=false);clearTimeout(tc);tc=setTimeout(()=>{try{localStorage.setItem(PILA,JSON.stringify(pila.slice(-12)))}catch{}},400)}
const cambia=(f,l='Cambio')=>{const x=foto();f();apila(x,l);guarda()};
let ultW='',diaVisto='';
function yaGuarda(){clearTimeout(tg);tg=0;const s=foto();if(N){N.guardar(s);const w=JSON.stringify(digesto());if(w!==ultW)N.widget(ultW=w)}else try{localStorage.setItem(CLAVE,s)}catch{}}
function guarda(){clearTimeout(tg);tg=setTimeout(yaGuarda,250)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tg)yaGuarda()});window.__ya=()=>{if(tg)yaGuarda()};
// Si la app quedó abierta de un día para otro, vuelve a mostrar el día correcto
document.addEventListener('visibilitychange',()=>{const h=iso(new Date);if(document.hidden){diaVisto=h;return}if(diaVisto&&diaVisto!==h&&!abierta()){E.sem=0;E.act=null;const i=semana().indexOf(h);E.dia=i<0?0:i;pinta();if(N)guarda()}});
async function copia(t,ok){if(N){N.copiar(t);return aviso(ok)}try{await navigator.clipboard.writeText(t);aviso(ok)}catch{aviso('No se pudo copiar en este visor')}}
// Hoja limpia para PDF: el sistema abre su pantalla de impresión, donde se elige «Guardar como PDF»
const HOJA='<style>body{font:13px/1.45 sans-serif;color:#222;margin:28px}h1{font-size:20px;margin:0 0 2px}h2,h3{font-size:15px;margin:16px 0 4px}.peq{color:#555;font-size:12px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left}td:nth-child(n+3),th:nth-child(n+3){text-align:right}.rojo{color:#b3261e}.fila{display:flex;justify-content:space-between}.barra{height:10px;background:#e6e0d2;margin:2px 0 8px}.barra i{display:block;height:100%;background:var(--c,#b9502a);-webkit-print-color-adjust:exact}.ln{border-bottom:1px solid #ddd;padding:5px 0}button,svg{display:none}</style>';
const pdf=(html,nom)=>N.imprimir(`<!DOCTYPE html><html lang="es"><meta charset="utf-8"><title>${esc(nom)}</title>${HOJA}<body>${html}</body></html>`,nom);

for(const x of['input','click'])addEventListener(x,guarda);
function deshace(n=1){let u;while(n-->0&&pila.length)u=pila.pop();if(!u)return aviso('No hay cambios para deshacer');Object.assign(E,JSON.parse(u.f));const h=$('#hoja');h.className='';h.innerHTML='';mo.quieta(false);guarda();toca();pinta();aviso(`Deshecho: ${u.l}`,pila.length?'Deshacer otro':0)}
// Lo que se escribe a mano (nombres, puntajes, totales) entra al historial al salir de la casilla
let previa=null;const APARTE=new Set(['can','gp','tx','nt','ns','ob','nn','ni','bl','fa','fc','evn','evf','evh','bq','can2']);
addEventListener('focusin',e=>{if(e.target.matches?.('#main input'))$('#aviso').classList.remove('si');previa=e.target.matches?.('input,textarea')&&!APARTE.has(e.target.id)?foto():null});
addEventListener('change',e=>{if(previa&&!APARTE.has(e.target.id)&&previa!==foto()){apila(previa,e.target.getAttribute('aria-label')||e.target.dataset.lab||'Texto');previa=foto()}});
let oculto=false;const OJO='<svg viewBox="0 0 16 16" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 4h8v1H4zM2 5h2v1H2zM12 5h2v1h-2zM1 6h1v1H1zM14 6h1v1h-1zM0 7h1v2H0zM15 7h1v2h-1zM1 9h1v1H1zM14 9h1v1h-1zM2 10h2v1H2zM12 10h2v1h-2zM4 11h8v1H4zM6 6h4v4H6z"/><path class="raya" fill="currentColor" d="M1 13h2v1H1zM3 11h1v2H3zM5 9h1v2H5zM7 7h1v2H7zM9 5h1v2H9zM11 3h1v2h-1zM13 1h2v1h-2zM12 2h1v1h-1z"/></svg>',ojo=()=>`<button class="t ojo" data-ojo aria-pressed="${oculto}" aria-label="Ocultar nombres y notas">${OJO}</button>`;
document.addEventListener('click',e=>{if(!e.target.closest('[data-ojo]'))return;oculto=!oculto;toca();$('#app').classList.toggle('oculto',oculto);$$('[data-ojo]').forEach(b=>b.setAttribute('aria-pressed',oculto));aviso(oculto?'Nombres y notas ocultos':'Nombres y notas visibles')});
function aviso(t,des){if(des===1&&pila.length)pila[pila.length-1].l=t;if(oculto&&des)t=des===1?'Cambio guardado':'Cambio deshecho';const a=$('#aviso');a.innerHTML=`<span>${esc(t)}</span>${des?`<button>${des===1?'Deshacer':des}</button>`:''}`;a.classList.add('si');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('si'),des?8000:3800);if(des)a.querySelector('button').onclick=()=>deshace()}
const abierta=()=>$('#hoja').classList.contains('si'),dudando=()=>$('#duda').classList.contains('si');
function hoja(h,papel){$('#aviso').classList.remove('si');const d=$('#hoja');if(!abierta())try{history.pushState({p:ir,h:1},'')}catch{}d.className='si'+(papel?' papel':'');mo.quieta(true);d.innerHTML=`<div>${h}</div>`;d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))cierra()};d.querySelector('button')?.focus({preventScroll:true})}
const cierra=()=>{cierraDuda();if(N)N.pantalla(false);mo.quieta(false);const h=$('#hoja'),v=h.className;if(h.contains(document.activeElement))document.activeElement.blur();h.className='';h.innerHTML='';main.focus({preventScroll:true});if(v&&!ocupado&&['notas','grupos','cursos','hoy','calendario'].includes(ir))pinta()};
const cierraDuda=()=>{const d=$('#duda');d.className='';d.innerHTML=''};
function duda(t,sub,ops){const d=$('#duda');d.className='si';d.innerHTML=`<div><h2>${esc(t)}</h2><p>${esc(sub)}</p>${ops.map((o,i)=>`<button class="b w ${o[2]||''}" data-op="${i}">${esc(o[0])}</button>`).join('')}</div>`;d.onclick=e=>{const b=e.target.closest('[data-op]');if(e.target===d)cierraDuda();if(b){cierraDuda();ops[+b.dataset.op][1]?.()}};d.querySelector('button').focus()}
// La pantalla nunca se corre: solo se desplaza el contenido
for(const x of[$('#app'),document.scrollingElement])x.addEventListener('scroll',()=>{if(x.scrollTop)x.scrollTop=0});
addEventListener('keydown',e=>{if(e.key==='Escape')dudando()?cierraDuda():cierra()});

/* ---------- transición de bloques ---------- */
const VELO={hoy:['#7dbb55','#5f9a42','#8b5a34'],cursos:['#8a5230','#a5683c','#6d3f24'],cobertura:['#dfe9ee','#9a9690','#77736d'],notas:['#b9ac97','#a09380','#d0c4b0'],grupos:['#b9ac97','#a09380','#d0c4b0'],mapa:['#5aa3cf','#7dbb55','#e2cf97'],calendario:['#7f749c','#9a83a8','#c79fae'],taller:['#6b5c4c','#51453a','#857462'],informes:['#a5683c','#8a5230','#e9dcc2']};
function velo(cols,medio){
 if(mo.quieto){medio();return}
 ocupado=true;const c=$('#velo'),w=c.width=c.clientWidth,h=c.height=c.clientHeight,x=c.getContext('2d'),l=w/8,f=Math.ceil(h/l),B=[];
 for(let j=0;j<f;j++)for(let i=0;i<8;i++)B.push([i,j,((i+(f-j))/(8+f))*.75+Math.random()*.25,cols[Math.random()*cols.length|0]]);
 const T=300,t0=performance.now();let hecho=false;
 const paso=()=>{let u=(performance.now()-t0)/T;x.clearRect(0,0,w,h);const sale=u>1.15;if(sale&&!hecho){hecho=true;medio()}
  const p=sale?u-1.15:u;for(const[i,j,r,col]of B){let k=Math.min(1,Math.max(0,(p-r*.6)/.4));if(sale)k=1-k;if(k<=0)continue;const s=l*k+1,X=i*l+(l-s)/2,Y=j*l+(l-s)/2;x.fillStyle=col;x.fillRect(X,Y,s,s);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(X,Y,s,s*.12);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(X,Y+s*.86,s,s*.14)}
  if(u<2.2)requestAnimationFrame(paso);else{x.clearRect(0,0,w,h);ocupado=false}};paso()}
function ve(p,op={},atras){if(ocupado&&!atras)return;if(p===ir)return;toca();cierraDuda();const h=$('#hoja');h.className='';h.innerHTML='';mo.quieta(false);$('#aviso').classList.remove('si');
 const pon=()=>{ir=p;Object.assign(E,op);main.scrollTop=0;if(!atras)try{history.pushState({p},'','#'+p)}catch{}pinta()};if(ocupado)pon();else velo(VELO[p],pon)}
// Atrás de Android: primero cierra lo que esté abierto, luego vuelve a la pantalla anterior
addEventListener('popstate',e=>{if(dudando()||abierta()){cierra();return}const p=e.state?.p||location.hash.slice(1)||'hoy';if(!P[p])return;if(p===ir){if(e.state)history.back();return}ve(p,{},true)});

/* ---------- barra ---------- */
const MENU={hoy:'Hoy',cursos:'Cursos',cobertura:'Cobertura',notas:'Notas',mapa:'Mapa'},PADRE={grupos:'notas',calendario:'mapa',taller:'mapa',informes:'mapa'};
function barra(){$('#nav').innerHTML=Object.entries(MENU).map(([k,v])=>`<button data-ir="${k}" ${(PADRE[ir]||ir)===k?'aria-current="page"':''}><img src="img/n_${k}.png" alt="">${v}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ir]');if(b){const c=b.dataset.con;ve(b.dataset.ir,c?{curso:c}:{})}});

function pinta(){limpiar();limpiar=()=>{};const y=main.scrollTop;barra();P[ir]();main.scrollTop=y;const e=main.querySelector('[data-e]');if(e)mo.mostrar(e.dataset.e,e,FX[e.dataset.e])}

/* ---------- partículas de cada lugar ---------- */
const polvo=(x0,y0,x1,y1)=>(c,t,dt,D,m)=>{if(Math.random()<dt*7)m.soltar({x:azar(x0,x1),y:azar(y0,y1),vx:azar(8,24),vy:azar(-12,8),s:azar(4,9),v:azar(3,6),a:.55,c:'#fff3c4'})};
const nube=(c,x,y,s,a)=>{c.fillStyle=`rgba(255,255,255,${a})`;for(const[i,j,w]of[[1,0,3],[0,1,6],[-1,2,8]])c.fillRect(x+i*s,y+j*s,w*s,s+1)};
const ascua=(m,x,y,dt)=>{if(Math.random()<dt*5)m.soltar({x:x+azar(-10,10),y,vx:azar(-14,14),vy:azar(-80,-40),s:azar(4,8),v:azar(.6,1.3),c:Math.random()<.5?'#ffd36b':'#ff9b3d'})};
const barco=new Image();barco.src='img/o_barco.png';const cl=[...Array(4)].map((_,i)=>[i*420+90,14+i%3*30,8+i%2*3,9+i*2.3]);
const vacio=new Image();vacio.src='img/patio_limpio.jpg';
const VAC=[[130,125,660,555],[100,655,690,530],[860,655,589,530],[500,1105,670,500]],EST=[[614,322],[553,850],[1286,850],[939,1294]];
const RIO=[[640,520],[700,560],[620,620],[480,670],[520,710],[690,770],[620,850],[600,900],[700,950],[880,1000],[960,1080],[870,1180],[680,1265],[540,1330],[560,1420],[740,1490],[900,1560],[930,1640],[850,1740],[610,1820],[620,1910],[800,1990],[970,2090],[1010,2200],[860,2300],[700,2380]];
const FX={
 mapa(c,t,dt,D,m){for(const[x,y,s,v]of cl)nube(c,((x+t*v)%1750)-150,y*1.6+30,s*1.3,.75*(1-D*.75));
  if(D>.4)for(let i=0;i<40;i++){c.fillStyle=`rgba(255,246,214,${.35+.35*Math.sin(t*2+i)})`;c.fillRect((i*197)%1449,(i*53)%240,6,6)}
  else for(let i=0;i<5;i++){const x=((t*48+i*52)%2000)-250,y=190+Math.sin(t*.7)*22+i%2*24+i*6,a=Math.sin(t*9+i)*9;c.fillStyle='#5c4a40';c.fillRect(x,y,9,6);c.fillRect(x-11,y-a,11,5);c.fillRect(x+9,y-a,11,5)}
  if(barco.complete&&barco.naturalWidth){const u=(t*.014)%2,x=1470-(u<1?u:2-u)*340,y=548+Math.sin(t*1.6)*4;c.save();c.globalAlpha=1-D*.5;c.translate(x,y);c.rotate(Math.sin(t*1.3)*.05);if(u>=1)c.scale(-1,1);c.drawImage(barco,-32,-52,64,68);c.restore();
   const p=((t*.022)%1)*(RIO.length-1),i=Math.floor(p),f=p-i,A=RIO[i],B=RIO[i+1],X=A[0]+(B[0]-A[0])*f,Y=A[1]+(B[1]-A[1])*f,z=.45+.75*(Y-520)/1900;
   c.save();c.globalAlpha=Math.max(0,Math.min(1,p*2,(RIO.length-1-p)*2,Math.abs(Y-1235)/45-.6))*(1-D*.4);c.translate(X,Y+Math.sin(t*2)*3);if(B[0]>A[0])c.scale(-1,1);c.drawImage(barco,-46*z,-78*z,92*z,98*z);c.restore();c.globalAlpha=1}
  if(Math.random()<dt*4)m.soltar({x:1185+azar(-8,8),y:1590,vx:azar(10,26),vy:azar(-46,-28),s:14,crece:1.4,v:1.8,a:.6,c:'#efeae0'});
  const b=(t%4)/.8;if(b<1){const s=26*Math.sin(b*3.14);c.fillStyle='#fffbe0';c.fillRect(1118-s,618,s*2,6);c.fillRect(1115,621-s,6,s*2)}},
 valle(c,t,dt,D,m){for(const[x,y,s,v]of cl)nube(c,((x+t*v)%1700)-130,y,s,.62*(1-D*.8));
  if(D>.4)for(let i=0;i<26;i++){c.fillStyle=`rgba(255,246,214,${.35+.35*Math.sin(t*2+i)})`;c.fillRect((i*197)%1449,(i*53)%110,5,5)}
  else for(let i=0;i<4;i++){const x=((t*42+i*46)%1900)-200,y=74+Math.sin(t*.7)*16+i%2*20+i*5,a=Math.sin(t*9+i)*7;c.fillStyle='#5c4a40';c.fillRect(x,y,7,5);c.fillRect(x-8,y-a,8,4);c.fillRect(x+7,y-a,8,4)}
  if(barco.complete){const u=(t*.018)%2,x=1448-(u<1?u:2-u)*150,y=232+Math.sin(t*1.6)*3;c.save();c.translate(x,y);c.rotate(Math.sin(t*1.3)*.05);if(u<1)c.scale(1,1);else c.scale(-1,1);c.globalAlpha=1-D*.5;c.drawImage(barco,-28,-46,56,60);c.restore();c.globalAlpha=1}
  if(Math.random()<dt*3){const h=Math.random()<.5?[581,386]:[387,418];m.soltar({x:h[0],y:h[1],vx:azar(5,14),vy:azar(-24,-14),s:9,crece:1.4,v:3,a:.5,c:'#efeae0'})}},
 biblioteca(c,t,dt,D,m){polvo(230,300,760,900)(c,t,dt*1.5,D,m);if(Math.random()<dt*3)m.soltar({x:790,y:738,vx:azar(-26,-8),vy:azar(-50,-34),s:14,crece:1.5,v:1.8,a:.5,c:'#e9e2d6'});
  if(Math.random()<dt*2.5)m.soltar({x:azar(1020,1200),y:azar(760,830),vy:-18,s:azar(6,12),v:.7,c:'#fff0b0'});
  const l=LIB[E.curso],g=c.createRadialGradient(l[0],l[1]-170,40,l[0],l[1]-170,300);g.addColorStop(0,`rgba(255,214,110,${.3+.1*Math.sin(t*3)})`);g.addColorStop(1,'rgba(255,214,110,0)');c.fillStyle=g;c.fillRect(l[0]-300,l[1]-470,600,600)},
 castillo(c,t,dt,D,m){ascua(m,721,226,dt);ascua(m,909,216,dt);ascua(m,1166,182,dt)},
 patio(c,t,dt,D,m){for(const[x,y,s,v]of cl){c.fillStyle='rgba(60,45,30,.07)';const X=((x*1.2+t*v*2)%2100)-400,Y=y*22;c.fillRect(X,Y,340,90);c.fillRect(X+60,Y-60,200,210)}
  if(Math.random()<dt*1.2)m.soltar({x:azar(0,1449),y:-10,vx:azar(20,50),vy:azar(50,90),s:10,v:9,a:.9,c:Math.random()<.5?'#7fae45':'#c98a3a'});
  const G=gru(E.curso),pg=E.grupo>>2;
  if(vacio.complete&&vacio.naturalWidth)for(let i=0;i<4;i++)if(!G[pg*4+i]){const[x,y,w,h]=VAC[i],q=vacio.naturalWidth/1449;c.drawImage(vacio,x*q,y*q,w*q,h*q,x,y,w,h)}
  const g=GP[E.grupo%4],q=c.createRadialGradient(g[0],g[1],40,g[0],g[1],260);q.addColorStop(0,`rgba(255,220,110,${.34+.1*Math.sin(t*3)})`);q.addColorStop(1,'rgba(255,220,110,0)');
  if(G[E.grupo]){c.fillStyle=q;c.fillRect(g[0]-280,g[1]-260,560,520)}
  for(let i=0;i<4;i++){const u=G[pg*4+i];if(!u)continue;const o=ESCENAS.patio.mov[16+i],k=.59,dx=-o.amp*Math.sin(t*o.vel+o.fase-k*2.6)*k,[bx,by]=EST[i];
   c.save();c.transform(1,.11,0,1,bx+dx,by);c.textAlign='center';c.fillStyle=i===3?'#4a2a10':'#fff';
   const r=/^Grupo (\d+)$/.exec(u.nom),L=r?['Grupo',r[1]]:u.nom.split(/\s+/).slice(0,3);
   L.forEach((s,n)=>{let z=r?(n?50:29):28;c.font=`700 ${z}px Rubik,sans-serif`;const w=c.measureText(s).width;if(w>92)c.font=`700 ${z*92/w}px Rubik,sans-serif`;c.fillText(s,0,r?(n?42:-6):(n-(L.length-1)/2)*31+10)});c.restore();
   if(!u.n)continue;const[x,y]=GP[i],b=y-30+Math.sin(t*2.4+i)*8,col=CN[u.n]||'#6b4a86';cubo(c,x,b,104,[col,col,col]);c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(x,b-57);c.lineTo(x+52,b-29);c.lineTo(x,b);c.lineTo(x-52,b-29);c.fill();c.fillStyle='#fff';c.font='700 40px Rubik,sans-serif';c.textAlign='center';c.fillText(u.n,x,b+42)}},
 cielo(c,t,dt,D,m){for(let i=0;i<46;i++){const s=i%5?5:9;c.fillStyle=`rgba(255,244,214,${.3+.4*Math.abs(Math.sin(t*(.6+i%4*.3)+i*1.7))})`;c.fillRect((i*311)%1449,(i*137)%900,s,s)}
  const u=(t%7)/.9;if(u<1)for(let i=0;i<9;i++){c.fillStyle=`rgba(255,240,190,${(1-u)*(1-i/9)})`;c.fillRect(180+u*760-i*22,90+u*250-i*7,10,10)}
  for(const[x,y,s,v]of cl)nube(c,((x+t*v*.7)%1800)-200,980+y*2,s*1.6,.14);
  if(Math.random()<dt*2)m.soltar({x:azar(500,1400),y:azar(1230,1430),vx:azar(-20,20),vy:azar(-16,8),s:7,v:2.6,a:.9,c:'#ffe98a'})},
 mina(c,t,dt,D,m){PROY.forEach((p,j)=>{const x=1201;for(let i=4;i>=0;i--){const lleno=4-i<E.pn[j],y=p.cy[i]+(p.cae&&4-i===E.pn[j]-1?-(Math.max(0,1-(t-p.cae)*2.6)**2)*150:0);cubo(c,x,y,86,lleno?p.c:['#e6e2da','#c2bdb2','#a39d92'])}
   if(j===E.proy){const a=.16+.06*Math.sin(t*3),g=c.createRadialGradient(p.x,p.y-90,30,p.x,p.y-90,280);g.addColorStop(0,`rgba(255,214,110,${a*2})`);g.addColorStop(1,'rgba(255,214,110,0)');c.fillStyle=g;c.fillRect(p.x-300,p.y-380,600,600)}
   const[[ax,ay],[bx,by]]=p.r,per=11+j*3,u=((t+j*4)%per)/per,k=u<.42?u/.42:u<.58?1:u<1?1-(u-.58)/.42:0,s=.55+.45*k,X=ax+(bx-ax)*k*.86,Y=ay+(by-ay)*k*.86-34*s+Math.abs(Math.sin(t*14))*2*(k<1?1:0);
   if(k>.04){c.fillStyle='#2f2a26';for(const w of[-30,26])c.fillRect(X+w*s-9*s,Y+34*s+(w>0?12:0)*s,22*s,18*s);cubo(c,X,Y+4*s,108*s,['#4a3728','#8d8983','#6e6a65']);if(u>.5||j===0){cubo(c,X-20*s,Y-32*s,40*s,p.c);cubo(c,X+18*s,Y-28*s,36*s,p.c)}}});
  polvo(200,300,1200,1800)(c,t,dt,D,m)},
 imprenta(c,t,dt,D,m){polvo(230,280,800,760)(c,t,dt*1.5,D,m)}
};

/* ---------- pantallas ---------- */
const tema=c=>E.tema[c]||'',lleva_=(p,c)=>p.txt?`Quedaste en: ${esc(p.txt)}`:p.f?'Sin detalle de la clase anterior':'Aún sin clases registradas';
const iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),fec=(s,o)=>new Date(s+'T12:00').toLocaleDateString('es-CL',o||{weekday:'long',day:'numeric',month:'long'});
const suma=(f,n)=>{const d=new Date(f+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const semana=(k=0)=>{const d=new Date,w=d.getDay();d.setDate(d.getDate()+(w===6?2:w===0?1:1-w)+k*7);const l=iso(d);return DIAS.map((_,i)=>suma(l,i))};
const libre=f=>E.libre.find(x=>x.d<=f&&f<=x.h);
const deHoy=(c,f)=>E.log[c].find(l=>l.f===f),previo=(c,f)=>E.log[c].filter(l=>l.f<f).sort((a,b)=>a.f<b.f?-1:1).pop()||{f:'',st:'',txt:'',sig:'',oa:[]};
const ahora_=()=>{const f=iso(new Date),i=semana().indexOf(f);return i<0||libre(f)?null:E.hor[i].find(c=>!deHoy(c,f))||E.hor[i][E.hor[i].length-1]||null};
const usosOA=(c,i)=>[E.log[c].filter(l=>l.f&&l.oa.includes(i)),E.su[c].concat(E.fo[c]).filter(e=>e.oa.includes(i))];
const recalcula=(c,antes)=>{for(const i of antes){const[l,e]=usosOA(c,i);E.cob[c][i-1]=Math.max(E.man[c][i-1],e.length?2:l.length?1:0)}};
const marcaOA=(c,l,v)=>l.forEach(i=>{E.cob[c][i-1]=Math.max(E.cob[c][i-1],v)});
// Selector de OA: muestra los más probables y permite abrir la lista completa
function selOA(c,sel,sug){const L=OAS[c[0]],fila=i=>`<button type="button" class="t elige" data-oa="${i}" aria-pressed="${sel.has(i)}"><span>OA ${i} ${L[i-1].t}</span></button>`,S=[...new Set([...sel,...sug])].filter(i=>i>0&&i<=L.length).slice(0,Math.max(3,sel.size));
 return`<div class="oas">${S.map(fila).join('')}<div class="resto" hidden>${L.map((_,k)=>k+1).filter(i=>!S.includes(i)).map(fila).join('')}</div><button type="button" class="liga" data-todos>Ver todos los OA</button></div>`}
function ligaOA(sel,al){$('[data-todos]').onclick=e=>{$('.resto').hidden=false;e.target.remove()};$$('[data-oa]').forEach(b=>b.onclick=()=>{const i=+b.dataset.oa;sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));toca();al?.(i)})}
const sugiere=c=>{const l=previo(c,'9999').oa,p=E.cob[c].findIndex(x=>!x)+1;return[...l,(l[l.length-1]||0)+1,p]};

const MOTIVOS=['Feriado local','Acto','Consejo','Licencia','Suspensión'];
function hojaLibre(i,f){
 const x=i==null?{d:f,h:f,q:''}:E.libre[i];
 hoja(`<h2>${i==null?'Marcar sin clases':'Días sin clases'}</h2><p class="peq" style="margin:0 0 8px">Lo planificado pasa solo a la clase siguiente de cada curso.</p><div class="chips" style="flex-wrap:wrap">${MOTIVOS.map(m=>`<button class="t" data-mo="${m}" aria-pressed="${m===x.q}">${m}</button>`).join('')}</div>
 <div class="ficha"><label>Motivo<input id="evn" value="${esc(x.q)}" autocomplete="off"></label></div><div class="ficha"><label>Desde<input id="evf" type="date" value="${x.d}"></label><label>Hasta<input id="evh" type="date" value="${x.h}"></label></div><button class="b w" id="gua">Guardar</button><button class="b p w" data-x style="margin-top:8px">Volver</button>${i==null?'':`<div class="aparte"><button class="liga rojo" id="qui">Quitar: sí hay clases</button></div>`}`);
 $$('[data-mo]').forEach(b=>b.onclick=()=>{$('#evn').value=b.dataset.mo;$$('[data-mo]').forEach(z=>z.setAttribute('aria-pressed',z===b));toca()});
 $('#gua').onclick=()=>{let d=$('#evf').value||x.d,h=$('#evh').value||d;if(h<d)[d,h]=[h,d];const q=$('#evn').value.trim()||'Sin clases',cho=E.ev.filter(e=>e.f>=d&&e.f<=h);cambia(()=>{if(i==null)E.libre.push({d,h,q});else E.libre[i]={d,h,q};E.libre.sort((a,b)=>a.d<b.d?-1:1)});cierra();aviso(cho.length?`${q}. Ojo: ${cho.map(e=>`${e.q} ${e.c}`).join(', ')} queda en esos días`:`${q}: sin clases`,1)};
 if(i!=null)$('#qui').onclick=()=>{cambia(()=>E.libre.splice(i,1));cierra();aviso(`${x.q}: ahora hay clases`,1)}}

function hojaTrab(c,nuevo){
 const T=E.tg[c],t=T[E.ti[c]],vac=()=>T[E.ti[c]].g.map((_,k)=>({nom:`Grupo ${k+1}`,n:'',m:[]}));
 hoja(nuevo?`<h2>Nuevo trabajo grupal en ${c}</h2><div class="ficha"><label>Nombre<input id="nn" value="Trabajo grupal ${T.length+1}" autocomplete="off"></label></div><button class="b w" id="tv">Empezar con grupos vacíos</button><button class="b p w" id="ti" style="margin-top:8px">Usar los mismos grupos</button><button class="b p w" data-x style="margin-top:8px">Volver</button>`:`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Trabajo grupal de ${c}</h2><button class="b" data-x>Listo</button></div><div class="ficha"><label>Nombre<input id="tn" value="${esc(t.nom)}" aria-label="Nombre del trabajo" autocomplete="off"></label></div><div class="aparte"><button class="liga rojo" id="tb2">Borrar este trabajo</button></div>`);
 if(nuevo){const x=$('#nn');x.focus();x.select();const crea=g=>{const nom=x.value.trim()||`Trabajo grupal ${T.length+1}`;cambia(()=>{T.push({nom,g});E.ti[c]=T.length-1;E.grupo=0});cierra();aviso(`${nom} creado`,1)};$('#tv').onclick=()=>crea(vac());$('#ti').onclick=()=>crea(t.g.map(g=>({nom:g.nom,n:'',m:[...g.m]})))}
 else{$('#tn').oninput=e=>t.nom=e.target.value;$('#tb2').onclick=()=>duda(`¿Borrar ${t.nom}?`,'Se borran sus grupos. Las notas ya puestas se conservan.',[['Borrar trabajo',()=>{cambia(()=>{T.splice(E.ti[c],1);if(!T.length)T.push({nom:'Trabajo grupal 1',g:[{nom:'Grupo 1',n:'',m:[]}]});E.ti[c]=0;E.grupo=0});cierra();aviso(`${t.nom} borrado`,1)}],['Cancelar',null,'p']])}}

function hojaCierre(c,f){
 const y=deHoy(c,f),p=previo(c,f),sel=new Set(y?y.oa:p.oa);
 hoja(`<h2>${c}, ${fec(f,{weekday:'long',day:'numeric',month:'short'})}</h2><label class="peq" for="nt">Hasta dónde llegaron</label><textarea id="nt" rows="2">${esc(y?y.txt:p.sig||'')}</textarea><label class="peq" for="ns">Para la próxima clase</label><textarea id="ns" rows="2" placeholder="Qué toca después">${esc(y?y.sig:'')}</textarea>
 <span class="peq">OA trabajados hoy</span>${selOA(c,sel,sugiere(c))}
 <span class="peq">Guardar como</span><div class="seg">${['Terminado','A medias','No se hizo'].map(x=>`<button class="t" data-r="${x}" style="min-height:58px" aria-pressed="${y?.st===x}">${x}</button>`).join('')}</div><button class="b p w" data-x>Volver</button>`);Object.assign($('#hoja').dataset,{c,f});
 ligaOA(sel);
 $$('[data-r]').forEach(r=>r.onclick=()=>{const st=r.dataset.r,no=st==='No se hizo',txt=$('#nt').value.trim(),sig=$('#ns').value.trim();
  cambia(()=>{const l={f,st,txt:no?p.txt:txt||p.txt,sig:no?p.sig:sig||(st==='A medias'&&(txt||p.sig)?'terminar '+(txt||p.sig):''),oa:no?[]:[...sel].sort((a,b)=>a-b)},ant=y?y.oa:[];E.log[c]=E.log[c].filter(x=>x.f!==f).concat(l);recalcula(c,ant.filter(i=>!l.oa.includes(i)));marcaOA(c,l.oa,1);const D=E.hor[E.dia],s=D[D.indexOf(c)+1];if(!y&&s&&f===semana(E.sem||0)[E.dia])E.act=s});
  cierra();toca();aviso(`Clase de ${c}: ${st.toLowerCase()}${sel.size&&!no?`, OA ${[...sel].sort((a,b)=>a-b).join(', ')}`:''}`,1)})}

const LIB={'5°A':[330,1450],'6°A':[725,1450],'6°B':[1118,1450],'7°A':[258,2028],'8°A':[725,1985],'8°B':[1118,1985]};for(const k in LIB)LIB[k][1]-=446;
const GP=[[400,480],[342,1000],[1080,1000],[725,1440]];
const pct=c=>{const v=E.cob[c],a=v.filter(x=>x).length;return[a,v.length,Math.round(a/v.length*100)]};
const nota=(p,M,es)=>{if(p==null||!(M>0)||p>M)return null;const k=M*(es?.5:.6);return Math.round((p<k?1+3*p/k:4+3*(p-k)/(M-k))*10+1e-6)/10};
const cn=x=>x==null?'–':x.toFixed(1).replace('.',','),co=x=>String(Math.round(x*10)/10).replace('.',','),aNum=s=>{const v=parseFloat(String(s).replace(',','.'));return isNaN(v)?null:v},media=l=>l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*10+1e-6)/10:null;
const fo=c=>E.fo[c][E.fi[c]],su=c=>E.su[c][E.si[c]],prom=(c,a)=>media(E.su[c].map(s=>nota(s.p[a.id],s.tot,a.pie)).filter(x=>x!=null)),nro=(c,id)=>E.al[c].findIndex(a=>a.id===id)+1;
const gru=c=>E.tg[c][E.ti[c]].g;
const nuevoAl=(c,n='',mas={})=>E.al[c].push({id:E.sig[c]++,n,pie:false,...mas}),ult=l=>l[l.length-1];
function migra(o){o.log??={};o.man??={};o.libre??=LIBRES.map(x=>({...x}));o.sem=0;o.anim??='si';o.fin??={...FIN};{const v=o.libre.find(x=>x.d==='2027-12-04');if(v)v.d='2027-12-18'}o.tg??={};o.ti??={};o.hor??=HORARIO.map(d=>[...d]);o.tema??=Object.fromEntries(Object.entries(CURSOS).map(([c,q])=>[c,q.tema]));o.ejemplo??=Object.values(o.al).some(l=>l.some(a=>a.n==='Hildegarda de Bingen'));for(const c in CURSOS){o.tg[c]??=[{nom:'Trabajo grupal 1',g:o.gr?.[c]||[{nom:'Grupo 1',n:'',m:[]}]}];o.ti[c]??=0;o.man[c]??=[...o.cob[c]];o.log[c]??=[primera(c)];for(const t of['fo','su'])o[t][c].forEach(e=>{e.a??={};e.oa??=[]})}delete o.hecho;delete o.gr;return o}
const corto=n=>{const p=n.split(',');if(p.length<2)return n;const ape=p[0].trim().split(/\s+/),nom=p[1].trim().split(/\s+/)[0]||'',may=s=>s===s.toUpperCase()?s[0]+s.slice(1).toLowerCase():s;return`${nom&&may(nom)} ${ape[0]?may(ape[0]):''}`.trim()};
const conDatos=(c,a)=>E.fo[c].some(e=>e.v[a.id])||E.su[c].some(e=>e.p[a.id]!=null);
function quitaAl(c,id){E.al[c]=E.al[c].filter(a=>a.id!==id);E.tg[c].forEach(t=>t.g.forEach(g=>g.m=g.m.filter(x=>x!==id)));E.fo[c].forEach(f=>{delete f.v[id];delete f.a[id]});E.su[c].forEach(s=>{delete s.p[id];delete s.a[id]})}

/* ---------- lista del curso ---------- */
function hojaAl(c,sube){
 const L=E.al[c];
 hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Estudiantes de ${c}</h2><button class="t" data-x>Listo</button></div>
 <div class="fila" style="margin:12px 0;justify-content:space-between"><span>Cantidad</span><span class="paso"><button class="t" data-c="-1" aria-label="Quitar el último">−</button><input id="can" inputmode="numeric" value="${L.length}" aria-label="Cantidad de estudiantes"><button class="t" data-c="1" aria-label="Agregar uno">+</button></span></div>
 <div class="seg" style="grid-template-columns:1fr 1fr"><button class="t" id="peg">Pegar lista</button><button class="t" id="orden">Ordenar A–Z</button></div>
 <div id="pl" hidden><label class="peq" for="tx">Un nombre por línea, en orden de lista</label><textarea id="tx" rows="6"></textarea><button class="b w" id="usa">Usar esta lista</button></div>
 <p class="peq" style="margin:10px 0 6px">Marca «50 %» a quienes tienen exigencia PIE.</p>
 ${L.map((a,i)=>`<div class="est1"><b>${i+1}</b><input id="n${a.id}" data-nom="${a.id}" value="${esc(a.n)}" placeholder="Nombre" aria-label="Nombre del ${i+1}" autocomplete="off" enterkeyhint="next"><button class="t" data-pie="${a.id}" aria-pressed="${a.pie}" aria-label="Exigencia de 50 % para el ${i+1}">50 %</button><button class="t" data-fuera="${a.id}" aria-label="Quitar al ${i+1}">×</button></div>`).join('')}`);
 const d=$('#hoja>div');if(sube!=null){d.style.animation='none';d.scrollTop=sube}
 const otra=()=>{const y=d.scrollTop;hojaAl(c,y)};
 const protege=(l,hace)=>{const m=l.filter(a=>conDatos(c,a));if(!m.length)return hace();duda(m.length===1?'Este estudiante tiene notas':`${m.length} estudiantes tienen notas`,`${m.map(x=>x.n||'Sin nombre').slice(0,5).join(', ')}. Si continúas, también se borran sus notas.`,[['Quitar y borrar notas',hace],['Cancelar',()=>{$('#can').value=E.al[c].length},'p']])};
 const lleva=n=>{n=Math.max(1,Math.min(50,n|0));protege(E.al[c].slice(n),()=>{cambia(()=>{while(E.al[c].length<n)nuevoAl(c);while(E.al[c].length>n)quitaAl(c,ult(E.al[c]).id)});otra();aviso(`${c}: ${n} estudiantes`,1)})};
 $$('[data-c]').forEach(b=>b.onclick=()=>{toca();lleva(E.al[c].length+ +b.dataset.c)});$('#can').onchange=e=>lleva(aNum(e.target.value)||L.length);
 $$('[data-nom]').forEach((x,i,T)=>{x.oninput=()=>{L.find(a=>a.id===+x.dataset.nom).n=x.value};x.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();T[i+1]?.focus()}}});
 $$('[data-pie]').forEach(b=>b.onclick=()=>{const a=L.find(a=>a.id===+b.dataset.pie);cambia(()=>a.pie=!a.pie);b.setAttribute('aria-pressed',a.pie);toca()});
 $$('[data-fuera]').forEach(b=>b.onclick=()=>{const id=+b.dataset.fuera,q=L.find(a=>a.id===id);toca();protege([q],()=>{cambia(()=>quitaAl(c,id));otra();aviso(`${q.n||'Estudiante'} fuera de la lista`,1)})});
 $('#peg').onclick=()=>{const p=$('#pl');p.hidden=!p.hidden;if(!p.hidden)$('#tx').focus()};
 $('#usa').onclick=()=>{const N=$('#tx').value.split('\n').map(s=>s.replace(/^\s*\d+\s*[.)\-\t ]\s*/,'').trim()).filter(Boolean).slice(0,50);if(!N.length)return;
  protege(E.al[c].slice(N.length),()=>{cambia(()=>{N.forEach((n,i)=>{if(E.al[c][i])E.al[c][i].n=n;else nuevoAl(c,n)});while(E.al[c].length>N.length)quitaAl(c,ult(E.al[c]).id)});hojaAl(c,0);aviso(`Lista de ${N.length} nombres cargada`,1)})};
 $('#orden').onclick=()=>{cambia(()=>E.al[c].sort((a,b)=>(a.n||'\uffff').localeCompare(b.n||'\uffff','es')));otra();aviso('Lista ordenada',1)}}
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9ñ]+/).filter(Boolean);
// Lee lo copiado de una planilla: solo valores en orden, o número/nombre y valor
function leePega(txt,A,f,tot){
 const val=t=>{t=t.trim();if(t==='')return null;if(/^(a|aus\.?|ausente|p|pend\.?|pendiente|-|–)$/i.test(t))return'A';if(f){const u=t.toUpperCase();return NIV.includes(u)?u:undefined}return/^\d+([.,]\d+)?$/.test(t)?aNum(t):undefined};
 const lin=txt.replace(/\r/g,'').replace(/\n+$/,'').split('\n'),ok=[],mal=[];let pos=0;
 lin.forEach((l,k)=>{let ce=l.split(/\t|;/).map(s=>s.trim());if(ce.length===1&&/\s/.test(ce[0])){const m=/^(.*\S)\s+(\S+)$/.exec(ce[0]);if(m&&val(m[2])!==undefined)ce=[m[1],m[2]]}
  const v=val(ce[ce.length-1]),rot=ce.slice(0,-1).join(' ').trim();if(v===undefined){if(k>0||ce.length===1&&!/^[a-záéíóúñ ]+$/i.test(l))mal.push([l,'No entendí el valor']);return}
  let al;if(/[a-záéíóúñ]/i.test(rot)){const t=llano(rot).filter(x=>!/^\d+$/.test(x)),C=A.filter(x=>{const n=llano(x.n);if(!n.length)return false;const[me,ma]=t.length<=n.length?[t,n]:[n,t];return me.every(z=>ma.includes(z))&&(me.length>1||me.length===ma.length)});if(C.length!==1){mal.push([rot,C.length?'Coincide con más de una persona':'No está en la lista']);return}al=C[0]}
  else if(/^\d+$/.test(rot))al=A[+rot-1];else al=A[pos++];
  if(!al){mal.push([l,'No hay estudiante para este valor']);return}if(v===null)return;if(typeof v==='number'&&v>tot){mal.push([`${al.n||nro_(A,al)}: ${co(v)}`,`Supera el total de ${co(tot)}`]);return}ok.push([al,v])});
 return[ok,mal]}
const nro_=(A,x)=>'N.º '+(A.indexOf(x)+1);
function hojaPega(c,f){
 const ev=f?fo(c):su(c),A=E.al[c];let ok=[];
 hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Pegar ${f?'resultados':'puntajes'}</h2><button class="t" data-x>Volver</button></div><p class="peq">${esc(ev.nom)} de ${c}${f?'':`, total ${ev.tot?co(ev.tot):'sin definir'}`}. Copia la columna desde Excel o Sheets. Sirve sola, en orden de lista, o junto al nombre. Escribe A si faltó.</p><textarea id="tx" rows="5" placeholder="${f?'MB&#10;B&#10;A':'25&#10;18,5&#10;A'}" aria-label="Valores copiados"></textarea><button class="b w" id="car" disabled>Pega los valores arriba</button><div id="vis"></div>`);
 $('#tx').focus();$('#tx').oninput=e=>{let mal;[ok,mal]=leePega(e.target.value,A,f,ev.tot||0);$('#car').disabled=!ok.length;$('#car').textContent=ok.length?`Cargar ${ok.length} de ${A.length}`:'Nada para cargar todavía';
  $('#vis').innerHTML=mal.map(m=>`<div class="ln"><b class="rojo">${esc(m[1])}</b><br><span class="priv">${esc(m[0])}</span></div>`).join('')+ok.map(([a,v])=>`<div class="fila ln"><span>${nro(c,a.id)} <span class="priv">${esc(a.n)}</span></span><b class="priv">${v==='A'?'Ausente':f?v:`${co(v)} → ${cn(nota(v,ev.tot,a.pie))}`}</b></div>`).join('')};
 $('#car').onclick=()=>{const D=f?ev.v:ev.p,pisa=ok.filter(([a,v])=>D[a.id]!=null&&D[a.id]!==v).length,hace=()=>{cambia(()=>ok.forEach(([a,v])=>{if(v==='A'){ev.a[a.id]=1;delete D[a.id]}else{D[a.id]=v;delete ev.a[a.id]}}));cierra();aviso(`${ok.length} ${f?'resultados cargados':'puntajes cargados'}`,1)};
  pisa?duda(`Se ${pisa===1?'reemplaza 1 valor':`reemplazan ${pisa} valores`}`,'Ya tenían otro resultado en esta evaluación.',[['Reemplazar y cargar',hace],['Cancelar',null,'p']]):hace()}}
const vale=(ev,f,a)=>ev.a[a.id]?'Ausente':f?ev.v[a.id]||'':nota(ev.p[a.id],ev.tot,a.pie)==null?'':cn(nota(ev.p[a.id],ev.tot,a.pie));
function hojaTras(c,f){
 const ev=f?fo(c):su(c),A=E.al[c],T=ev.t??={};if(N)N.pantalla(true);else try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}
 const dib=()=>{const con=A.filter(a=>vale(ev,f,a)&&!ev.a[a.id]),li=con.filter(a=>T[a.id]===vale(ev,f,a)),sg=con.find(a=>T[a.id]!==vale(ev,f,a));
  $('#hoja .tras').innerHTML=`<p style="margin:0 0 6px"><b>${li.length} de ${con.length}</b> pasadas a la página oficial</p><div class="barra" style="margin-bottom:12px"><i style="animation:none;width:${con.length?li.length/con.length*100:0}%"></i></div>${A.map((a,i)=>{const v=vale(ev,f,a),y=v&&T[a.id]===v,x=T[a.id]&&!y;return`<button class="t elige tr ${sg===a?'sigue':''}" data-tr="${a.id}" aria-pressed="${!!y}" ${v&&!ev.a[a.id]?'':'disabled'}><span><b>${i+1}</b> <span class="priv">${esc(a.n)}</span>${x?`<br><span class="peq rojo">Cambió, antes ${T[a.id]}</span>`:''}</span><b class="val priv">${v||'–'}</b></button>`}).join('')}`;
  $$('[data-tr]').forEach(b=>b.onclick=()=>{const id=+b.dataset.tr,a=A.find(a=>a.id===id),v=vale(ev,f,a);if(T[id]===v)delete T[id];else T[id]=v;toca();guarda();dib();const z=$('.sigue'),d=$('#hoja>div');if(z)d.scrollBy({top:z.getBoundingClientRect().top-d.getBoundingClientRect().top-d.clientHeight*.4,behavior:mo.quieto?'auto':'smooth'})})};
 hoja(`<div class="fila" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">Traspasar ${esc(ev.nom)} · ${c}</h2><button class="t" data-x>Listo</button></div><p class="peq">Copia cada nota en la página oficial y toca la fila para marcarla. La pantalla queda encendida.</p><div class="tras"></div>`);dib()}
function hojaEv(c,f,nueva){
 const lis=f?E.fo[c]:E.su[c],ix=f?'fi':'si',ev=lis[E[ix][c]],sel=new Set(ev.oa),otros=lista().filter(x=>x!==c).sort((a,b)=>(b[0]===c[0])-(a[0]===c[0])),a=new Set(otros.filter(x=>x[0]===c[0]));
 const hay=Object.keys(f?ev.v:ev.p).length;
 hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">${nueva?'Nueva evaluación':esc(ev.nom)} · ${c}</h2><button class="b" data-x>Listo</button></div>
 <div class="ficha"><label>Nombre<input id="enom" value="${esc(ev.nom)}" aria-label="Nombre de la evaluación" autocomplete="off"></label>${f?'':`<label class="tot">Puntaje total<input id="etot2" inputmode="decimal" aria-label="Puntaje total" value="${ev.tot==null?'':co(ev.tot)}" autocomplete="off"></label>`}</div>${nueva?'':`<div class="seg" style="grid-template-columns:1fr 1fr"><button class="t" id="peg2">Pegar ${f?'resultados':'puntajes'}</button><button class="t" id="tra2">Traspasar</button></div>`}
 <span class="peq">OA que evalúa</span>${selOA(c,sel,sugiere(c))}
 <div class="aparte"><b>Copiar a otro curso</b><p class="peq" style="margin:2px 0 8px">Lleva nombre, ${f?'':'puntaje total '}y OA, sin notas.</p><div class="chips" style="flex-wrap:wrap">${otros.map(x=>`<button class="t" data-cp="${x}" aria-pressed="${a.has(x)}">${x}</button>`).join('')}</div><button class="b p w" id="cop" style="margin-top:8px"></button></div>
 <div class="aparte"><button class="liga rojo" id="bor">Borrar esta evaluación</button></div>`);
 if(!nueva){$('#peg2').onclick=()=>hojaPega(c,f);$('#tra2').onclick=()=>hojaTras(c,f)}
 ligaOA(sel,i=>cambia(()=>{ev.oa=[...sel].sort((x,y)=>x-y);if(sel.has(i))marcaOA(c,[i],2);else recalcula(c,[i])},`OA de ${ev.nom}`));
 $('#enom').oninput=e=>ev.nom=e.target.value;if(!f)$('#etot2').oninput=e=>{e.target.value=e.target.value.replace(/[^\d.,]/g,'');ev.tot=aNum(e.target.value)};
 const rot=()=>{$('#cop').textContent=a.size?`Copiar a ${[...a].join(' y ')}`:'Elige un curso';$('#cop').disabled=!a.size};rot();
 $$('[data-cp]').forEach(b=>b.onclick=()=>{const x=b.dataset.cp;a.has(x)?a.delete(x):a.add(x);b.setAttribute('aria-pressed',a.has(x));toca();rot()});
 $('#cop').onclick=()=>{const d=[...a];cambia(()=>d.forEach(x=>{const l=f?E.fo[x]:E.su[x],o=x[0]===c[0]?[...ev.oa]:[];l.push(f?{nom:ev.nom,v:{},a:{},oa:o,f:iso(new Date)}:{nom:ev.nom,tot:ev.tot,p:{},a:{},oa:o,f:iso(new Date)});E[ix][x]=l.length-1;marcaOA(x,o,2)}));cierra();aviso(`${ev.nom} copiada a ${d.join(' y ')}`,1)};
 const borra=()=>{cambia(()=>{const o=ev.oa;lis.splice(E[ix][c],1);if(!lis.length)lis.push(f?{nom:'Actividad 1',v:{},a:{},oa:[]}:{nom:'Prueba 1',tot:30,p:{},a:{},oa:[]});E[ix][c]=0;recalcula(c,o)});cierra();aviso(`${ev.nom} borrada`,1)};
 $('#bor').onclick=()=>hay?duda(`¿Borrar ${ev.nom}?`,`Tiene ${hay} ${hay===1?'resultado':'resultados'} de ${c}.`,[['Borrar evaluación',borra],['Cancelar',null,'p']]):borra();
 if(nueva){const x=$('#enom');x.focus();x.select()}}

/* ---------- estudiantes ---------- */
const casi=(c,ev,D)=>(Object.keys(D).length+Object.keys(ev.a).length)>=E.al[c].length*.6;
// Estado de cada evaluación para una persona: valor, ausente, sin nota, por ingresar o anterior a su llegada
function hist(c,a){const una=(t,ev,i)=>{const D=t==='S'?ev.p:ev.v,x=D[a.id],n=t==='S'?nota(x,ev.tot,a.pie):x;return{t,i,ev,x,n,e:ev.a[a.id]?'Ausente':x!=null&&x!==''?'ok':a.ing&&(ev.f||'')<a.ing?'Antes de llegar':casi(c,ev,D)?'Sin nota':'Por ingresar'}};
 return[...E.su[c].map((e,i)=>una('S',e,i)),...E.fo[c].map((e,i)=>una('F',e,i))]}
const falta=(c,a)=>hist(c,a).filter(h=>h.e==='Ausente'||h.e==='Sin nota');
const susGrupos=(c,id)=>E.tg[c].map((t,k)=>({t,k,j:t.g.findIndex(g=>g.m.includes(id))}));
function salta(p,op,luego){Object.assign(E,op);if(ir===p){cierra();main.scrollTop=0;pinta()}else ve(p,{});if(luego)setTimeout(luego,ir===p?120:900)}
const vaEval=(c,h,id)=>{salta('notas',{curso:c,tab:h.t},()=>{const r=$(h.t==='S'?`#p${id}`:`[data-pf="${id}"]`)?.closest('.al');if(!r)return;main.scrollTop+=r.getBoundingClientRect().top-main.getBoundingClientRect().top-main.clientHeight*.4;r.classList.add('luce');if(h.t==='S')$(`#p${id}`).focus({preventScroll:true})});E[h.t==='F'?'fi':'si'][c]=h.i;if(ir==='notas')pinta()};
function grafico(H){const w=340,h=132,x=i=>30+i*(w-52)/(H.length-1),y=n=>12+(7-n)*(h-36)/6;
 return`<svg viewBox="0 0 ${w} ${h}" class="graf" role="img" aria-label="Notas en orden: ${H.map(z=>`${esc(z.ev.nom)} ${cn(z.n)}`).join(', ')}"><line x1="30" x2="${w-8}" y1="${y(4)}" y2="${y(4)}" stroke="#a89a85" stroke-dasharray="4 4"/><text x="24" y="${y(4)+4}" text-anchor="end">4,0</text><text x="24" y="${y(7)+4}" text-anchor="end">7,0</text><text x="24" y="${y(1)+4}" text-anchor="end">1,0</text><polyline fill="none" stroke="#b9502a" stroke-width="2" points="${H.map((z,i)=>`${x(i)},${y(z.n)}`).join(' ')}"/>${H.map((z,i)=>`<g><title>${esc(z.ev.nom)}: ${cn(z.n)}</title><rect x="${x(i)-6}" y="${y(z.n)-6}" width="12" height="12" fill="${z.n<4?'#f7f2e6':'#b9502a'}" stroke="${z.n<4?'#b9502a':'#f7f2e6'}" stroke-width="2"/>${H.length<=7||i===H.length-1?`<text class="v" x="${x(i)}" y="${y(z.n)+(z.n>6.2?21:-11)}" text-anchor="middle">${cn(z.n)}</text>`:''}</g>`).join('')}</svg>`}
function hojaPerfil(c,id){
 const A=E.al[c],k=A.findIndex(a=>a.id===id),a=A[k];if(!a)return;const H=hist(c,a),F=falta(c,a),N=H.filter(h=>h.t==='S'&&h.n!=null),p=prom(c,a),fo_=NIV.map(x=>H.filter(h=>h.t==='F'&&h.x===x).length),G=susGrupos(c,id),flo=[...new Set(H.filter(h=>h.t==='S'?h.n!=null&&h.n<4:h.x==='S'||h.x==='I').flatMap(h=>h.ev.oa))].sort((x,y)=>x-y);
 const fila=h=>`<button class="ev" data-h="${h.t}${h.i}"><span style="flex:1"><b>${esc(h.ev.nom)}</b><br><span class="peq">${h.t==='S'?'Sumativa':'Formativa'}${h.t==='S'&&h.x!=null?`, ${co(h.x)} de ${co(h.ev.tot||0)} puntos`:''}</span></span><b class="${h.e==='ok'?`px priv ${h.t==='S'&&h.n<4?'rojo':''}`:h.e==='Ausente'||h.e==='Sin nota'?'rojo':'peq'}" style="${h.e==='ok'?'font-size:22px':''}">${h.e==='ok'?(h.t==='S'?cn(h.n):h.x):h.e}</b></button>`;
 hoja(`<div class="fila" style="justify-content:space-between;flex-wrap:nowrap"><button class="t" id="ali">‹ Lista</button><span class="fila" style="flex-wrap:nowrap"><button class="t" id="ant" aria-label="Estudiante anterior" ${k?'':'disabled'}>‹</button><button class="t" id="sgt" aria-label="Estudiante siguiente" ${k<A.length-1?'':'disabled'}>›</button><button class="t" data-x>Listo</button></span></div>
 <div class="fila" style="margin:14px 0 4px;flex-wrap:nowrap;align-items:flex-start"><b class="num px">${k+1}</b><div style="flex:1"><h2 class="priv" style="margin:0">${esc(a.n)||'Sin nombre'}</h2><span class="peq">${c}${a.pie?' · exigencia 50 %':''}${a.ing?` · llegó el ${fec(a.ing,{day:'numeric',month:'long'})}`:''}</span></div><div style="text-align:right"><b class="px priv ${p!=null&&p<4?'rojo':''}" style="font-size:36px;line-height:1">${cn(p)}</b><br><span class="peq">promedio</span></div></div>
 ${N.length>1?`<div class="priv-g">${grafico(N)}</div>`:''}
 <h3>${F.length?`Le ${F.length===1?'falta 1 evaluación':`faltan ${F.length} evaluaciones`}`:'Evaluaciones al día'}</h3>${F.map(fila).join('')}
 <h3>Trabajos grupales</h3>${G.map(({t,k:q,j})=>{const g=t.g[j];return`<button class="ev" data-tg="${q},${Math.max(0,j)}"><span style="flex:1"><b>${esc(t.nom)}</b><br><span class="peq">${g?`${esc(g.nom)}, con los números ${g.m.filter(i=>i!==id).map(i=>nro(c,i)).sort((x,y)=>x-y).join(', ')||'(nadie más)'}`:'Todavía sin grupo'}</span></span><b class="${g?'px':'rojo'}">${g?g.n||`G${j+1}`:'Asignar'}</b></button>`}).join('')}
 <h3>Resultados</h3>${fo_.some(x=>x)?`<div class="dist">${NIV.map((x,i)=>`<i style="background:${CN[x]};color:#fff;flex:${fo_[i]}">${fo_[i]?`${x} ${fo_[i]}`:''}</i>`).join('')}</div>`:''}${H.filter(h=>h.e!=='Ausente'&&h.e!=='Sin nota').map(fila).join('')||'<p class="peq">Todavía no hay resultados.</p>'}
 ${flo.length?`<h3>OA por reforzar</h3><p style="margin:0">${flo.map(i=>`OA ${i} ${OAS[c[0]][i-1].t}`).join('<br>')}</p>`:''}
 <h3>Observaciones</h3>${(a.obs||[]).map((o,i)=>`<div class="fila ln"><span><span class="priv">${esc(o.t)}</span><br><span class="peq">${fec(o.f)}</span></span><button class="t" data-bo="${i}" aria-label="Borrar observación">×</button></div>`).join('')}<textarea id="ob" rows="2" placeholder="Escribe una observación breve" aria-label="Observación nueva"></textarea><button class="b p w" id="gob">Guardar observación</button>
 <div class="aparte"><h3 style="margin-top:0">Datos</h3><div class="ficha"><label>Nombre<input id="pn" value="${esc(a.n)}" aria-label="Nombre de N.º ${k+1}" autocomplete="off"></label><button class="t" id="pp" aria-pressed="${a.pie}" style="align-self:end;height:46px">50 %</button></div><button class="b p w" id="cor">${N?'Compartir resumen':'Copiar resumen'}</button><button class="liga rojo" id="pq" style="margin-top:8px">Quitar del curso</button></div>`);
 $('#ali').onclick=()=>hojaLista(c);$('#ant').onclick=()=>{toca();hojaPerfil(c,A[k-1].id)};$('#sgt').onclick=()=>{toca();hojaPerfil(c,A[k+1].id)};$('#hoja>div').scrollTop=0;
 $$('[data-h]').forEach(b=>b.onclick=()=>{toca();vaEval(c,{t:b.dataset.h[0],i:+b.dataset.h.slice(1)},id)});
 $$('[data-tg]').forEach(b=>b.onclick=()=>{const[q,j]=b.dataset.tg.split(',').map(Number);toca();E.ti[c]=q;salta('grupos',{curso:c,grupo:j})});
 $('#gob').onclick=()=>{const t=$('#ob').value.trim();if(!t)return $('#ob').focus();cambia(()=>(a.obs??=[]).unshift({f:iso(new Date),t}),'Observación nueva');toca();hojaPerfil(c,id);aviso('Observación guardada',1)};
 $$('[data-bo]').forEach(b=>b.onclick=()=>{cambia(()=>a.obs.splice(+b.dataset.bo,1));hojaPerfil(c,id);aviso('Observación borrada',1)});
 $('#pn').oninput=e=>a.n=e.target.value;$('#pp').onclick=()=>{cambia(()=>a.pie=!a.pie,'Exigencia de 50 %');toca();hojaPerfil(c,id)};
 $('#cor').onclick=async()=>{const t=[`${a.n||'Estudiante'} (${c}, N.º ${k+1})`,`Promedio: ${cn(p)}`,...H.map(h=>`${h.ev.nom}: ${h.e==='ok'?(h.t==='S'?cn(h.n):h.x):h.e}`),...G.filter(g=>g.j>=0).map(g=>`${g.t.nom}: ${g.t.g[g.j].nom}`),...(a.obs||[]).map(o=>`${fec(o.f,{day:'numeric',month:'short'})}: ${o.t}`)].join('\n');if(N&&(await elige()))return pdf(`<h1>${esc(a.n||'Estudiante')}</h1>`+t.split('\n').slice(1).map(l=>`<div class="ln">${esc(l)}</div>`).join(''),`${a.n||'Estudiante'} ${c.replace('°','')}`);copia(t,'Resumen copiado')};
 $('#pq').onclick=()=>{const hace=()=>{cambia(()=>quitaAl(c,id));hojaLista(c);aviso(`${a.n||'Estudiante'} fuera de ${c}`,1)};duda('¿Quitar del curso?',conDatos(c,a)?`${a.n||'Este estudiante'} tiene notas y también se borran.`:'Los números de lista siguientes se corren en uno.',[['Quitar del curso',hace],['Cancelar',null,'p']])}}
function hojaLista(c){
 const A=E.al[c],fal=A.map(a=>falta(c,a).length),t=fal.filter(x=>x).length;
 hoja(`<div class="fila" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">${c}, ${A.length} estudiantes</h2><button class="t" data-x>Listo</button></div><p class="peq" style="margin:4px 0 10px">${t?`${t} con evaluaciones pendientes. `:''}Toca a alguien para ver su ficha.</p><div class="seg" style="grid-template-columns:1fr 1fr"><button class="b" id="mas1">Agregar estudiante</button><button class="t" id="edl2">Editar lista</button></div><input id="bl" class="cam" type="search" placeholder="Buscar nombre o número" aria-label="Buscar en la lista" autocomplete="off">
 <div id="ll">${A.map((a,i)=>{const p=prom(c,a);return`<button class="ev psn" data-pf="${a.id}"><b class="num px">${i+1}</b><span style="flex:1"><span class="priv">${esc(a.n)||'Sin nombre'}</span>${fal[i]?`<br><span class="peq rojo">${fal[i]===1?'Falta 1 evaluación':`Faltan ${fal[i]} evaluaciones`}</span>`:''}</span><b class="px priv ${p!=null&&p<4?'rojo':''}" style="font-size:20px">${cn(p)}</b></button>`}).join('')}</div>`);
 $('#mas1').onclick=()=>hojaNuevo(c);$('#edl2').onclick=()=>hojaAl(c);$$('#ll [data-pf]').forEach(b=>b.onclick=()=>{toca();hojaPerfil(c,+b.dataset.pf)});
 $('#bl').oninput=e=>{const q=llano(e.target.value);$$('#ll .psn').forEach((b,i)=>{const n=llano(A[i].n);b.hidden=!(!q.length||q.every(z=>n.some(x=>x.startsWith(z))||String(i+1)===z))})}}
function hojaNuevo(c){
 let pie=false;hoja(`<h2>Agregar estudiante a ${c}</h2><p class="peq" style="margin:0 0 6px">Quedará con el N.º ${E.al[c].length+1}. Las evaluaciones anteriores a su llegada no le contarán como faltantes.</p><div class="ficha"><label>Nombre<input id="nn" autocomplete="off" enterkeyhint="done"></label></div><div class="ficha"><label>Fecha de llegada<input id="ni" type="date" value="${iso(new Date)}"></label><button class="t" id="np" aria-pressed="false" style="align-self:end;height:46px">Exigencia 50 %</button></div><button class="b w" id="ng">Agregar</button><button class="b p w" data-x style="margin-top:8px">Volver</button>`);
 $('#nn').focus();$('#np').onclick=e=>{pie=!pie;e.currentTarget.setAttribute('aria-pressed',pie);toca()};$('#nn').onkeydown=e=>{if(e.key==='Enter')$('#ng').click()};
 $('#ng').onclick=()=>{const n=$('#nn').value.trim();if(!n){$('#nn').focus();return aviso('Falta el nombre')}const ing=$('#ni').value;cambia(()=>nuevoAl(c,n,{pie,ing}));toca();hojaPerfil(c,ult(E.al[c]).id);aviso(`${n} es N.º ${E.al[c].length} de ${c}`,1)}}

/* ---------- leccionario ---------- */
// Clases que ya pasaron y no tienen cierre, desde la primera clase registrada
// Horario que regía en una fecha: al cambiarlo, las clases ya hechas siguen con el anterior
const horEn=f=>(E.hs||[]).find(x=>f<=x.h)?.hor||E.hor;
const guardaHor=()=>{const a=suma(iso(new Date),-1);E.hs??=[];if(Object.values(E.log).some(l=>l.some(x=>x.f))&&!E.hs.some(x=>x.h>=a))E.hs.push({h:a,hor:E.hor.map(d=>[...d])})};
function sinRegistro(){const fs=lista().flatMap(c=>E.log[c].map(l=>l.f)).filter(Boolean).sort(),hoy_=iso(new Date),r=[];if(!fs.length)return r;for(let f=fs[0],n=0;f<hoy_&&n<330;f=suma(f,1),n++){const D=horEn(f)[new Date(f+'T12:00').getDay()-1];if(!D||libre(f))continue;for(const c of D)if(!deHoy(c,f))r.push([c,f])}return r.reverse()}
function hojaLecc(solo){const R=sinRegistro().filter(r=>!solo||r[0]===solo);hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Leccionario pendiente</h2><button class="t" data-x>Listo</button></div><p class="peq">Clases que ya pasaron sin registrar. Toca una para completarla.</p>${R.map(([c,f])=>`<button class="ev" data-lc="${c}|${f}"><b class="px" style="font-size:20px;width:48px">${c}</b><span>${fec(f)}</span></button>`).join('')||'<p>Todo registrado.</p>'}`);$$('[data-lc]').forEach(b=>b.onclick=()=>{const[c,f]=b.dataset.lc.split('|');toca();hojaCierre(c,f)})}
function hojaFin(){hoja(`<h2>Cierre del año</h2><p class="peq" style="margin:0">Después del último día con asistencia sigues viendo tus clases, para completar el leccionario.</p><div class="ficha"><label>Último día con asistencia<input id="fa" type="date" value="${E.fin.asis}"></label><label>Último día de clases<input id="fc" type="date" value="${E.fin.cla}"></label></div><button class="b w" id="gfi">Guardar</button><button class="b p w" data-x style="margin-top:8px">Volver</button>`);
 $('#gfi').onclick=()=>{const s=$('#fa').value||E.fin.asis,l=$('#fc').value||E.fin.cla;if(l<s)return aviso('El último día de clases va después de la asistencia');cambia(()=>{const v=E.libre.find(x=>x.d===suma(E.fin.cla,1));if(v)v.d=suma(l,1);E.fin={asis:s,cla:l}});cierra();aviso(`Clases hasta el ${fec(l,{day:'numeric',month:'long'})}`,1)}}

const vacio_=c=>{$('#v1')?.addEventListener('click',()=>{hojaAl(c);$('#pl').hidden=false;$('#tx').focus()});$('#v2')?.addEventListener('click',()=>hojaNuevo(c))};
const elige=()=>new Promise(r=>duda('Resumen del estudiante','Puedes guardarlo como PDF o copiarlo como texto.',[['Crear PDF',()=>r(true)],['Copiar texto',()=>r(false),'p'],['Cancelar',null,'p']]));

/* ---------- ajustes ---------- */
const diasResp=()=>E.resp?Math.round((new Date(iso(new Date)+'T12:00')-new Date(E.resp+'T12:00'))/864e5):99;
const respalda=()=>{yaGuarda();N.archivo(`Bitacora respaldo ${iso(new Date)}.json`,'application/json',JSON.stringify({app:'bitacora',v:1,f:iso(new Date),E}),'respaldo')};
window.__respaldado=()=>{E.resp=iso(new Date);guarda();cierra();pinta();aviso('Respaldo guardado')};
window.__archivo=()=>aviso('Archivo guardado');
window.__recuperado=t=>{let d;try{d=JSON.parse(t)}catch{}const x=d?.app==='bitacora'?d.E:null;if(!x?.al)return aviso('Ese archivo no es un respaldo de Bitácora');const n=Object.values(x.al).reduce((s,l)=>s+l.length,0);duda('¿Recuperar este respaldo?',`Es del ${fec(d.f)} y tiene ${n} estudiantes. Reemplaza lo que hay ahora; se puede deshacer.`,[['Recuperar',()=>{cambia(()=>{Object.assign(E,migra(x));E.act=null;E.sem=0;E.ver=VERSION;E.wno=0});cierra();pinta();aviso('Respaldo recuperado',1)}],['Cancelar',null,'p']])};
// Toques del widget: abren justo la clase, el leccionario, el calendario o los proyectos
const aMedias=()=>abierta()&&$$('#hoja textarea,#hoja input:not([type=search])').some(x=>x.value!==x.defaultValue);
window.__abre=(p,c,f)=>{const a=p==='cerrar'||p==='pendientes'?'hoy':p;if(!P[a])return;
 if($('#b1'))return;
 f||=iso(new Date);const h=$('#hoja').dataset;if(p==='cerrar'&&$('#nt')&&h.c===c&&h.f===f)return;
 if(aMedias())return duda('Tienes algo sin guardar','Si sigues, se pierde lo que estabas escribiendo.',[['Seguir escribiendo',null],['Descartar y continuar',()=>{cierra();__abre(p,c,f)},'p']]);
 if(ocupado)return setTimeout(()=>__abre(p,c,f),120);
 if(abierta())cierra();
 if(c&&CURSOS[c]){E.act=c;E.curso=c}
 if(p==='calendario'){const e=E.ev.filter(e=>e.f>=f).sort((a,b)=>a.f<b.f?-1:1)[0]?.f||f;E.mes=[+e.slice(0,4),+e.slice(5,7)-1]}
 if(p==='taller'){const j=mejorPj();if(j>=0)E.proy=j}
 if(a==='hoy'){E.sem=0;E.dia=0;for(let k=0;k<30;k++){const i=semana(k).indexOf(f);if(i>=0){E.sem=k;E.dia=i;break}}}
 const ya=()=>{if(p==='cerrar'&&CURSOS[c])hojaCierre(c,f);if(p==='pendientes')hojaLecc()};if(a===ir){pinta();ya()}else{ve(a);const t=()=>ocupado?setTimeout(t,60):ya();setTimeout(t,60)}};
const mejorPj=()=>PROY.reduce((m,p,i)=>E.pn[i]<5&&(m<0||E.pn[i]>E.pn[m])?i:m,-1);
// El widget se puede poner desde aquí, sin buscarlo en el menú de Android
const ofreceW=()=>{if(!N?.tieneWidget||E.wno>2||N.tieneWidget()==='si'||$('#nueva').classList.contains('si')||abierta())return;tarjeta(`<b>Lleva tus clases a la pantalla de inicio</b><p style="margin:6px 0 0;font-size:14px;color:var(--sub)">El widget muestra en qué quedó cada curso y te lleva directo a cerrar la clase.</p><div class="dos"><button class="b" id="wsi">Poner widget</button><button class="b p" id="wno">No, gracias</button></div>`);const fin=()=>{E.wno=9;guarda();tarjeta('')};$('#wno').onclick=fin;$('#wsi').onclick=()=>{tarjeta('');poneW()};E.wno=(E.wno||0)+1;guarda()};
const poneW=()=>{yaGuarda();if(N.tieneWidget()==='mano')__widgetMano();else N.ponerWidget()};
window.__widget=()=>{if($('#wi'))cierra();aviso('Tu widget ya está en la pantalla de inicio')};
window.__widgetMano=()=>hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Poner el widget</h2><button class="t" data-x>Listo</button></div><p>Tu pantalla de inicio no deja agregarlo desde aquí. Hazlo a mano:</p><ol style="padding-left:22px;line-height:1.6"><li>Mantén presionado un espacio vacío de la pantalla de inicio.</li><li>Toca Widgets y busca Bitácora.</li><li>Arrastra «Mis clases» a donde lo quieras.</li></ol><p class="peq">¿Usas un Xiaomi, Redmi o Poco? Primero abre los ajustes de la app, entra a Otros permisos y activa los accesos directos en la pantalla de inicio.</p>`);
// Versión nueva: el aviso queda abajo hasta actualizar o elegir «Ahora no»
let vn=null,bajando=false,pedida=false;
const tarjeta=h=>{const d=$('#nueva');d.innerHTML=h;d.classList.toggle('si',!!h)};
const ofrece=()=>{if(!vn||bajando)return;tarjeta(`<b>Hay una versión nueva: ${esc(vn.nombre)}</b>${vn.novedades?.length?`<ul>${vn.novedades.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<div class="dos"><button class="b" id="vsi">Actualizar</button><button class="b p" id="vno">Ahora no</button></div>`);$('#vno').onclick=()=>tarjeta('');$('#vsi').onclick=actualiza};
const actualiza=()=>{yaGuarda();bajando=true;tarjeta('<b id="vt">Preparando la actualización…</b><div class="vb"><i id="vb"></i></div><p class="peq" style="margin:6px 0 0">Tus datos se conservan.</p>');N.actualizar()};
window.__version=v=>{if(bajando)return;const p=pedida,m=vn?.nombre===v.nombre&&!p;vn=v;pedida=false;if(p&&abierta())cierra();if(!m)ofrece()};
window.__alDia=()=>{if(pedida)aviso('Ya tienes la última versión');pedida=false};
window.__sinRed=()=>{if(pedida)aviso('No se pudo buscar. Revisa tu conexión');pedida=false};
window.__avance=p=>{if(!$('#vb'))return;$('#vb').style.width=p+'%';$('#vt').textContent=p<100?`Descargando: ${p} %`:'Confirma la instalación en tu pantalla'};
window.__falla=t=>{bajando=false;tarjeta(`<b>${esc(t)}</b><div class="dos"><button class="b" id="vsi">Reintentar</button><button class="b p" id="vno">Ahora no</button></div><button class="liga" id="vna">Descargar en el navegador</button>`);$('#vno').onclick=()=>tarjeta('');$('#vsi').onclick=actualiza;$('#vna').onclick=()=>{yaGuarda();N.navegador()}};
function cambiaDatos(t,sub,nuevo,ok){duda(t,sub,[['Continuar',()=>{const d=E.dia;cambia(()=>Object.assign(E,nuevo(),{dia:d,resp:null}));cierra();pinta();aviso(ok,1)}],['Cancelar',null,'p']])}
function hojaAju(){
 hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Ajustes</h2><button class="t" data-x>Listo</button></div>
 <h3>Tu trabajo</h3><button class="t w1" id="ho">Horario y unidades</button><button class="t w1" id="fi">Cierre del año</button>
 ${N?`<h3>Respaldo</h3><p class="peq" style="margin:0 0 8px">${E.resp?`Último: ${fec(E.resp)}.`:'Todavía no hay un respaldo.'} Tus datos viven solo en este celular; si se pierde o desinstalas la app, el respaldo es la única forma de recuperarlos.</p><button class="b w" id="re">Guardar respaldo</button><button class="b p w" id="rc" style="margin-top:8px">Recuperar un respaldo</button>`:''}
 <h3>Datos</h3><button class="t w1" id="ce">Empezar de cero</button><button class="t w1" id="ej">Ver datos de ejemplo</button>${N?`<h3>Pantalla de inicio</h3><button class="t w1" id="wi">${N.tieneWidget()==='si'?'Poner otro widget':'Poner el widget'}</button><p class="peq" style="margin:4px 0 0">Puedes agrandarlo o achicarlo: muestra más o menos según el espacio.</p><h3>Versión</h3><button class="t w1" id="bv">Buscar actualización</button><p class="peq" style="margin:4px 0 0">Tienes la ${VERSION}. La app usa internet solo para buscar y bajar versiones nuevas; no envía tus datos.</p><img src="img/logo_n.jpg" alt="Bitácora" style="width:210px;max-width:60%;display:block;margin:26px auto 10px">`:''}`);
 $('#ho').onclick=hojaHor;$('#fi').onclick=hojaFin;
 $('#ce').onclick=()=>cambiaDatos('¿Empezar de cero?','Se borran estudiantes, notas, grupos y clases. Quedan tu horario, unidades y días sin clases.',()=>({...vacio0(),hs:[],hor:E.hor,tema:E.ejemplo?vacio0().tema:E.tema,libre:E.libre,fin:E.fin}),'Todo listo para partir');
 $('#ej').onclick=()=>cambiaDatos('¿Ver datos de ejemplo?','Reemplazan lo que tienes ahora. Guarda un respaldo antes si ya cargaste tus cursos.',inicial,'Datos de ejemplo cargados');
 if(N){$('#re').onclick=respalda;$('#rc').onclick=()=>N.recuperar();$('#bv').onclick=()=>{pedida=true;N.buscar()};$('#wi').onclick=poneW;}}
function hojaHor(){
 hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Horario y unidades</h2><button class="t" data-x>Listo</button></div><p class="peq">Marca los días de cada curso y escribe la unidad que están viendo.</p>${lista().map(c=>`<div class="hc"><div class="fila" style="flex-wrap:nowrap"><b class="px" style="font-size:22px;width:52px">${c}</b><input class="cam" id="te${c}" data-te="${c}" style="margin:0" value="${esc(tema(c))}" placeholder="Unidad actual" aria-label="Unidad de ${c}" autocomplete="off"></div><div class="seg" style="grid-template-columns:repeat(5,1fr)">${DIAS.map((d,i)=>`<button class="t" data-hd="${c}|${i}" aria-pressed="${E.hor[i].includes(c)}">${d}</button>`).join('')}</div></div>`).join('')}`);
 $$('[data-te]').forEach(x=>x.oninput=()=>E.tema[x.dataset.te]=x.value);
 $$('[data-hd]').forEach(b=>b.onclick=()=>{const[c,i]=b.dataset.hd.split('|'),on=!E.hor[i].includes(c);cambia(()=>{guardaHor();E.hor[i]=on?lista().filter(x=>x===c||E.hor[i].includes(x)):E.hor[i].filter(x=>x!==c)},`Horario de ${c}`);b.setAttribute('aria-pressed',on);toca()})}
function bienvenida(){hoja(`<img src="img/logo.jpg" alt="" style="width:240px;max-width:70%;display:block;margin:0 auto 6px"><h2>Te damos la bienvenida a Bitácora</h2><p>Puedes partir con tus cursos vacíos, ya con tu horario y el calendario 2027, o recorrerla primero con datos de ejemplo.</p><button class="b w" id="b1">Partir con mis cursos</button><button class="b p w" id="b2" style="margin-top:8px">Recorrer con ejemplos</button><button class="liga" id="b3">Recuperar un respaldo</button>`);
 $('#b1').onclick=()=>{guarda();hojaHor()};$('#b2').onclick=()=>{const d=E.dia;Object.assign(E,inicial(),{dia:d});guarda();cierra();pinta()};$('#b3').onclick=()=>N.recuperar()}
// Lo que lee el widget: sin nombres ni notas de estudiantes
const nombra=(c,t)=>{const w=new Set(llano(t));return/\bnotas?\b.*\b[1-7][.,]\d\b/i.test(t)||E.al[c].some(a=>new Set(llano(a.n).filter(x=>x.length>2&&!['del','las','los','san'].includes(x)&&w.has(x))).size>1)},limpio=(c,t,si)=>{t=t.replace(/\s+/g,' ').trim();return nombra(c,t)?si:t.length>140?t.slice(0,139).trimEnd()+'…':t};
function digesto(){const h=iso(new Date),dias={};for(let k=0,f=h;k<130;k++,f=suma(f,1)){const L=libre(f),i=new Date(f+'T12:00').getDay()-1;if(L)dias[f]={l:L.q,h:L.h};else if(E.hor[i]?.length)dias[f]={c:E.hor[i].map(c=>{const y=deHoy(c,f),p=previo(c,f);return[c,CURSOS[c].ob,y?(y.txt?`${y.st==='No se hizo'?'Siguen en':'Vieron'}: ${y.txt}`:'Clase registrada'):p.sig?'Toca: '+p.sig:p.txt?'Quedaste en: '+p.txt:p.f?'Sin detalle de la clase anterior':'Primera clase por registrar',y?1:0,tema(c)||'',!y&&p.sig&&p.txt?'Quedaste en: '+p.txt:''].map((x,i)=>i===2||i>3?limpio(c,x,i===2?'Abre la app para ver el detalle':''):x)})}}
 const pj=PROY.reduce((m,p,i)=>E.pn[i]<5&&(m<0||E.pn[i]>E.pn[m])?i:m,-1);return{gen:h,dias,ev:E.ev.filter(e=>e.f>=h).sort((a,b)=>a.f<b.f?-1:1).slice(0,30).map(e=>[e.f,`${limpio(e.c,e.q,e.t==='P'?'Prueba':'Actividad')} ${e.c}`,e.c,e.t]),pend:sinRegistro().length,pj:pj<0?'':`${PROY[pj].id}: ${PROY[pj].paso}`}}

let filtro={k:'',on:false,q:'',s:false};
const P={
hoy(){
 E.sem??=0;const W=semana(E.sem),f=W[E.dia],hoy_=iso(new Date),L=libre(f),todo=W.every(libre),l=L?[]:E.hor[E.dia];if(l.length){if(!l.includes(E.act))E.act=l.find(c=>!deHoy(c,f))||l[l.length-1];E.curso=E.act}
 const pend=sinRegistro(),cierre=!L&&f>E.fin.asis;
 const px=E.ev.filter(e=>e.f>=hoy_).sort((a,b)=>a.f<b.f?-1:1)[0],pj=PROY.reduce((m,p,i)=>E.pn[i]<5&&(m<0||E.pn[i]>E.pn[m])?i:m,-1),corto_={day:'numeric',month:'long'};
 const paradas=L?`<div class="parada" data-c="-"><img class="ob" src="img/${todo?'o_barco':'o_farol'}.png" alt=""><div><span class="px" style="font-size:26px;line-height:1.1">${esc(L.q)}</span><div class="peq" style="font-size:14px;margin:4px 0 10px">${L.d===L.h?'Sin clases este día.':`Hasta el ${fec(L.h,corto_)}.`}<br>Lo pendiente te espera en la clase siguiente.</div><div class="fila">${todo?'<button class="b" id="vuelta">Ver el regreso</button>':'<button class="t" id="edl">Cambiar</button>'}</div></div></div>${todo&&pj>=0?`<button data-ir="taller" class="parada"><img class="ob" src="img/o_cofre.png" alt=""><span><b style="font-size:20px">${PROY[pj].id}</b><br><span class="peq" style="font-size:14px">Próximo paso: ${PROY[pj].paso}</span></span></button>`:''}`:
 !l.length?`<div class="parada"><img class="ob" src="img/o_farol.png" alt=""><div><b style="font-size:20px">Sin cursos este día</b><p class="peq" style="font-size:14px;margin:4px 0 10px">Así está en tu horario.</p><button class="t" id="hor">Editar horario</button></div></div>`:
 l.map(c=>{const y=deHoy(c,f),p=previo(c,f),on=c===E.act,q=CURSOS[c],tx=y?`${y.txt?`${y.st==='No se hizo'?'Siguen en':'Vieron'}: ${esc(y.txt)}`:'Sin detalle'}${y.sig?`<br>Próxima: ${esc(y.sig)}`:''}${y.oa.length?`<br>OA ${y.oa.join(', ')}`:''}`:`${lleva_(p)}${p.sig?`<br>${f===hoy_?'Hoy toca':'Toca'}: ${esc(p.sig)}`:''}`;
  return`<div class="parada ${on?'':'no'}" data-c="${c}"><img class="ob" src="img/o_${q.ob}.png" alt=""><div><button data-act="${c}" style="text-align:left;width:100%;min-height:44px"><span class="px n">${c}</span>${y?`<span class="est">${y.st}</span>`:''}<br><b>${esc(tema(c))}</b></button><div class="peq" style="font-size:14px;margin:2px 0 8px">${on||y?tx:lleva_(p)}</div>${on?`<div class="fila"><button class="${y?'t':'b'}" data-cerrar="${c}">${y?'Corregir':'Cerrar '+c}</button><button class="t" data-ir="notas">Notas</button></div>`:''}</div></div>`}).join('');
 main.innerHTML=`<div class="hoy-c"><div class="izq"><div class="dias"><button class="t" data-w="-1" aria-label="Semana anterior">‹</button>${DIAS.map((d,i)=>`<button class="t ${W[i]===hoy_?'es-hoy':''} ${libre(W[i])?'lib':''}" data-d="${i}" aria-pressed="${i===E.dia}">${d}<small>${+W[i].slice(8)}</small></button>`).join('')}<button class="t" data-w="1" aria-label="Semana siguiente">›</button></div>${E.sem?`<div class="fila" style="justify-content:space-between;padding:0 14px 6px"><span class="peq">Semana del ${fec(W[0],corto_)}</span><button class="liga" id="ahoy">Volver a hoy</button></div>`:''}${caja('valle')}</div>${cierre?`<p class="nota-l">Asistencia cerrada. Completa el leccionario hasta el ${fec(E.fin.cla,corto_)}.</p>`:''}<div id="paradas"><canvas id="rio"></canvas>${paradas}${px?`<button data-ir="calendario" class="parada" style="min-height:92px"><img src="img/${px.t==='P'?'o_estrella':'o_farol'}.png" alt="" class="ob" style="height:50px"><span><b>${esc(px.q)} ${px.c}</b><br><span class="peq">${fec(px.f)}</span></span></button>`:''}<div style="position:relative;margin:0 16px 10px 128px">${pend.length?`<button class="liga peq rojo" id="lec">${pend.length===1?'1 clase sin registrar':`${pend.length} clases sin registrar`}</button><br>`:''}${L?'':'<button class="liga peq" id="sin">Marcar día sin clases</button>'}${N&&!E.ejemplo&&diasResp()>7?`<br><button class="liga peq rojo" id="res_">${E.resp?`Último respaldo hace ${diasResp()} días`:'Guarda tu primer respaldo'}</button>`:''}${E.ejemplo?'<p class="peq" style="margin:4px 0">Estás viendo datos de ejemplo</p>':''}</div></div></div>`;
 $$('[data-d]').forEach(b=>b.onclick=()=>{E.dia=+b.dataset.d;E.act=null;toca();pinta()});
 $$('[data-w]').forEach(b=>b.onclick=()=>{E.sem+=+b.dataset.w;E.act=null;toca();pinta()});$('#ahoy')?.addEventListener('click',()=>{E.sem=0;E.act=null;const i=semana().indexOf(iso(new Date));E.dia=Math.max(0,i);pinta()});
 $$('[data-act]').forEach(b=>b.onclick=()=>{E.act=b.dataset.act;toca();pinta()});
 $('[data-cerrar]')?.addEventListener('click',e=>hojaCierre(e.currentTarget.dataset.cerrar,f));
 $('#hor')?.addEventListener('click',hojaHor);$('#res_')?.addEventListener('click',respalda);$('#lec')?.addEventListener('click',()=>hojaLecc());$('#sin')?.addEventListener('click',()=>hojaLibre(null,f));$('#edl')?.addEventListener('click',()=>hojaLibre(E.libre.indexOf(L)));
 $('#vuelta')?.addEventListener('click',()=>{for(let k=E.sem+1;k<E.sem+30;k++){const s=semana(k),i=s.findIndex(x=>!libre(x));if(i>=0){E.sem=k;E.dia=i;E.act=null;toca();main.scrollTop=0;return pinta()}}});
 limpiar=rio(Math.max(0,l.indexOf(E.act)))},
cursos(){
 const c=E.curso,q=CURSOS[c],[a,n,p]=pct(c),U=E.log[c].filter(l=>l.f).sort((a,b)=>a.f<b.f?1:-1),pe=sinRegistro().filter(r=>r[0]===c).length;
 main.innerHTML=caja('biblioteca','',Object.entries(LIB).map(([k,[x,y]])=>`<button class="libro" data-l="${k}" aria-label="${k}" aria-pressed="${k===c}" style="left:${(x-180)/14.49}%;top:${(y-380)/19.2}%;width:24.8%;height:23%"></button>`).join(''))+
 `<div class="pad"><div class="fila" style="flex-wrap:nowrap"><img class="ob" src="img/o_${q.ob}.png" alt="" style="height:58px"><div><span class="px" style="font-size:30px;line-height:1">${c}</span><br><b>${esc(tema(c))}</b><br><span class="peq">${lleva_(previo(c,'9999'))}</span></div></div><div class="barra" style="margin:12px 0 4px"><i style="width:${p}%"></i></div><div class="peq">${a} de ${n} OA trabajados</div><div class="seg" style="grid-template-columns:1fr 1fr"><button class="t" id="lis">Estudiantes</button><button class="t" data-ir="notas">Notas</button><button class="t" data-ir="grupos">Grupos</button><button class="t" data-ir="cobertura">Cobertura</button></div>${pe?`<button class="liga rojo" id="lec">${pe===1?'1 clase sin registrar':`${pe} clases sin registrar`}</button><br>`:''}<b>Últimas clases</b>${U.slice(0,8).map(l=>`<div class="ln" style="padding:8px 0"><b>${fec(l.f,{weekday:'short',day:'numeric',month:'short'})}</b> · ${l.st}<br><span class="peq">${esc(l.txt)}${l.oa.length?` · OA ${l.oa.join(', ')}`:''}</span></div>`).join('')||'<p class="peq">Aparecerán aquí al cerrar cada clase desde Hoy.</p>'}</div>`;
 $('#lis').onclick=()=>hojaLista(c);$('#lec')?.addEventListener('click',()=>hojaLecc(c));
 $$('[data-l]').forEach(b=>b.onclick=()=>{E.curso=b.dataset.l;toca();const[x,y]=LIB[E.curso];pinta();setTimeout(()=>mo.explota(x,y-120,['#fff3cf','#e9d3a0','#ffd36b'],18,300),30)})},
cobertura(){
 const c=E.curso,L=OAS[c[0]];if(E.oa>L.length)E.oa=1;const[a,n,p]=pct(c);
 main.innerHTML=`<div class="pad" style="padding-bottom:8px">${chips(c)}</div><canvas id="mont" role="img" aria-label="Montaña de ${n} bloques, uno por OA. ${a} trabajados."></canvas><div class="pad" id="det"></div>`;
 $$('[data-curso]').forEach(b=>b.onclick=()=>{E.curso=b.dataset.curso;toca();pinta()});
 const det=()=>{const i=E.oa-1,v=E.cob[c][i],x=L[i],[a,n,p]=pct(c);$('#det').innerHTML=`<div class="fila" style="justify-content:space-between"><b class="px" style="font-size:24px">OA ${E.oa}</b><span style="background:${EJES[x.e][1]};color:#fff;padding:2px 10px;font-size:14px">${EJES[x.e][0]}</span></div>${x.t}${(()=>{const[l,e]=usosOA(c,i+1);return l.length||e.length?`<div class="peq" style="margin-top:4px">${l.length?`Clases: ${l.map(z=>fec(z.f,{day:'numeric',month:'short'})).join(', ')}`:''}${l.length&&e.length?'<br>':''}${e.length?`Evaluado en: ${e.map(z=>esc(z.nom)).join(', ')}`:''}</div>`:''})()}<div class="seg">${['Pendiente','Trabajado','Evaluado'].map((s,k)=>`<button class="t" data-v="${k}" aria-pressed="${k===v}" style="font-size:14px;padding:4px">${s}</button>`).join('')}</div>${Object.entries(EJES).map(([e,[t,col]])=>{const I=L.map((o,i)=>o.e===e?i:-1).filter(i=>i>=0),h=I.filter(i=>E.cob[c][i]).length;return`<div class="fila" style="justify-content:space-between;font-size:14px;margin-top:8px"><span>${t}</span><b>${h} de ${I.length}</b></div><div class="barra" style="--c:${col}"><i style="width:${h/I.length*100}%"></i></div>`}).join('')}<button class="b w" data-ir="informes" style="margin-top:16px">Crear informe: ${a} de ${n} OA (${p} %)</button>`;
  $$('[data-v]').forEach(b=>b.onclick=()=>{toca();cambia(()=>E.man[c][i]=E.cob[c][i]=+b.dataset.v,`OA ${i+1} de ${c}`);det();m.cae(i)})};
 const m=montana(c,det);det();limpiar=m.fin},
notas(){
 const c=E.curso,A=E.al[c],f=E.tab==='F',lis=f?E.fo[c]:E.su[c],ix=f?'fi':'si',ev=lis[E[ix][c]];
 const cl=c+E.tab+E[ix][c];if(filtro.k!==cl)filtro={k:cl,on:false,q:'',s:false};
 const quien=(a,i)=>`<b class="px">${i+1}</b><div class="nm"><button class="lk priv" data-pf="${a.id}" aria-label="Ficha de ${esc(a.n)||i+1}">${esc(a.n)||'<i>Sin nombre</i>'}</button>${a.pie?'<small>50 %</small>':''}</div>`,aus=(a,i)=>`<button class="t au" data-au="${a.id}" aria-pressed="${!!ev.a[a.id]}" aria-label="${i+1} ${esc(a.n)}: ausente">Aus.</button>`;
 main.innerHTML=`<div class="franja">${caja('castillo')}</div><div class="pad" style="padding-top:10px">${chips(c)}<div class="seg" style="margin:8px 0"><button class="t" data-t="F" aria-pressed="${f}">Formativas</button><button class="t" data-t="S" aria-pressed="${!f}">Sumativas</button><button class="t" data-ir="grupos">Grupos</button></div>
 <div class="chips">${lis.map((e,i)=>`<button class="t" data-ev="${i}" aria-pressed="${i===E[ix][c]}">${esc(e.nom||'Sin nombre')}</button>`).join('')}<button class="t" data-ev="+">+ Nueva</button></div>
 <div class="fija"><b class="px">${c}</b><span class="cual">${esc(ev.nom||'Sin nombre')}</span>${f?'':`<label><span>Total</span><input id="etot" inputmode="decimal" aria-label="Puntaje total" value="${ev.tot==null?'':co(ev.tot)}" autocomplete="off"></label>`}<button class="t" id="opc" aria-label="Opciones de la evaluación">Más</button>${ojo()}<button class="t des" aria-label="Deshacer el último cambio" ${pila.length?'':'disabled'}>↶</button></div>
 <div id="res"></div><div id="busca" class="ficha" ${filtro.on?'':'hidden'}><label style="flex:1"><input id="bq" type="search" value="${esc(filtro.q)}" placeholder="Buscar nombre o número" aria-label="Buscar estudiante" autocomplete="off"></label><button class="t" id="bs" aria-pressed="${filtro.s}">Sin nota</button></div>${A.length?'':`<div class="vacio"><b>${c} todavía no tiene estudiantes</b><p class="peq" style="margin:4px 0 10px">Copia los nombres desde tu lista, uno por línea, o agrégalos de a uno.</p><button class="b w" id="v1">Pegar lista</button><button class="b p w" id="v2" style="margin-top:8px">Agregar estudiante</button></div>`}<div id="al">${A.map((a,i)=>f?`<div class="al">${quien(a,i)}${NIV.map(y=>`<button class="t" data-i="${a.id}" data-n="${y}" aria-label="${i+1} ${esc(a.n)}: ${y}" aria-pressed="${ev.v[a.id]===y}">${y}</button>`).join('')}${aus(a,i)}</div>`:
  `<div class="al su">${quien(a,i)}<input id="p${a.id}" data-i="${a.id}" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${ev.p[a.id]==null?'':co(ev.p[a.id])}" aria-label="Puntaje de ${esc(a.n)||i+1}"><span class="fin">${aus(a,i)}<b class="px nota"></b></span></div>`).join('')}</div>
 <p id="nada" class="peq" hidden>Nadie coincide con la búsqueda.</p><div class="seg" style="grid-template-columns:1fr 1fr"><button class="t" id="peg1">Pegar ${f?'resultados':'puntajes'}</button><button class="t" id="tra1">Traspasar</button></div><button class="t" id="edi" style="width:100%">Estudiantes de ${c}</button></div>`;
 // El filtro «Sin nota» se fija al activarlo: nadie desaparece mientras escribes
 let sinN=null;const filtra=()=>{const q=llano(filtro.q);if(filtro.s)sinN??=new Set(A.filter(a=>f?!ev.v[a.id]:nota(ev.p[a.id],ev.tot,a.pie)==null).map(a=>a.id));else sinN=null;let n=0;$$('#al .al').forEach((r,i)=>{const a=A[i],t=llano(a.n),v=(!q.length||q.every(z=>t.some(x=>x.startsWith(z))||String(i+1)===z))&&(!sinN||sinN.has(a.id));r.hidden=!v;n+=v});$('#nada').hidden=n>0||!A.length};
 const lupa=`<button class="t lupa" id="lu" aria-label="Buscar estudiante" aria-expanded="${filtro.on}"><svg viewBox="0 0 16 16" width="22" height="22" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 1h5v2H4zM2 3h2v2H2zM9 3h2v2H9zM1 5h2v4H1zM10 5h2v4h-2zM2 9h2v2H2zM9 9h2v2H9zM4 10h5v2H4zM10 11h2v2h-2zM12 13h2v2h-2z"/></svg></button>`;
 const ponLupa=()=>{$('#lu').onclick=()=>{filtro.on=!filtro.on;if(!filtro.on){filtro.q='';filtro.s=false;$('#bq').value='';$('#bs').setAttribute('aria-pressed',false)}$('#busca').hidden=!filtro.on;toca();filtra();if(filtro.on)$('#bq').focus()}};
 $('#bq').oninput=e=>{filtro.q=e.target.value;filtra()};$('#bs').onclick=()=>{filtro.s=!filtro.s;sinN=null;$('#bs').setAttribute('aria-pressed',filtro.s);toca();filtra()};
 $('#peg1').onclick=()=>hojaPega(c,f);$('#tra1').onclick=()=>hojaTras(c,f);
 $$('[data-curso]').forEach(b=>b.onclick=()=>{E.curso=b.dataset.curso;toca();pinta()});$$('[data-t]').forEach(b=>b.onclick=()=>{E.tab=b.dataset.t;toca();pinta()});
 $$('[data-ev]').forEach(b=>b.onclick=()=>{toca();if(b.dataset.ev!=='+'){E[ix][c]=+b.dataset.ev;return pinta()}
  cambia(()=>{lis.push(f?{nom:`Actividad ${lis.length+1}`,v:{},a:{},oa:[],f:iso(new Date)}:{nom:`Prueba ${lis.length+1}`,tot:30,p:{},a:{},oa:[],f:iso(new Date)});E[ix][c]=lis.length-1},'Nueva evaluación');hojaEv(c,f,true)});
 vacio_(c);$('#opc').onclick=()=>hojaEv(c,f);$('#edi').onclick=()=>hojaLista(c);$('.des').onclick=()=>deshace();
 const marca=i=>{const q=$$('#al .al')[i],id=A[i].id;q?.querySelectorAll('.t').forEach(b=>{const s=b.dataset.au?!!ev.a[id]:b.dataset.n===ev.v[id];if(s&&b.getAttribute('aria-pressed')!=='true'){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}b.setAttribute('aria-pressed',s)})};
 const falta=()=>A.filter(a=>ev.a[a.id]).length,txAus=()=>falta()?` · ${falta()} ${falta()===1?'ausente':'ausentes'}`:'';
 if(f){
  $('#res').innerHTML=`<div class="fila" style="justify-content:space-between;margin:8px 0;flex-wrap:nowrap"><span class="peq" id="cu"></span><span class="fila" style="flex-wrap:nowrap"><button class="t" id="tb">Todos B</button>${lupa}</span></div><div class="dist">${NIV.map(x=>`<i style="background:${CN[x]};color:#fff"></i>`).join('')}</div>`;
  const res=()=>{const t=NIV.map(x=>A.filter(a=>ev.v[a.id]===x).length);$('#cu').textContent=`${t.reduce((a,b)=>a+b)} de ${A.length} evaluados${txAus()}`;$$('.dist i').forEach((e,k)=>{e.style.flex=t[k];e.textContent=t[k]?`${NIV[k]} ${t[k]}`:''})};
  $('#tb').onclick=()=>{cambia(()=>A.forEach(a=>{if(!ev.v[a.id]&&!ev.a[a.id])ev.v[a.id]='B'}));toca();A.forEach((a,i)=>setTimeout(()=>marca(i),i*18));res();aviso('Los que faltaban quedaron en B',1)};
  $('#al').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pf)return hojaPerfil(c,+b.dataset.pf);const i=+(b.dataset.i||b.dataset.au),k=A.findIndex(a=>a.id===i),q=A[k].n||`estudiante ${k+1}`;
   cambia(()=>{if(b.dataset.au){if(ev.a[i])delete ev.a[i];else{ev.a[i]=1;delete ev.v[i]}}else{delete ev.a[i];if(ev.v[i]===b.dataset.n)delete ev.v[i];else ev.v[i]=b.dataset.n}},b.dataset.au?`Ausencia de ${q}`:`${b.dataset.n} de ${q}`);toca();marca(k);res()};res();ponLupa();filtra()}
 else{
  const I=$$('#al input'),una=x=>{const a=A.find(a=>a.id===+x.dataset.i),p=ev.p[a.id],mal=p!=null&&ev.tot>0&&p>ev.tot,v=nota(p,ev.tot,a.pie),fin=x.nextElementSibling,b=fin.querySelector('.nota');fin.classList.toggle('con',p!=null);b.textContent=mal?`Máx. ${co(ev.tot)}`:cn(v);b.className='px nota'+(mal?' rojo mal':v!=null&&v<4?' rojo':'');fin.querySelector('.au').setAttribute('aria-pressed',!!ev.a[a.id]);x.placeholder=ev.a[a.id]?'Pend.':'Pts.'};
  const res=()=>{const v=A.map(a=>nota(ev.p[a.id],ev.tot,a.pie)).filter(x=>x!=null),m=A.filter(a=>ev.tot>0&&ev.p[a.id]>ev.tot).length;$('#res').innerHTML=`<div class="fila" style="justify-content:space-between;margin:8px 0 10px;flex-wrap:nowrap"><span class="peq">${v.length} de ${A.length} con nota${txAus()}<br>${m?`<b class="rojo">${m} sobre el máximo</b>`:ev.tot>0?`4,0 con ${co(ev.tot*.6)} puntos (PIE: ${co(ev.tot*.5)})`:'Escribe el puntaje total'}</span><span class="fila" style="flex-wrap:nowrap;white-space:nowrap"><span>Prom. <b class="px priv" style="font-size:26px">${cn(media(v))}</b></span>${lupa}</span></div>`;ponLupa()};
  const limpia=x=>x.value=x.value.replace(/[^\d.,]/g,'');
  $('#al').oninput=e=>{const x=e.target,i=x.dataset.i;limpia(x);const v=aNum(x.value);if(v==null)delete ev.p[i];else{ev.p[i]=v;delete ev.a[i]}una(x);res()};
  $('#al').onclick=e=>{const pf=e.target.closest('[data-pf]');if(pf)return hojaPerfil(c,+pf.dataset.pf);const b=e.target.closest('[data-au]');if(!b)return;const i=+b.dataset.au,q=A.find(a=>a.id===i);cambia(()=>{if(ev.a[i])delete ev.a[i];else ev.a[i]=1},`Ausencia de ${q.n||'estudiante'}`);toca();una($('#p'+i));res()};
  $('#al').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const n=I.slice(I.indexOf(e.target)+1).find(x=>!x.closest('.al').hidden);if(n){n.focus();n.select()}else e.target.blur()}};
  $('#etot').oninput=e=>{limpia(e.target);ev.tot=aNum(e.target.value);I.forEach(una);res()};I.forEach(una);res();filtra()}},
grupos(){
 const c=E.curso,G=gru(c);if(E.grupo>=G.length)E.grupo=G.length-1;
 const pg=E.grupo>>2,np=Math.ceil(G.length/4),k4=E.grupo%4,g=G[E.grupo],A=E.al[c],F=fo(c),S=su(c),sin=A.filter(a=>!G.some(x=>x.m.includes(a.id)));
 const ar=E.gm!=='E',alt=Math.round((main.clientWidth||400)*GP[k4][1]/1449-92);
 main.innerHTML=(ar?`<div class="franja fg" style="--y:${-Math.max(0,alt)}px">`:'')+caja('patio','',GP.map((q,i)=>{const k=pg*4+i;return G[k]?`<button class="zona" data-g="${k}" aria-label="${esc(G[k].nom)}" style="left:${(q[0]-230)/14.49}%;top:${(q[1]-210)/16.44}%;width:36%;height:23%"></button>`:k===G.length?`<button class="t mas" id="mas" style="left:${q[0]/14.49}%;top:${q[1]/16.44}%">+ Grupo</button>`:''}).join('')+
  `${ar?'':`<div class="cuatro">${NIV.map(n=>`<button class="t" data-n="${n}" aria-pressed="${g.n===n}">${n}</button>`).join('')}</div>`}${np>1&&!ar?`<div class="pags"><button class="t" data-pg="-1" aria-label="Mesas anteriores" ${pg?'':'disabled'}>‹</button><button class="t" data-pg="1" aria-label="Más mesas" ${pg<np-1?'':'disabled'}>›</button></div>`:''}`)+
 `${ar?'</div>':''}<div class="pad" style="padding-top:10px">${chips(c)}<div class="seg" style="grid-template-columns:1fr 1fr;margin:8px 0"><button class="t" data-gm="A" aria-pressed="${ar}">Armar grupos</button><button class="t" data-gm="E" aria-pressed="${!ar}">Evaluar</button></div><div class="chips">${E.tg[c].map((t,i)=>`<button class="t" data-tt="${i}" aria-pressed="${i===E.ti[c]}">${esc(t.nom)}</button>`).join('')}<button class="t" data-tt="+">+ Nuevo</button></div>
 <div class="fila" style="margin:10px 0;justify-content:space-between"><span class="fila">${ar?'Grupos':esc(g.nom)} ${ojo()}</span><span class="paso"><button class="t des" aria-label="Deshacer el último cambio" ${pila.length?'':'disabled'}>↶</button>${ar?`<button class="t" data-k="-1" aria-label="Un grupo menos">−</button><b class="px">${G.length}</b><button class="t" data-k="1" aria-label="Un grupo más">+</button>`:''}</span></div>
 <div class="chips">${G.map((x,k)=>`<button class="t gt" data-g="${k}" aria-pressed="${k===E.grupo}" style="--g:${CG[k%4]}">${k+1}<small>${x.m.length}</small></button>`).join('')}</div>
 ${ar?`<p style="margin:10px 0 6px"><b>${esc(g.nom)}</b> <span class="peq">Toca los números de lista para sumarlos o quitarlos.</span></p>
 ${A.length?'':`<div class="vacio"><b>${c} todavía no tiene estudiantes</b><p class="peq" style="margin:4px 0 10px">Copia los nombres desde tu lista, uno por línea, o agrégalos de a uno.</p><button class="b w" id="v1">Pegar lista</button><button class="b p w" id="v2" style="margin-top:8px">Agregar estudiante</button></div>`}<div class="nums">${A.map((a,i)=>{const k=G.findIndex(x=>x.m.includes(a.id));return`<button data-a="${a.id}" class="${k===E.grupo?'mio':k>=0?'otro':''}" style="--g:${CG[(k<0?0:k)%4]}" aria-pressed="${k===E.grupo}" aria-label="${i+1} ${esc(a.n)}${k>=0?', '+esc(G[k].nom):', sin grupo'}">${i+1}${k>=0&&k!==E.grupo?`<small>G${k+1}</small>`:''}</button>`}).join('')}</div>
 <p class="peq" style="margin:6px 0 12px">${sin.length?`Sin grupo: ${sin.length}`:A.length?'Todos tienen grupo':''}</p>
 <span class="peq">Repartir a todo el curso</span><div class="seg" style="margin-top:4px"><button class="t" id="az">Al azar</button><button class="t" id="ord">En orden</button><button class="t" id="sal">Salteado</button></div>
 <div class="ficha"><label>Nombre del grupo<input id="gnom" value="${esc(g.nom)}" maxlength="24" aria-label="Nombre del grupo" autocomplete="off"></label></div>`:`<div class="ficha"><label class="tot" style="flex:1">Puntaje del grupo, de ${S.tot>0?co(S.tot):'–'}<input id="gp" inputmode="decimal" autocomplete="off" placeholder="Pts."></label></div>
 <p class="peq" style="margin:0 0 10px">MB, B, S o I se guarda en «${esc(F.nom)}» y el puntaje, en «${esc(S.nom)}».</p>`}
 ${g.m.length?`<b>Integrantes</b><div class="miem" style="margin-top:6px">${A.filter(a=>g.m.includes(a.id)).map(a=>`<button data-pf="${a.id}" class="in" style="background:${CG[k4]}">${nro(c,a.id)}${a.n?` <span class="priv">${esc(corto(a.n))}</span>`:''}</button>`).join('')}</div>`:''}
 <div class="seg" style="grid-template-columns:1fr 1fr"><button class="t" id="edi">Estudiantes</button><button class="t" id="tmas">Opciones del trabajo</button></div></div>`;
 const pon=(id,k)=>{G.forEach(x=>x.m=x.m.filter(i=>i!==id));if(k>=0)G[k].m.push(id)},luce=()=>mo.explota(GP[E.grupo%4][0],GP[E.grupo%4][1]-60,[CG[E.grupo%4],'#fff3cf'],16,320),vacia=()=>{if(!g.m.length)aviso('Este grupo no tiene integrantes');return!g.m.length};
 $$('[data-curso]').forEach(b=>b.onclick=()=>{E.curso=b.dataset.curso;E.grupo=0;toca();pinta()});
 $$('[data-g]').forEach(b=>b.onclick=()=>{E.grupo=+b.dataset.g;toca();pinta()});$$('[data-pg]').forEach(b=>b.onclick=()=>{E.grupo=(pg+ +b.dataset.pg)*4;toca();pinta()});
 const lleva=n=>{n=Math.max(1,Math.min(12,n));if(n===G.length)return;cambia(()=>{while(G.length<n){let q=G.length+1;while(G.some(x=>x.nom===`Grupo ${q}`))q++;G.push({nom:`Grupo ${q}`,n:'',m:[]})}G.length=n;E.grupo=n-1});toca();pinta();luce();aviso(n===1?'Quedó 1 grupo':`Quedaron ${n} grupos`,1)};
 $$('[data-k]').forEach(b=>b.onclick=()=>lleva(G.length+ +b.dataset.k));$('#mas')?.addEventListener('click',()=>lleva(G.length+1));
 $$('[data-gm]').forEach(b=>b.onclick=()=>{E.gm=b.dataset.gm;main.scrollTop=0;toca();pinta()});
 if(ar)$('#gnom').oninput=e=>{g.nom=e.target.value||`Grupo ${E.grupo+1}`};
 // Quien ya tiene otra nota (ajuste individual) no se pisa sin preguntar; los ausentes siguen pendientes
 const reparte=(datos,aus,v,rot,fin)=>{const ig=x=>x!=null&&x!==v&&(typeof x==='number'?co(x):x)!==g.n,pres=g.m.filter(i=>!aus[i]),dif=pres.filter(i=>ig(datos[i]));
  const pone=l=>{if(!l.length)return aviso('Todos los integrantes están ausentes');cambia(()=>{g.n=rot;l.forEach(i=>datos[i]=v)});toca();pinta();luce();aviso(`${g.nom}: ${fin}, ${l.length} de ${g.m.length} integrantes`,1)};
  if(!dif.length)return pone(pres);duda(dif.length===1?'Un integrante ya tiene otra nota':`${dif.length} integrantes ya tienen otra nota`,dif.map(i=>A.find(a=>a.id===i)).map(a=>a.n||`N.º ${nro(c,a.id)}`).join(', '),[...(dif.length<pres.length?[['Respetar esas notas',()=>pone(pres.filter(i=>!dif.includes(i)))]]:[]),['Cambiar a todo el grupo',()=>pone(pres),dif.length<pres.length?'p':''],['Cancelar',null,'p']])};
 $$('.cuatro .t').forEach(b=>b.onclick=()=>{if(vacia())return;const n=b.dataset.n;reparte(F.v,F.a,n,n,n)});
 if(!ar){$('#gp').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('#gp').onchange=e=>{const v=aNum(e.target.value);if(v==null||vacia())return;if(!(S.tot>0))return aviso('Falta el puntaje total de la prueba');if(v>S.tot)return aviso(`El puntaje máximo es ${co(S.tot)}`);
  const con=g.m.some(i=>A.find(a=>a.id===i)?.pie);reparte(S.p,S.a,v,co(v),`nota ${cn(nota(v,S.tot,false))}${con?` (PIE: ${cn(nota(v,S.tot,true))})`:''}`)}}
 $$('.nums [data-a]').forEach(b=>b.onclick=()=>{const id=+b.dataset.a,n=nro(c,id),k=G.findIndex(x=>x.m.includes(id));toca();cambia(()=>pon(id,k===E.grupo?-1:E.grupo),k===E.grupo?`${n} fuera de ${g.nom}`:`${n} a ${g.nom}`);pinta();if(k>=0&&k!==E.grupo)aviso(`El ${n} pasó de ${G[k].nom} a ${g.nom}`,1);if(k!==E.grupo)luce()});
 $$('.miem [data-pf]').forEach(b=>b.onclick=()=>{toca();hojaPerfil(c,+b.dataset.pf)});
 $$('[data-tt]').forEach(b=>b.onclick=()=>{toca();if(b.dataset.tt==='+')return hojaTrab(c,true);E.ti[c]=+b.dataset.tt;E.grupo=0;pinta()});$('#tmas').onclick=()=>hojaTrab(c);
 // En orden: 1-7, 8-14… Salteado: 1, 5, 9…
 const fila_=(ord,t)=>{cambia(()=>{const l=A.map(a=>a.id),n=G.length;G.forEach((x,k)=>{x.n='';x.m=ord?l.slice(Math.round(k*l.length/n),Math.round((k+1)*l.length/n)):l.filter((_,i)=>i%n===k)});E.grupo=0});toca();pinta();luce();aviso(t,1)};
 if(ar){$('#ord').onclick=()=>fila_(true,'Grupos en orden de lista');$('#sal').onclick=()=>fila_(false,'Grupos salteados por número')}
 vacio_(c);$('#edi').onclick=()=>hojaLista(c);$('.des').onclick=()=>deshace();
 if(ar)$('#az').onclick=()=>{cambia(()=>{const l=A.map(a=>a.id);for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}G.forEach((x,k)=>{x.m=l.filter((_,i)=>i%G.length===k);x.n=''});E.grupo=0});toca();main.scrollTop=0;pinta();
  const s=main.querySelector('.escena'),w=s.clientWidth/1449;
  if(!mo.quieto)G.slice(0,4).forEach((x,k)=>x.m.forEach((id,i)=>{const d=document.createElement('div');d.className='vuela px';d.textContent=nro(c,id);d.style.background=CG[k];d.style.left=(725*w+azar(-60,60))+'px';d.style.top=(700*w+azar(-40,40))+'px';d.style.transitionDelay=i*35+'ms,'+(650+i*35)+'ms';s.append(d);const r=d.offsetLeft,q=d.offsetTop;d.style.transform=`translate(${GP[k][0]*w-r-13+azar(-26,26)}px,${GP[k][1]*w-q-30+azar(-16,16)}px) rotate(${azar(-1,1)*180}deg)`;d.style.opacity=0;setTimeout(()=>{d.remove();if(i<3)mo.explota(GP[k][0],GP[k][1]-40,[CG[k],'#fff3cf'],5,240)},950+i*35)}));aviso('Grupos nuevos',1)}},
mapa(){
 const S=[['cobertura','Montaña: Cobertura',60,230,560,500],['calendario','Observatorio: Calendario',1000,585,449,405],['notas','Castillo: Notas',150,820,600,470],['cursos','Biblioteca: Cursos',930,1085,519,470],['taller','Mina: Taller',0,1400,600,430],['informes','Imprenta: Informes',920,1575,480,490],['hoy','Plaza: Hoy',60,1850,740,470]];
 main.innerHTML=caja('mapa','',S.map(s=>`<button class="zona" data-m="${s[0]}" aria-label="${s[1]}" style="left:${s[2]/14.49}%;top:${s[3]/23.66}%;width:${s[4]/14.49}%;height:${s[5]/23.66}%"></button>`).join(''))+`<div class="pad" style="padding-block:12px"><div class="seg" style="margin:0"><button class="t" id="his">Cambios</button><button class="t" id="an" aria-pressed="${!mo.quieto}">Animación<small>${mo.quieto?'apagada':mo.nivel?(E.anim==='ahorro'?'ahorro':'ahorro automático'):'completa'}</small></button><button class="t" id="aju">Ajustes</button></div></div>`;
 $('#his').onclick=()=>{hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">Cambios recientes</h2><button class="t" data-x>Listo</button></div><p class="peq">Toca uno para volver a como estaba antes de ese cambio.</p>${pila.map((u,i)=>[u,pila.length-i]).reverse().map(([u,n])=>`<button class="t elige" data-hh="${n}"><span>${esc(u.l)}</span><span class="peq">${u.h}</span></button>`).join('')||'<p>Todavía no hay cambios.</p>'}`);$$('[data-hh]').forEach(b=>b.onclick=()=>deshace(+b.dataset.hh))};
 $('#an').onclick=()=>{E.anim={si:'ahorro',ahorro:'no',no:'si'}[E.anim]||'si';anima();guarda();pinta()};
 $('#aju').onclick=hojaAju;
 $$('[data-m]').forEach(b=>b.onclick=()=>{if(ocupado)return;if(!mo.quieto){const s=S.find(s=>s[0]===b.dataset.m),e=main.querySelector('.escena');main.style.overflow='hidden';e.style.transition='transform .55s cubic-bezier(.5,0,.8,.5)';e.style.transformOrigin=`${(s[2]+s[4]/2)/14.49}% ${(s[3]+s[5]/2)/23.66}%`;e.style.transform='scale(2.3)'}setTimeout(()=>{main.style.overflow='';ve(b.dataset.m)},mo.quieto?0:330)})},
calendario(){
 const[y,m]=E.mes,ini=(new Date(y,m,1).getDay()+6)%7,N=new Date(y,m+1,0).getDate(),k=d=>`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,H=iso(new Date),nom=new Date(y,m,1).toLocaleDateString('es-CL',{month:'long'});
 const evs=E.ev.map((e,i)=>({...e,i})).filter(e=>e.f.startsWith(k(1).slice(0,8))).sort((a,b)=>a.f<b.f?-1:1),ic=t=>t==='P'?'o_estrella':'o_farol',mala=e=>libre(e.f)?`${libre(e.f).q}: sin clases`:(E.hor[new Date(e.f+'T12:00').getDay()-1]||[]).includes(e.c)?'':`${e.c} no tiene clases ese día`,fila=(e,s)=>`<button class="ev" data-e1="${e.i}"><img src="img/${ic(e.t)}.png" alt=""><span><b>${esc(e.q)} ${e.c}</b><br><span class="peq">${s||'Toca para editar'}</span>${mala(e)?`<br><b class="rojo" style="font-size:13px">${esc(mala(e))}</b>`:''}</span></button>`,LB=E.libre.map((x,i)=>({...x,i})).filter(x=>x.d<=k(N)&&x.h>=k(1));
 main.innerHTML=caja('cielo','',`<div class="mes"><button aria-label="Mes anterior" data-mm="-1">‹</button><b class="px" style="font-size:22px">${nom} ${y}</b><button aria-label="Mes siguiente" data-mm="1">›</button></div><div class="cal">${[...'LMMJVSD'].map(d=>`<span>${d}</span>`).join('')}${Array.from({length:N},(_,i)=>{const d=i+1,f=(ini+i)%7>4,h=evs.filter(e=>e.f===k(d));return`<button data-f="${k(d)}" class="${f?'fin':''} ${H===k(d)?'hoy':''} ${libre(k(d))&&!f?'lib':''} ${!f&&k(d)>E.fin.asis&&k(d)<=E.fin.cla?'lecc':''}" style="${d===1?`grid-column:${ini+1}`:''}" aria-label="${d} de ${nom}${libre(k(d))?', '+esc(libre(k(d)).q):''}${h.map(e=>`, ${esc(e.q)} ${e.c}`).join('')}">${d}<span>${h.slice(0,2).map(e=>`<img src="img/${ic(e.t)}.png" alt="">`).join('')}${h.length>2?`<small>+${h.length-2}</small>`:''}</span></button>`}).join('')}</div>`)+
 `<div class="pad">${evs.map(e=>fila(e,fec(e.f))).join('')||'<p>Sin pruebas ni actividades este mes.</p>'}<p class="peq">Toca un día para agendar, o un evento para cambiarlo.</p>${k(1)<=E.fin.cla&&k(N)>=E.fin.asis?`<b>Cierre del año</b><button class="ev" id="cie"><span>Asistencia hasta el ${fec(E.fin.asis,{day:'numeric',month:'long'})}<br><span class="peq">Clases y leccionario hasta el ${fec(E.fin.cla,{day:'numeric',month:'long'})}. Toca para cambiar.</span></span></button>`:''}${LB.length?`<b>Días sin clases</b>${LB.map(x=>`<button class="ev" data-lb="${x.i}"><span><b>${esc(x.q)}</b><br><span class="peq">${x.d===x.h?fec(x.d):`${fec(x.d,{day:'numeric',month:'long'})} al ${fec(x.h,{day:'numeric',month:'long'})}`}</span></span></button>`).join('')}`:''}</div>`;$('#cie')?.addEventListener('click',hojaFin);$$('[data-lb]').forEach(b=>b.onclick=()=>{toca();hojaLibre(+b.dataset.lb)});
 $$('[data-mm]').forEach(b=>b.onclick=()=>{const d=new Date(y,m+ +b.dataset.mm,1);E.mes=[d.getFullYear(),d.getMonth()];toca();pinta()});
 const edita=i=>{const e=E.ev[i];let c=e.c,t=e.t;
  const dib=(q=e.q,f=e.f)=>{hoja(`<h2>Editar evento</h2><div class="seg" style="grid-template-columns:1fr 1fr"><button class="t" data-tp="P" aria-pressed="${t==='P'}">Prueba</button><button class="t" data-tp="A" aria-pressed="${t==='A'}">Actividad</button></div><div class="ficha"><label>Nombre<input id="evn" value="${esc(q)}" autocomplete="off"></label><label style="flex:0 0 150px">Fecha<input id="evf" type="date" value="${f}"></label></div>${chips(c,'cc')}<button class="b w" id="gua" style="margin-top:12px">Guardar</button><div class="aparte"><button class="liga rojo" id="qui">Borrar evento</button></div>`);
   const otra=()=>dib($('#evn').value,$('#evf').value);$$('[data-tp]').forEach(z=>z.onclick=()=>{t=z.dataset.tp;otra()});$$('[data-cc]').forEach(z=>z.onclick=()=>{c=z.dataset.cc;otra()});
   $('#gua').onclick=()=>{const q=$('#evn').value.trim()||(t==='P'?'Prueba':'Actividad'),f=$('#evf').value||e.f;cambia(()=>{E.ev[i]={f,t,c,q};E.mes=[+f.slice(0,4),+f.slice(5,7)-1]});cierra();aviso(`${q} ${c}: ${fec(f,{day:'numeric',month:'long'})}`,1)};
   $('#qui').onclick=()=>{cambia(()=>E.ev.splice(i,1));cierra();aviso(`${e.q} ${e.c} borrada del calendario`,1)}};dib()};
 $$('[data-e1]').forEach(b=>b.onclick=()=>{toca();edita(+b.dataset.e1)});
 $$('[data-f]').forEach(b=>b.onclick=()=>{const f=b.dataset.f,D=new Date(f+'T12:00'),cl=E.hor[D.getDay()-1]||[],ya=evs.filter(e=>e.f===f);let c=cl[0]||E.curso;
  const dib=(q='')=>{hoja(`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">${fec(f)}</h2><button class="t" data-x>Cerrar</button></div>${ya.map(e=>fila(e)).join('')}<p class="peq" style="margin:10px 0">${libre(f)?`${esc(libre(f).q)}: sin clases.`:cl.length?`Tienes clases con ${cl.join(', ')}.`:'No tienes clases este día.'}</p>${chips(c,'cc')}<div class="ficha"><label>Nombre (opcional)<input id="evn" value="${esc(q)}" placeholder="Unidad 3, salida al museo…" autocomplete="off"></label></div><div class="seg" style="grid-template-columns:1fr 1fr"><button class="b" data-q="P">Agendar prueba</button><button class="b p" data-q="A">Agendar actividad</button></div>${libre(f)?'':'<button class="liga" id="sin2">Marcar día sin clases</button>'}`);$('#sin2')?.addEventListener('click',()=>hojaLibre(null,f));
   $$('#hoja [data-e1]').forEach(z=>z.onclick=()=>edita(+z.dataset.e1));$$('[data-cc]').forEach(z=>z.onclick=()=>{c=z.dataset.cc;dib($('#evn').value)});
   $$('[data-q]').forEach(z=>z.onclick=()=>{const t=z.dataset.q,q=$('#evn').value.trim()||(t==='P'?'Prueba':'Actividad');cierra();toca();const fin=()=>{cambia(()=>E.ev.push({f,t,c,q}));if(ir==='calendario')pinta();aviso(`${q} de ${c} agendada`,1)};if(mo.quieto)return fin();
    main.scrollTop=0;const s=main.querySelector('.escena'),r=s.getBoundingClientRect(),w=$(`[data-f="${f}"]`).getBoundingClientRect(),i=new Image();i.src=`img/${ic(t)}.png`;i.style.cssText=`position:absolute;height:34px;left:${.62*r.width}px;top:${.71*r.height}px;transition:transform .8s cubic-bezier(.3,.1,.3,1)`;s.append(i);i.getBoundingClientRect();i.style.transform=`translate(${w.left-r.left+w.width/2-.62*r.width-14}px,${w.top-r.top+16-.71*r.height}px) rotate(720deg) scale(.6)`;setTimeout(fin,820)})};dib()})},
taller(){
 const p=PROY[E.proy];
 main.innerHTML=caja('mina','',PROY.map((q,i)=>`<button class="zona" data-p="${i}" aria-label="${q.id}" aria-pressed="${i===E.proy}" style="left:12%;width:78%;top:${[4,31,58][i]}%;height:26%"></button>`).join(''))+`<div class="pad"><div class="fila" style="justify-content:space-between"><b class="px" style="font-size:24px">${p.id}</b><span class="peq">${E.pn[E.proy]} de 5 bloques</span></div><p style="margin:4px 0 12px">Próximo paso: ${p.paso}</p><button class="b w" id="pi">${E.pn[E.proy]<5?'Picar un bloque':'Empezar otra veta'}</button></div>`;
 $$('[data-p]').forEach(b=>b.onclick=()=>{E.proy=+b.dataset.p;toca();pinta()});
 $('#pi').onclick=()=>{const j=E.proy;cambia(()=>E.pn[j]=E.pn[j]<5?E.pn[j]+1:0,`Bloque de ${PROY[j].id}`);toca();p.cae=(performance.now()-mo.t0)/1000;main.scrollTo({top:Math.max(0,[0,.24,.5][j]*main.querySelector('.escena').clientHeight-40)});const y=main.scrollTop;pinta();main.scrollTop=y;setTimeout(()=>mo.explota(1201,p.cy[Math.max(0,5-E.pn[j])]||400,p.c,24,380),330)}},
informes(){
 const c=E.curso;E.inf??='c';
 main.innerHTML=caja('imprenta')+`<div class="pad">${chips(c)}<div style="display:grid;gap:8px;margin:12px 0">${[['c','Cobertura curricular','n_cobertura'],['n','Notas del curso','n_notas'],['r','Resumen de clases','n_cursos']].map(([k,t,i])=>`<button class="t" data-k="${k}" aria-pressed="${E.inf===k}" style="display:flex;align-items:center;gap:12px;min-height:56px;padding:6px 14px"><img src="img/${i}.png" alt="" style="height:32px;width:42px;object-fit:contain">${t}</button>`).join('')}</div><button class="b w" id="im">Imprimir</button></div>`;
 $$('[data-curso]').forEach(b=>b.onclick=()=>{E.curso=b.dataset.curso;toca();pinta()});$$('[data-k]').forEach(b=>b.onclick=()=>{E.inf=b.dataset.k;toca();pinta()});
 $('#im').onclick=()=>{toca();const s=main.querySelector('.escena');main.scrollTop=0;if(!mo.quieto){s.animate([{transform:'none'},{transform:'translateY(7px)'},{transform:'translateY(-3px)'},{transform:'none'}],{duration:240,iterations:2});for(let i=0;i<3;i++)setTimeout(()=>mo.explota(830,520,['#fffaf0','#e6d5b2'],7,260),i*150)}setTimeout(()=>informe(c),mo.quieto?0:480)}}
};
function informe(c){
 const L=OAS[c[0]],V=E.cob[c],[a,n,p]=pct(c),cab=t=>`<div class="fila" style="justify-content:space-between"><h2 style="margin:0">${t}</h2><b class="px" style="font-size:28px">${c}</b></div><p class="peq" style="margin:2px 0 14px">${new Date().toLocaleDateString('es-CL')}</p>`;let h,tx;
 if(E.inf==='c'){const pe=L.map((x,i)=>V[i]?null:`OA ${i+1}: ${x.t}`).filter(Boolean);tx=`${c}: ${a} de ${n} OA (${p} %).\nPendientes:\n${pe.join('\n')}`;
  h=cab('Cobertura curricular')+`<div class="px" style="font-size:44px;line-height:1">${p} %</div><p style="margin:2px 0 12px">${a} de ${n} OA abarcados, ${V.filter(x=>x===2).length} ya evaluados</p>`+Object.entries(EJES).map(([e,[t,col]])=>{const I=L.map((o,i)=>o.e===e?i:-1).filter(i=>i>=0),z=I.filter(i=>V[i]).length;return`<div class="fila" style="justify-content:space-between;margin-top:8px"><span>${t}</span><b>${z} de ${I.length}</b></div><div class="barra" style="--c:${col}"><i style="width:${z/I.length*100}%;animation-delay:.7s"></i></div>`}).join('')+`<p style="margin:16px 0 4px"><b>Pendientes</b></p><ul style="margin:0;padding-left:20px;font-size:14px">${pe.map(x=>`<li>${x}</li>`).join('')}</ul>`}
 else if(E.inf==='n'){const S=E.su[c],L=E.al[c].map((x,i)=>[i+1,x.n,S.map(s=>s.a[x.id]?'Aus.':cn(nota(s.p[x.id],s.tot,x.pie))),prom(c,x)]),v=L.map(x=>x[3]).filter(x=>x!=null),b=v.filter(x=>x<4).length,ro=x=>/^\d/.test(x)&&aNum(x)<4?'rojo':'';
  tx=`N.º\tNombre\t${S.map(s=>s.nom).join('\t')}\tPromedio\n`+L.map(x=>`${x[0]}\t${x[1]}\t${x[2].join('\t')}\t${cn(x[3])}`).join('\n');
  h=cab('Notas del curso')+`<div class="px priv" style="font-size:44px;line-height:1">${cn(media(v))}</div><p style="margin:2px 0 12px">${v.length===1?'1 estudiante':`${v.length} estudiantes`} con nota.<br>Bajo 4,0: ${b}</p><div class="scroll"><table><tr><th></th><th>Nombre</th>${S.map(s=>`<th>${esc(s.nom)}</th>`).join('')}<th>Prom.</th></tr>${L.map(x=>`<tr><td>${x[0]}</td><td class="priv">${esc(x[1])}</td>${x[2].map(z=>`<td class="priv ${ro(z)}">${z}</td>`).join('')}<td class="priv ${x[3]!=null&&x[3]<4?'rojo':''}"><b>${cn(x[3])}</b></td></tr>`).join('')}</table></div><p class="peq">«Copiar» lo deja listo para pegar en Excel o Sheets.</p>`}
 else{const q=CURSOS[c],U=E.log[c].filter(l=>l.f).sort((a,b)=>a.f<b.f?1:-1),u=previo(c,'9999');tx=`${c}, ${tema(c)}.\n`+(U.map(l=>`${fec(l.f,{day:'numeric',month:'short'})}: ${l.txt} (${l.st})${l.oa.length?`, OA ${l.oa.join(', ')}`:''}`).join('\n')||(u.txt?`Última clase: ${u.txt}.`:'Sin clases registradas.'));
  h=cab('Resumen de clases')+`<p><b>${esc(tema(c))}</b></p>${U.map(l=>`<div class="ln"><b>${fec(l.f,{weekday:'short',day:'numeric',month:'short'})}</b> · ${l.st}<br>${esc(l.txt)}${l.oa.length?`<br><span class="peq">OA ${l.oa.join(', ')}</span>`:''}</div>`).join('')||`<p>${u.txt?`Última clase: ${esc(u.txt)}.`:'Sin clases registradas.'}</p>`}${u.sig?`<p>Próxima clase: ${esc(u.sig)}.</p>`:''}`}
 const nom=`${{c:'Cobertura',n:'Notas',r:'Clases'}[E.inf]} ${c.replace('°','')} ${iso(new Date)}`;
 hoja(h+`<div class="seg" style="grid-template-columns:1fr 1fr;margin-top:18px">${N?`<button class="b" id="pd">PDF</button>${E.inf==='n'?'<button class="b" id="pl_">Planilla</button>':''}`:''}<button class="${N?'t':'b'}" id="co">Copiar</button><button class="b p" data-x>Cerrar</button></div>`,1);
 $('#co').onclick=()=>copia(tx,'Informe copiado');if(N){$('#pd').onclick=()=>pdf(h,nom);const z=$('#pl_');if(z)z.onclick=()=>N.archivo(nom+'.csv','text/csv','\ufeff'+tx.split('\n').map(l=>l.split('\t').map(x=>/[;"\n]/.test(x)?`"${x.replace(/"/g,'""')}"`:x).join(';')).join('\r\n'))}}

/* ---------- río de Hoy ---------- */
let balsa=0;
function rio(act){
 const c=$('#rio'),caja=$('#paradas'),W=Math.round(caja.clientWidth/4),H=Math.round(caja.clientHeight/4);c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),A=[];
 const ps=$$('.parada').map(p=>(p.offsetTop+p.offsetHeight/2)/4),X0=.722*W,X1=16;
 for(let y=-2;y<5;y+=.5)A.push([X0,y]);for(let u=0;u<=1;u+=.012){const e=u*u*(3-2*u);A.push([X0+(X1-X0)*e,5+u*(ps[0]-14-5)*(.35+.65*u)])}
 const yb=A[A.length-1][1];for(let y=yb;y<H+3;y+=.5)A.push([X1+Math.sin((y-yb)*.085)*4,y]);
 const D=new Float32Array(W*H).fill(99),S=new Int16Array(W*H),N=new Int8Array(W*H);
 A.forEach(([px,py],i)=>{for(let j=-6;j<=6;j++)for(let k=-6;k<=6;k++){const a=Math.round(px+k),b=Math.round(py+j);if(a<0||b<0||a>=W||b>=H)continue;const d=Math.hypot(a-px,b-py),q=b*W+a;if(d<D[q]){D[q]=d;S[q]=i;N[q]=Math.round(k+j)}}});
 const meta=A.findIndex(p=>p[1]>=ps[act]-15&&p[0]<X1+8),I=[];D.forEach((d,q)=>{if(d<5.4)I.push(q)});if(!balsa||mo.quieto)balsa=meta;let vivo=true,ul=0;
 const paso=t=>{if(!vivo)return;requestAnimationFrame(paso);if(t-ul<55)return;ul=t;const s=t*.018;for(const q of I){const f=Math.floor((S[q]-s)/9),z=Math.abs(Math.sin(f*91.7+N[q]*47.3)*999)%1,o=D[q]>4.3,cl=o?[70,136,184]:z>.8?[190,226,244]:z<.12?[92,160,206]:[116,184,224],k=q*4;im.data[k]=cl[0];im.data[k+1]=cl[1];im.data[k+2]=cl[2];im.data[k+3]=255}
  x.putImageData(im,0,0);balsa+=Math.sign(meta-balsa)*Math.min(Math.abs(meta-balsa),2.2);const[a,b]=A[Math.round(balsa)]||A[0],bx=Math.round(a),by=Math.round(b+Math.sin(t*.004)*.8);
  x.fillStyle='#7a4420';x.fillRect(bx-5,by,11,3);x.fillStyle='#a8683a';x.fillRect(bx-5,by-1,11,1);x.fillStyle='#5a3320';x.fillRect(bx,by-9,1,8);x.fillStyle='#fff6e2';x.fillRect(bx+1,by-9,5,5);x.fillStyle='#c4582f';x.fillRect(bx+1,by-7,5,1)};
 requestAnimationFrame(paso);return()=>vivo=false}

/* ---------- montaña de OA ---------- */
function montana(c,det){
 const cv=$('#mont'),L=OAS[c[0]],V=E.cob[c],F=FILAS[L.length],w=cv.clientWidth||400,s=Math.min(w/7.7,58),al=s*1.12,H=Math.round(F.length*al+s*2.1),r=Math.min(devicePixelRatio||1,2);cv.width=w*r;cv.height=H*r;cv.style.height=H+'px';
 const x=cv.getContext('2d'),B=[];let i=0;F.forEach((n,f)=>{for(let k=0;k<n;k++){const j=f%2?n-1-k:k;B[i]={x:w/2+(j-n/2)*s,y:H-14-(f+1)*al+s*.3,f,i};i++}});
 const t0=performance.now(),caen={};let P=[],vivo=true,yo=null;
 const br=(h,k)=>{const n=parseInt(h.slice(1),16),q=v=>Math.max(0,Math.min(255,Math.round(v*k)));return`rgb(${q(n>>16)},${q(n>>8&255)},${q(n&255)})`};
 const bl=(X,Y,S,A,col)=>{const T=S*.3;x.fillStyle=br(col,1.24);x.beginPath();x.moveTo(X+T*.5,Y-T);x.lineTo(X+S-T*.5,Y-T);x.lineTo(X+S,Y);x.lineTo(X,Y);x.fill();x.fillStyle=col;x.fillRect(X,Y,S,A);x.fillStyle=br(col,.82);x.fillRect(X,Y+A*.86,S,A*.14);x.fillRect(X+S*.93,Y,S*.07,A);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(X+S*.12,Y+A*.12,S*.16,S*.09);x.fillRect(X+S*.62,Y+A*.64,S*.14,S*.09)};
 let um=0;const paso=ah=>{if(!vivo)return;requestAnimationFrame(paso);if(document.hidden||ah-um<mo.pausa()-4)return;um=ah;const t=mo.quieto?3:ah/1000,el=mo.quieto?9:(ah-t0)/1000;x.setTransform(r,0,0,r,0,0);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#a9d0e3');g.addColorStop(1,'#eef0e4');x.fillStyle=g;x.fillRect(0,0,w,H);
  for(const[k,col,am]of[[0,'#c4d5dc',.34],[1,'#aebfc4',.24]])for(let a=0;a<w;a+=12){const h=H*(am+.2*Math.abs(Math.sin(a*.013+k*1.4))+.08*Math.sin(a*.041+k)),q=Math.round(h/12)*12;x.fillStyle=col;x.fillRect(a,H-q,12,q);if(q>H*.46){x.fillStyle='#f4f8f8';x.fillRect(a,H-q,12,14)}}
  for(let k=0;k<4;k++)nube(x,((k*150+t*(5+k*2))%(w+140))-70,10+k%3*24,5,.8);
  // roca de fondo
  for(let f=F.length;f>=0;f--){const n=(F[f]??F[F.length-1]-1)+1.5,Y=H-14-(f+1)*al+s*.05;for(let a=0;a<n;a+=1){const q=Math.min(1,n-a);bl(w/2+(a-n/2)*s,Y,s*q,al+s,f>=F.length-1?'#dfe6e8':(a*3+f*5)%4<2?'#9c9488':'#aaa296')}}
  let ult=0;V.forEach((v,k)=>{if(v)ult=k});
  for(let f=F.length-1;f>=0;f--)for(const b of B)if(b.f===f){const v=V[b.i],e=EJES[L[b.i].e][1],q=caen[b.i]?(ah-caen[b.i])/1000-.02:el-b.i*.035;let dy=0;if(v&&q<.32)dy=q<0?-900:-((1-q/.32)**2)*170;else if(v&&q<.5)dy=-Math.sin((q-.32)/.18*3.14)*6;
    if(v&&dy<-1)bl(b.x+1,b.y,s-2,al-s*.3,'#d8cdbb');const Y=b.y+dy;bl(b.x+1,Y,s-2,al-s*.3,v?e:'#d8cdbb');
    if(v===2){const z=.5+.5*Math.sin(t*2.4+b.i*.8);x.strokeStyle=`rgba(255,214,92,${.65+.35*z})`;x.lineWidth=4;x.strokeRect(b.x+4,Y+3,s-8,al-s*.3-7);const u=(t*.5+b.i*.17)%1;x.fillStyle=`rgba(255,238,170,${1-u})`;x.fillRect(b.x+s*(.2+.6*((b.i*.37)%1)),Y-u*20,4,4)}
    if(E.oa===b.i+1){x.strokeStyle='#34190f';x.lineWidth=3;x.setLineDash([7,5]);x.lineDashOffset=-t*16;x.strokeRect(b.x+1,Y+1,s-2,al-s*.3-2);x.setLineDash([])}
    x.fillStyle=v?'#fff':'#5e4a3c';x.font=`700 ${s*.38}px Rubik,sans-serif`;x.textAlign='center';x.fillText(b.i+1,b.x+s/2,Y+s*.56)}
  // exploradora: camina bloque a bloque hasta el último OA trabajado
  if(yo==null)yo=mo.quieto?ult:Math.max(0,ult-3);const dif=ult-yo;if(el>1.1&&Math.abs(dif)>.01)yo+=Math.sign(dif)*Math.min(Math.abs(dif),.035);const a=B[Math.floor(yo)],b=B[Math.min(B.length-1,Math.ceil(yo))],u=yo%1,hx=a.x+(b.x-a.x)*u+s*.5,hy=a.y+(b.y-a.y)*u-Math.sin(u*3.14)*s*.5-s*.12+Math.sin(t*2.4),z=s*.095;
  const q=(X,Y,W,h,cc)=>{x.fillStyle=cc;x.fillRect(hx+X*z,hy+Y*z,W*z,h*z)},p=Math.abs(dif)>.01?Math.sin(t*16)*1:0;q(-2,-3+p*.4,1.8,3,'#3c4a6b');q(.2,-3-p*.4,1.8,3,'#33405e');q(-2.4,-7.4,4.8,4.6,'#c4582f');q(2.2,-7,1.6,3.6,'#6d3f24');q(-2.4,-11.6,4.8,4.4,'#c98f63');q(-3.6,-12.2,7.2,1.1,'#7a4f28');q(-2.2,-14,4.4,2,'#946236');q(-1,-9.8,.8,.9,'#2a1810');q(1,-9.8,.8,.9,'#2a1810');
  P=P.filter(o=>(o.v-=.016)>0);for(const o of P){o.x+=o.vx;o.y+=o.vy;o.vy+=.22;x.globalAlpha=Math.min(1,o.v*2.4);x.fillStyle=o.c;x.fillRect(o.x,o.y,5,5)}x.globalAlpha=1;
  for(let k=0;k<16;k++){x.fillStyle='rgba(255,255,255,.85)';x.fillRect((k*71+Math.sin(t+k)*12+t*6)%w,(k*43+t*(14+k%4*5))%(H*.55),3,3)}};
 requestAnimationFrame(paso);
 cv.onclick=e=>{const R=cv.getBoundingClientRect(),X=e.clientX-R.left,Y=e.clientY-R.top,b=B.find(b=>X>=b.x&&X<=b.x+s&&Y>=b.y-s*.3&&Y<=b.y+al-s*.3);if(b){E.oa=b.i+1;toca();det()}};
 return{fin:()=>vivo=false,cae:i=>{if(mo.quieto)return;caen[i]=performance.now();const b=B[i],col=V[i]?EJES[L[i].e][1]:'#cfc4b2';setTimeout(()=>{for(let k=0;k<16;k++)P.push({x:b.x+s*Math.random(),y:b.y+al*.7,vx:azar(-2.6,2.6),vy:azar(-4,-1),v:.8,c:k%3?col:V[i]===2?'#ffd65c':'#fff3cf'})},V[i]?330:0)}}}

/* ---------- inicio ---------- */
const anima=()=>{mo.quieto=E.anim==='no'||matchMedia('(prefers-reduced-motion:reduce)').matches&&E.anim!=='si!';mo.nivel=E.anim==='ahorro'?Math.max(1,mo.auto):mo.auto;document.body.classList.toggle('quieto',mo.quieto);mo.nuevo=true};
const listo=d=>{let g=null,nueva=false;if(N){try{g=JSON.parse(N.leer())}catch{}if(!g){nueva=true;Object.assign(E,vacio0())}}else for(const k of[CLAVE,'bitacora-viva-2'])if(!g)try{g=JSON.parse(localStorage.getItem(k))}catch{}const v=d?.E?.al?d.E:g?.al?g:null;if(v)Object.assign(E,migra(v));delete E.hecho;delete E.gr;
 if(!d?.E){const i=semana().indexOf(iso(new Date));E.dia=i<0?0:i;E.act=null;E.curso=ahora_()||E.curso}
 const q=d?.ir||location.hash.slice(1);ir=P[q]?q:'hoy';try{history.replaceState({p:ir},'')}catch{}anima();E.sem=0;pinta();if(nueva){E.ver=VERSION;bienvenida()}else if(N){const antes=E.ver;E.ver=VERSION;guarda();if(antes!==VERSION)aviso(`Bitácora se actualizó a la ${VERSION}`)}if(N&&!nueva)setTimeout(ofreceW,4500)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({E,ir}));if(hot?.ready)hot.ready(listo);else listo(hot?.data);
// Con el teclado abierto se esconde la barra inferior para ver más filas
let rz,alto=innerHeight;const escribe=()=>document.activeElement?.matches('input,textarea');
addEventListener('resize',()=>{const t=escribe()&&innerHeight<alto*.8;$('#app').classList.toggle('teclado',t);if(!escribe())alto=innerHeight;clearTimeout(rz);rz=setTimeout(()=>{if(!escribe()&&!abierta())pinta()},200)});
document.fonts?.ready.then(()=>{mo.nuevo=true});
for(const n of['mapa','biblioteca','mina','patio'])setTimeout(()=>mo.cargar(n),2500);
window.__b={mo,ve,E,pinta};
}
