// Datos de ejemplo. Los temas de cada OA son resúmenes de los programas de estudio del Mineduc.
'use strict';
const CURSOS={
 '5°A':{oa:2,ob:'barco',tema:'La Conquista',fue:'los viajes de Colón',va:'la conquista de Chile',n:26},
 '6°A':{oa:5,ob:'tren',tema:'Chile en el siglo XIX',fue:'la Constitución de 1833',va:'la expansión del territorio',n:28},
 '6°B':{oa:6,ob:'cofre',tema:'El salitre',fue:'la riqueza del salitre',va:'la cuestión social',n:27},
 '7°A':{oa:12,ob:'castillo',tema:'Edad Media',fue:'el feudalismo',va:'la ciudad medieval',n:28},
 '8°A':{oa:2,ob:'prensa',tema:'La Reforma',fue:'la imprenta de Gutenberg',va:'Lutero y la Reforma',n:29},
 '8°B':{oa:1,ob:'cupula',tema:'Renacimiento',fue:'el humanismo',va:'arte y ciencia',n:27}};
const HORARIO=[['5°A','7°A','8°B'],['6°A','7°A','8°B'],['6°A','6°B'],['8°A'],['5°A','6°B','8°A']],DIAS=['Lun','Mar','Mié','Jue','Vie'];
const EJES={H:['Historia','#b9502a'],G:['Geografía','#2a7480'],C:['Ciudadanía','#8f5f0c']};
const o=(s,e)=>s.split('|').map((t,i)=>({t,e:e(i+1)}));
const OAS={
5:o('Viajes de Colón y Magallanes|Conquista de América y Chile|Impacto de la conquista|Efectos en los pueblos indígenas|Vida colonial en Chile|Aspectos centrales de la Colonia|Españoles y mapuches|Patrimonio colonial|Zonas naturales de Chile|Recursos naturales|Trabajo y recursos|Riesgos naturales|Derechos de las personas|Derechos, deberes y Estado|Esfuerzo y mérito|Actitudes cívicas|Elecciones y roles en el curso|Proyecto para un problema escolar|Organización de grupos|Opinar y argumentar|Evaluar soluciones|Informarse sobre temas relevantes',i=>i<9?'H':i<13?'G':'C'),
6:o('Antecedentes de la Independencia|Independencia de Chile|Organización de la república|Cultura del siglo XIX|Conformación del territorio|Salitre y cuestión social|Democratización en el siglo XX|Quiebre y recuperación de la democracia|Continuidades y cambios|Territorio nacional|Regiones del país|Ambientes naturales|Región y localidad|Desastres naturales|Organización democrática|Constitución y derechos|Derechos humanos|Derechos y deberes|Protección de derechos|Actitudes cívicas|Trabajo en equipo|Directiva de curso|Proyectos de ayuda social|Opinar y argumentar|Evaluar soluciones|Informarse con medios',i=>i<10?'H':i<15?'G':'C'),
7:o('Hominización y poblamiento|Agricultura y sedentarización|Estados y estratificación|Primeras civilizaciones|Mediterráneo y ciudad-estado|Democracia ateniense|Civilización romana|Canon clásico y legado|Civilización europea|Sociedad medieval|Europa, Bizancio e islam|Transformaciones desde el siglo XII|Mayas y aztecas|Imperio inca|Culturas americanas hoy|Legados en Latinoamérica|Límites del poder en Atenas y Roma|Ciudadanía y república|Diversidad cultural|Convivencia y conflicto|Asentamiento humano|Impactos en el medio|Problemas ambientales locales',i=>i<17?'H':i<21?'C':'G'),
8:o('Humanismo|Sociedad medieval y moderna|Estado moderno|Economía mercantilista|Encuentro de dos mundos|Caída de los imperios americanos|Impacto de la conquista en Europa|Ciudad y administración colonial|Barroco colonial|Comercio atlántico|Sociedad colonial|Frontera en Chile|Hacienda colonial|Ilustración|Revoluciones del siglo XVIII|Independencia|Legitimidad de la conquista|Derechos del hombre|Cambios tras la Independencia|Criterios de región|Conexión y aislamiento|Desarrollo regional',i=>i<17?'H':i<20?'C':'G')};
const FILAS={22:[6,5,5,4,2],23:[6,5,5,4,3],26:[7,6,5,5,3]};
const PROY=[{id:'Cronocartas',n:4,paso:'Rehacer la mesa de juego en vacaciones',x:950,y:480,cy:[337,411,474,539,601],r:[[330,440],[700,590]],c:['#e8874f','#c4582f','#93401f']},
 {id:'Geografía',n:3,paso:'Terminar la Fase 1 de la aventura por paradas',x:950,y:1000,cy:[882,954,1019,1081,1146],r:[[420,990],[712,1122]],c:['#8cc15a','#4f8f3f','#3a6e35']},
 {id:'SIUBank',n:2,paso:'Revisar los resultados del pilotaje',x:950,y:1520,cy:[1422,1496,1559,1620,1684],r:[[350,1545],[680,1690]],c:['#ffd770','#e0a02c','#b0761a']}];
// Nombres de muestra: personajes históricos. No corresponden a estudiantes.
const MUESTRA='Marco Polo|Juana de Arco|Ibn Battuta|Hildegarda de Bingen|Cleopatra|Pericles|Hipatia|Lautaro|Fresia|Galvarino|Inés Suárez|Leonardo da Vinci|Sofonisba Anguissola|Miguel Ángel|Isabel de Castilla|Pachacútec|Moctezuma|Malintzin|Sor Juana|Galileo|Copérnico|Gutenberg|Erasmo|Javiera Carrera|Paula Jaraquemada|Manuel Rodríguez|Gabriela Mistral|Violeta Parra|Eloísa Díaz'.split('|');
// Calendario escolar 2027 de la Región de O'Higgins (resolución de la Seremi) y feriados nacionales en día hábil
const LIBRES=[['2026-12-19','2027-03-02','Vacaciones de verano'],['2027-03-26','2027-03-26','Viernes Santo'],['2027-05-21','2027-05-21','Glorias Navales'],['2027-06-21','2027-06-21','Pueblos Indígenas'],['2027-06-28','2027-06-28','San Pedro y San Pablo'],['2027-07-05','2027-07-16','Vacaciones de invierno'],['2027-07-19','2027-07-20','Jornada de planificación'],['2027-09-17','2027-09-17','Fiestas Patrias'],['2027-10-11','2027-10-11','Encuentro de Dos Mundos'],['2027-11-01','2027-11-01','Todos los Santos'],['2027-12-18','2028-02-29','Vacaciones de verano']].map(([d,h,q])=>({d,h,q}));
// Cierre del año: la asistencia termina antes que las clases y el leccionario
const FIN={asis:'2027-12-03',cla:'2027-12-17'};
// Clase previa de ejemplo, sin fecha: de ahí parte cada curso
const primera=c=>({f:'',st:'Terminado',txt:CURSOS[c].fue,sig:CURSOS[c].va,oa:[CURSOS[c].oa]});
function inicial(){
 const E={dia:null,act:null,log:{},curso:'7°A',tab:'F',al:{},sig:{},fo:{},fi:{},su:{},si:{},tg:{},ti:{},man:{},hor:HORARIO.map(d=>[...d]),tema:Object.fromEntries(Object.entries(CURSOS).map(([c,q])=>[c,q.tema])),ejemplo:true,resp:null,fin:{...FIN},libre:LIBRES.map(x=>({...x})),sem:0,anim:'si',grupo:0,cob:{},oa:10,mes:[2027,2],proy:0,pn:PROY.map(p=>p.n),inf:'c',
  ev:[{f:'2027-03-10',t:'A',c:'6°B',q:'Trabajo grupal'},{f:'2027-03-16',t:'P',c:'8°B',q:'Prueba'},{f:'2027-03-19',t:'A',c:'5°A',q:'Salida'},{f:'2027-03-23',t:'P',c:'7°A',q:'Prueba'}]};
 let k=5;for(const c in CURSOS){const n=CURSOS[c].n,r=i=>(i*37+k*11)%10;
  E.al[c]=Array.from({length:n},(_,i)=>({id:i+1,n:MUESTRA[(i+k*3)%MUESTRA.length],pie:i===7||(i+1)%9===k%9}));E.sig[c]=n+1;E.log[c]=[primera(c)];
  const v={},p={};for(let i=0;i<9;i++)v[i+1]=['B','MB','S','B','S','B','I','MB','B'][(i+k)%9];for(let i=0;i<7;i++)p[i+1]=12+r(i)*2;
  // Dos evaluaciones completas, con ausentes, y una en curso
  const lleno=(M,s)=>{const o={},au={};for(let i=1;i<=n;i++)if((i*5+k+s)%14===0)au[i]=1;else o[i]=Math.round(M*(.42+((i*7+s*3+k)%12)*.05));return[o,au]},[p1,a1]=lleno(30,1),[p2,a2]=lleno(20,4),v1={},b1={};for(let i=1;i<=n;i++)if((i*3+k)%16===0)b1[i]=1;else v1[i]=['B','MB','B','S','B','MB','S','B','I'][(i*2+k)%9];
  E.fo[c]=[{nom:'Línea de tiempo',v:v1,a:b1,oa:[]},{nom:'Actividad 2',v,a:{},oa:[]}];E.fi[c]=1;E.su[c]=[{nom:'Prueba 1',tot:30,p:p1,a:a1,oa:[CURSOS[c].oa]},{nom:'Mapa',tot:20,p:p2,a:a2,oa:[]},{nom:'Prueba 2',tot:30,p,a:{},oa:[]}];E.si[c]=2;
  E.tg[c]=[{nom:'Trabajo grupal 1',g:Array.from({length:4},(_,g)=>({nom:'Grupo '+(g+1),n:'',m:E.al[c].map(a=>a.id).filter(i=>i%4===(g+1)%4)}))}];E.ti[c]=0;
  const N=OAS[c[0]].length;E.cob[c]=Array.from({length:N},(_,i)=>i<8+k%4?(r(i)<6?2:1):(i%6===2?1:0));E.man[c]=[...E.cob[c]];k++}
 return E}
// Cursos sin datos, para uso real
function vacio0(){const E=inicial();E.ejemplo=false;E.ev=[];E.pn=PROY.map(()=>0);E.oa=1;for(const c in CURSOS){E.tema[c]='';E.al[c]=[];E.sig[c]=1;E.log[c]=[];E.fo[c]=[{nom:'Actividad 1',v:{},a:{},oa:[]}];E.fi[c]=0;E.su[c]=[{nom:'Prueba 1',tot:null,p:{},a:{},oa:[]}];E.si[c]=0;E.tg[c]=[{nom:'Trabajo grupal 1',g:[1,2,3,4].map(n=>({nom:'Grupo '+n,n:'',m:[]}))}];E.cob[c]=E.cob[c].map(()=>0);E.man[c]=[...E.cob[c]]}return E}
const E=inicial();
