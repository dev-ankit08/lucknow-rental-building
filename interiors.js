/* Interior design: walk-through 3D rooms (dollhouse view). Units are feet, y is up. */
(function(){
const el=document.getElementById('iv');if(!el)return;
if(!window.THREE){document.getElementById('icap').textContent='The 3D rooms could not load in this browser.';return;}
let Wd=el.clientWidth,H=el.clientHeight;
const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(42,Wd/H,.5,500);
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(Wd,H);
R.shadowMap.enabled=true;R.localClippingEnabled=true;const CUT=new THREE.Plane(new THREE.Vector3(0,-1,0),5.2);R.shadowMap.type=THREE.PCFSoftShadowMap;el.appendChild(R.domElement);

/* ---- palette (also shown as swatches on the page) ---- */
const P={ivory:'#F4EEE3',sand:'#E3D5C0',teak:'#9A6A42',walnut:'#5E4330',sage:'#8FA48A',terra:'#C26A4A',indigo:'#3E5675',brass:'#C9A15B',char:'#3A3633',marble:'#EDEAE4',linen:'#E9E2D6',stone:'#CFC6B8'};

/* ---- procedural textures ---- */
const cv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;};
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
const CANV={
 wood:cv(512,512,(x,w,h)=>{const n=8;for(let i=0;i<n;i++){const y=i*h/n;let off=(i%2)*170;x.fillStyle=`hsl(28,${38+rnd()*8}%,${46+rnd()*8}%)`;x.fillRect(0,y,w,h/n);
  for(let k=0;k<26;k++){x.strokeStyle=`rgba(70,40,20,${.05+rnd()*.08})`;x.lineWidth=1+rnd()*1.5;x.beginPath();const yy=y+rnd()*h/n;x.moveTo(0,yy);x.bezierCurveTo(w*.3,yy+rnd()*6-3,w*.6,yy+rnd()*6-3,w,yy+rnd()*4-2);x.stroke();}
  x.fillStyle='rgba(40,25,15,.5)';x.fillRect(0,y,w,1.5);x.fillRect((off+w*.55)%w,y,1.5,h/n);}}),
 marble:cv(512,512,(x,w,h)=>{x.fillStyle='#EFECE6';x.fillRect(0,0,w,h);for(let k=0;k<14;k++){x.strokeStyle=`rgba(120,115,108,${.08+rnd()*.15})`;x.lineWidth=.6+rnd()*1.6;x.beginPath();let px=rnd()*w,py=0;x.moveTo(px,py);while(py<h){px+=rnd()*40-20;py+=10+rnd()*20;x.lineTo(px,py);}x.stroke();}
  x.strokeStyle='rgba(150,140,130,.55)';x.lineWidth=2;x.strokeRect(0,0,w,h);}),
 tile:cv(256,256,(x,w,h)=>{x.fillStyle='#D9DDD9';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`hsl(160,${6+rnd()*4}%,${80+rnd()*5}%)`;x.fillRect(i*64+2,j*64+2,60,60);}}),
 zellige:cv(256,256,(x,w,h)=>{x.fillStyle='#E9E4DA';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(${150+rnd()*15},${18+rnd()*10}%,${46+rnd()*10}%)`;x.fillRect(i*32+1.5,j*32+1.5,29,29);}}),
 zellT:cv(256,256,(x,w,h)=>{x.fillStyle='#EDE6DA';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(${12+rnd()*10},${40+rnd()*12}%,${52+rnd()*10}%)`;x.fillRect(i*32+1.5,j*32+1.5,29,29);}}),
 terrazzo:cv(256,256,(x,w,h)=>{x.fillStyle='#EEE9E0';x.fillRect(0,0,w,h);const cs=['#C26A4A','#8FA48A','#9A8F84','#D8C3A5','#5E5A55','#E3D5C0'];for(let k=0;k<420;k++){x.fillStyle=cs[k%6];x.beginPath();const cx=rnd()*w,cy=rnd()*h,r=1+rnd()*4.5;x.moveTo(cx+r,cy);for(let a=1;a<6;a++)x.lineTo(cx+r*(.6+rnd()*.5)*Math.cos(a*1.2566),cy+r*(.6+rnd()*.5)*Math.sin(a*1.2566));x.fill();}}),
 fluted:cv(256,256,(x,w,h)=>{for(let i=0;i<16;i++){const g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'#7E937A');g.addColorStop(.5,'#A3B59E');g.addColorStop(1,'#728A6E');x.fillStyle=g;x.fillRect(i*16,0,16,h);}}),
 jaali:cv(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';const s=64;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const cx=i*s+s/2,cy=j*s+s/2;x.beginPath();for(let k=0;k<16;k++){const r=k%2?13:26,a=k*Math.PI/8;x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));}x.fill();
  [[0,0],[s,0],[0,s],[s,s]].forEach(o=>{x.beginPath();x.arc(i*s+o[0],j*s+o[1],7,0,7);x.fill();});}}),
 chikan:cv(256,256,(x,w,h)=>{x.fillStyle='#EFE8DC';x.fillRect(0,0,w,h);x.strokeStyle='rgba(160,140,115,.55)';x.lineWidth=1.4;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const cx=i*85+42+(j%2)*20,cy=j*85+42;for(let k=0;k<6;k++){const a=k*Math.PI/3;x.beginPath();x.ellipse(cx+9*Math.cos(a),cy+9*Math.sin(a),9,4,a,0,7);x.stroke();}x.beginPath();x.arc(cx,cy,2.5,0,7);x.stroke();
  x.beginPath();x.moveTo(cx+14,cy+14);x.quadraticCurveTo(cx+30,cy+20,cx+38,cy+38);x.stroke();}}),
 rug:cv(512,512,(x,w,h)=>{x.fillStyle='#D8C7AC';x.fillRect(0,0,w,h);x.strokeStyle='#8A4B36';x.lineWidth=14;x.strokeRect(20,20,w-40,h-40);x.lineWidth=4;x.strokeStyle='#3E5675';x.strokeRect(44,44,w-88,h-88);
  x.fillStyle='rgba(138,75,54,.75)';for(let i=0;i<5;i++)for(let j=0;j<5;j++){const cx=96+i*80,cy=96+j*80;x.beginPath();x.moveTo(cx,cy-22);x.lineTo(cx+22,cy);x.lineTo(cx,cy+22);x.lineTo(cx-22,cy);x.fill();}}),
 rug2:cv(256,256,(x,w,h)=>{x.fillStyle='#E6DED0';x.fillRect(0,0,w,h);x.strokeStyle='rgba(143,164,138,.9)';x.lineWidth=6;for(let i=-w;i<w*2;i+=28){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();}x.lineWidth=10;x.strokeStyle='#8FA48A';x.strokeRect(5,5,w-10,h-10);}),
 cane:cv(128,128,(x,w,h)=>{x.fillStyle='#D2B485';x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*16+8,j*16+8,4.6,0,7);x.fill();}}),
 art:cv(256,320,(x,w,h)=>{x.fillStyle='#F2EBDD';x.fillRect(0,0,w,h);x.fillStyle='#C26A4A';x.beginPath();x.arc(128,190,70,Math.PI,0);x.fill();x.fillStyle='#3E5675';x.fillRect(58,190,140,10);
  x.fillStyle='#8FA48A';x.beginPath();x.arc(170,110,26,0,7);x.fill();x.strokeStyle='#5E4330';x.lineWidth=3;[[40,230],[60,250],[80,270]].forEach(p=>{x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(w-p[0],p[1]);x.stroke();});}),
 art2:cv(256,320,(x,w,h)=>{x.fillStyle='#EDE5D6';x.fillRect(0,0,w,h);x.strokeStyle='#5E4330';x.lineWidth=4;x.beginPath();x.moveTo(40,260);x.lineTo(40,140);x.arc(128,140,88,Math.PI,0);x.lineTo(216,260);x.closePath();x.stroke();
  x.fillStyle='#8FA48A';x.beginPath();x.ellipse(128,190,40,60,0,0,7);x.fill();x.fillStyle='#C9A15B';x.beginPath();x.arc(128,110,14,0,7);x.fill();})
};
const tc={};function tex(k,rx,ry){const key=k+rx+'_'+ry;if(tc[key])return tc[key];const t=new THREE.CanvasTexture(CANV[k]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;return tc[key]=t;}
const mc={};
function std(c,o){o=o||{};const k=c+JSON.stringify(o,(a,v)=>v&&v.isTexture?v.uuid:v);if(mc[k])return mc[k];return mc[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o));}
const MT={
 woodFloor:(rx,ry)=>std('#ffffff',{map:tex('wood',rx,ry),roughness:.55}),
 marble:(rx,ry)=>std('#ffffff',{map:tex('marble',rx,ry),roughness:.3}),
 tile:(rx,ry)=>std('#ffffff',{map:tex('tile',rx,ry),roughness:.5}),
 zellige:(rx,ry)=>std('#ffffff',{map:tex('zellige',rx,ry),roughness:.25}),
 chikan:(rx,ry)=>std('#ffffff',{map:tex('chikan',rx,ry),roughness:.9}),
 oak:()=>std('#ffffff',{map:tex('wood',.5,.5),color:'#F1DDBF',roughness:.6}),
 zellT:(rx,ry)=>std('#ffffff',{map:tex('zellT',rx,ry),roughness:.25}),
 teak:()=>std('#ffffff',{map:tex('wood',.5,.5),color:'#C79A6E',roughness:.6}),
 jaali:()=>std(P.teak,{map:tex('jaali',1,1),alphaTest:.5,side:THREE.DoubleSide,roughness:.6}),
 cane:()=>std('#ffffff',{map:tex('cane',3,3),alphaTest:.5,side:THREE.DoubleSide}),
 glass:std('#BFDCEB',{transparent:true,opacity:.28,roughness:.05,metalness:.1}),
 brass:std(P.brass,{metalness:.3,roughness:.35}),
 black:std('#2A2A2A',{metalness:.5,roughness:.45}),
 chrome:std('#D5D8DB',{metalness:.45,roughness:.3})
};
const mat=m=>typeof m==='string'?std(m):m;

/* ---- geometry helpers ---- */
let G;const walls=[];
function box(x1,x2,y1,y2,z1,z2,m,g){const ms=new THREE.Mesh(new THREE.BoxGeometry(Math.max(x2-x1,.02),Math.max(y2-y1,.02),Math.max(z2-z1,.02)),mat(m));ms.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);ms.castShadow=ms.receiveShadow=true;(g||G).add(ms);return ms;}
function cyl(r1,r2,h,x,y,z,m,g,s){const ms=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s||24),mat(m));ms.position.set(x,y+h/2,z);ms.castShadow=ms.receiveShadow=true;(g||G).add(ms);return ms;}
function sph(r,x,y,z,m,sx,sy,sz,g){const ms=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),mat(m));ms.position.set(x,y,z);ms.scale.set(sx||1,sy||1,sz||1);ms.castShadow=true;(g||G).add(ms);return ms;}
function plane(x1,x2,y1,y2,z,m,ry,g){const ms=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,y2-y1),mat(m));ms.position.set((x1+x2)/2,(y1+y2)/2,z);if(ry)ms.rotation.y=ry;(g||G).add(ms);return ms;}
/* rounded cushion-ish box: a box with a slightly smaller top slab */
function cush(x1,x2,y1,y2,z1,z2,c){box(x1+.06,x2-.06,y1,y2-.08,z1+.06,z2-.06,c);box(x1+.12,x2-.12,y2-.1,y2,z1+.12,z2-.12,c);}

const HT=9.5;
/* side: 'n' (z=0), 's' (z=d), 'w' (x=0), 'e' (x=w). ops: [kind,a,b] kind w=window, d=door, o=opening, sd=sliding glass, v=ventilator */
function wallSide(side,w,d,ops,wc){const g=new THREE.Group();G.add(g);const hz=side==='n'||side==='s',L=hz?w:d,t=.4,c=side==='n'?-t/2:side==='s'?d+t/2:side==='w'?-t/2:w+t/2;
 const nv={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]}[side];g.userData.n=new THREE.Vector3(nv[0],0,nv[1]);walls.push(g);
 const sb=(a,b,y1,y2,m)=>{if(b-a<.01||y2-y1<.01)return;if(hz)box(a,b,y1,y2,c-t/2,c+t/2,m||wc,g);else box(c-t/2,c+t/2,y1,y2,a,b,m||wc,g);};
 let cur=0;(ops||[]).slice().sort((p,q)=>p[1]-q[1]).forEach(o=>{const k=o[0],a=o[1],b=o[2];sb(cur,a,0,HT);
  const sill=k==='w'?3:k==='v'?6.5:0,head=k==='v'?8:7;sb(a,b,0,sill);sb(a,b,head,HT);
  const fr=(a2,b2,y1,y2,m)=>hz?box(a2,b2,y1,y2,c-.12,c+.12,m,g):box(c-.12,c+.12,y1,y2,a2,b2,m,g);
  if(k==='w'||k==='v'||k==='sd'){const pn=hz?box(a,b,sill,head,c-.03,c+.03,MT.glass,g):box(c-.03,c+.03,sill,head,a,b,MT.glass,g);pn.castShadow=false;
   [a,b].forEach(v=>fr(v-.08,v+.08,sill,head,'#F2F0EC'));fr(a,b,sill-.08,sill+.06,'#F2F0EC');fr(a,b,head-.06,head+.08,'#F2F0EC');const m=(a+b)/2;fr(m-.05,m+.05,sill,head,'#F2F0EC');}
  if(k==='d'){const off=side==='n'||side==='w'?.15:-.15;hz?box(a+.05,b-.05,0,7,c+off-.08,c+off+.08,MT.teak(),g):box(c+off-.08,c+off+.08,0,7,a+.05,b-.05,MT.teak(),g);
   const hx=hz?[b-.4,3.4,c+off*2]:[c+off*2,3.4,b-.4];box(hx[0]-.05,hx[0]+.05,hx[1]-.4,hx[1]+.4,hx[2]-.05,hx[2]+.05,MT.brass,g);
   [a-.2,b].forEach(v=>fr(v,v+.2,0,7.2,P.walnut));fr(a-.2,b+.2,7,7.2,P.walnut);}
  cur=b;});sb(cur,L,0,HT);
 /* skirting + false-ceiling band with warm cove strip */
 const s=side==='n'||side==='w'?1:-1,ic=hz?(side==='n'?0:d):(side==='w'?0:w);
 const band=(a,b,y1,y2,dep,m)=>hz?box(a,b,y1,y2,Math.min(ic,ic+s*dep),Math.max(ic,ic+s*dep),m,g):box(Math.min(ic,ic+s*dep),Math.max(ic,ic+s*dep),y1,y2,a,b,m,g);
 band(0,L,8.7,9.5,1.6,'#FBF8F2');const cove=band(0,L,8.6,8.7,1.62,std('#FFE2B0',{emissive:'#FFC77A',emissiveIntensity:.0}));cove.castShadow=false;g.userData.cove=cove;
 return {g:g,band:band,hz:hz,ic:ic,s:s};}
/* finish on the inner face of a wall: a,b along the wall, y1..y2, protruding dep into room */
function face(W,a,b,y1,y2,dep,m,off){off=off||0;const z1=W.ic+W.s*off,z2=W.ic+W.s*(off+dep);return W.hz?box(a,b,y1,y2,Math.min(z1,z2),Math.max(z1,z2),m,W.g):box(Math.min(z1,z2),Math.max(z1,z2),y1,y2,a,b,m,W.g);}
function floor(x1,x2,z1,z2,m){const f=box(x1,x2,-.15,0,z1,z2,m);f.castShadow=false;return f;}
function ceilLight(x,z,h,kind){/* pendant: kind 'cone' brass, 'globe' white, 'cane' basket */
 box(x-.02,x+.02,h+.6,HT,z-.02,z+.02,'#222');
 if(kind==='globe')sph(.55,x,h+.3,z,std('#FFF6E6',{emissive:'#FFDDA8',emissiveIntensity:.0}));
 else if(kind==='cane'){const m=new THREE.Mesh(new THREE.SphereGeometry(.9,18,12,0,Math.PI*2,0,Math.PI*.55),MT.cane());m.position.set(x,h-.1,z);G.add(m);sph(.25,x,h+.2,z,std('#FFF6E6',{emissive:'#FFDDA8',emissiveIntensity:0}));}
 else{const m=new THREE.Mesh(new THREE.ConeGeometry(.6,.7,24,1,true),std(P.brass,{metalness:.3,roughness:.35,side:THREE.DoubleSide}));m.position.set(x,h+.25,z);G.add(m);sph(.2,x,h+.1,z,std('#FFF6E6',{emissive:'#FFDDA8',emissiveIntensity:0}));}
 lamps.push([x,h,z]);}
let lamps=[];
function plant(x,z,s,potC){s=s||1;cyl(.55*s,.42*s,1.1*s,x,0,z,potC||P.terra);[[0,2.2,0,1],[.35,1.9,.2,.75],[-.3,2,-.25,.8],[.1,2.6,-.2,.7]].forEach(l=>sph(.55*s*l[3],x+l[0]*s,l[1]*s,z+l[2]*s,'#5F8F4A',1.1,.8,1.1));}
function books(x1,x2,y,z1,z2,alongX){const cs=[P.terra,P.indigo,P.sage,P.sand,'#7A4A3A','#D8B66A'];let p=alongX?x1:z1;const e=alongX?x2:z2;let i=0;while(p<e-.15){const t=.12+rnd()*.12,h=.6+rnd()*.35;alongX?box(p,p+t,y,y+h,z1,z2,cs[i++%6]):box(x1,x2,y,y+h,p,p+t,cs[i++%6]);p+=t+.02;}}
function fan(x,z){cyl(.08,.08,1,x,HT-1,z,'#3A3633');cyl(.45,.4,.35,x,HT-1.3,z,P.walnut);for(let i=0;i<3;i++){const b=box(-.25,.25,0,.05,.4,2.6,MT.teak());b.position.set(x,HT-1.2,z);b.geometry.translate(0,0,1.5);b.position.set(x,HT-1.2,z);b.rotation.y=i*2.094;}}
function ac(x1,x2,z1,z2,y){box(x1,x2,y,y+1,z1,z2,'#FBFBF9');}
function frame(W,a,b,y1,y2,k){face(W,a-.12,b+.12,y1-.12,y2+.12,.1,P.walnut);const m=std('#ffffff',{map:tex(k,1,1),roughness:.9});face(W,a,b,y1,y2,.02,m,.1);}
function curtain(x1,x2,z1,z2,c){for(let p=0;p<6;p++){const t=p/6;box(x1,x2,.2,8.5,z1+(z2-z1)*t,z1+(z2-z1)*(t+.12),c||'#EFE8DC');}}
function sofa(x1,x2,z1,z2,c,facing){/* facing +x: back at x1 */box(x1,x2,0,.5,z1,z2,P.walnut);cush(x1,x1+.9,.5,2.9,z1,z2,c);cush(x1,x2,.5,1.2,z1,z1+.8,c);cush(x1,x2,.5,1.2,z2-.8,z2,c);
 const n=3,L=(z2-z1-1.6)/n;for(let i=0;i<n;i++)cush(x1+.9,x2,.9,1.5,z1+.8+i*L,z1+.8+(i+1)*L,c);
 [[P.terra,.9],[P.indigo,2.1],[P.ivory,3.3]].forEach((q,i)=>{if(z1+.9+q[1]+.6<z2-.8)box(x1+.9,x1+1.25,1.4,2.6,z1+.9+q[1],z1+.9+q[1]+1.1,q[0]);});}
function chair(x,z,c,rot){const g=new THREE.Group();G.add(g);const gg=G;G=g;[[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]].forEach(p=>box(p[0]-.06,p[0]+.06,0,1.5,p[1]-.06,p[1]+.06,P.walnut));
 cush(-.85,.85,1.4,1.8,-.85,.85,c);box(-.85,.85,1.8,3.1,.72,.85,MT.cane());box(-.85,.85,3,3.15,.7,.87,P.walnut);G=gg;g.position.set(x,0,z);g.rotation.y=rot||0;return g;}

/* ---- flat themes: Flat A (2BHK) and Flats B, G (1BHK) ---- */
const THEMES={a:{wood:MT.teak,accent:P.terra,kit:P.sage,tile:MT.zellige,chair:P.sage,chair2:P.terra,bed:P.indigo,throw:P.terra,sofa:P.linen},
 b:{wood:MT.oak,accent:P.indigo,kit:'#F3F1EC',tile:MT.zellT,chair:P.terra,chair2:'#D2A54E',bed:P.terra,throw:P.indigo,sofa:'#D6CCBD',grab:true,
  caps:{living:'Flat B and G living (12×19), dining and kitchen, same plan as Flat A mirrored. Indigo lime-plaster accent wall, fluted oak TV wall, stone-grey sofa, mustard cane chairs, terracotta dining chairs, white modular kitchen with terracotta zellige splash. The store room next to the dining area is fitted with shelves for a pantry or home office.',
   bed1:'Flat B and G bedroom (12×11) with its own toilet. Chikankari-motif wallpaper behind a fluted oak panel, terracotta bedding with indigo cushions, globe pendants, cane-shutter wardrobe, dresser and a mustard reading chair.',
   bath:'Flat B and G toilet (6×7). Terracotta zellige-look tiles in the shower and WC wall, marble-look tiles elsewhere, oak vanity with vessel basin, glass shower partition. Flat G (ground floor, for older tenants) adds chrome grab bars by the WC and in the shower and a level, step-free shower floor.'}}};
let TH=THEMES.a;
/* ---------- Room 1: living, dining and kitchen (Flat A, plan x 0-18, z 11-30) ---------- */
function living(){const wc=P.ivory;
 floor(0,12,0,19,MT.marble(3,4.75));floor(12,18,0,10,MT.marble(1.5,2.5));floor(12,18,10,19,MT.tile(4,6));floor(-3,0,0,19,MT.woodFloor(1,4));
 const Ww=wallSide('w',18,19,[['sd',2,8],['w',10.5,17]],wc),Wn=wallSide('n',18,19,[['d',8.5,11.5],['d',13.5,16]],wc),We=wallSide('e',18,19,[['o',2,5.5],['d',6.75,9.75]],wc),Ws=wallSide('s',18,19,[],wc);
 /* south wall: terracotta lime-plaster accent with art */face(Ws,0,12,0,8.7,.03,std(TH.accent,{roughness:.95}));frame(Ws,2.4,5,3.6,6.8,'art');frame(Ws,6,8.6,3.6,6.8,'art2');
 /* kitchen walls */box(11.81,12.19,0,HT,10,19,wc);box(12,14,0,HT,9.81,10.19,wc);box(17,18,0,HT,9.81,10.19,wc);box(14,17,7,HT,9.81,10.19,wc);box(12,15,0,HT,15.81,16.19,wc);box(14.81,15.19,0,HT,16,19,wc);
 box(12.5,14.5,4,7,15.78,16.22,MT.glass);
 /* TV wall: fluted teak panel, floating console */for(let z=11;z<18;z+=.35)box(11.55,11.81,0,8.6,z,z+.3,TH.wood());box(11.4,11.55,3.3,5.6,12.4,16.6,'#151515');box(10.4,11.55,1,2,11.4,17.6,P.walnut);box(10.42,11.55,1.95,2.05,11.4,17.6,MT.brass);
 books(10.6,11.3,2.05,12,13,false);plant(10.95,16.9,.45,P.ivory);
 sofa(.5,3.6,10.8,18.6,TH.sofa);box(3.4,9.6,0,.03,10.6,18.8,std('#ffffff',{map:tex('rug',1,1)}));
 cyl(1.5,1.5,.15,6.3,1.2,14.7,TH.wood());cyl(1.1,1.2,1.2,6.3,0,14.7,P.walnut);box(5.6,6.4,1.35,1.5,14,15.2,P.indigo);cyl(.25,.2,.6,7,1.35,15.4,P.brass);
 chair(8.8,11.6,TH.chair,-Math.PI/2.4);chair(8.8,17.8,TH.chair,-Math.PI/1.7);
 cyl(.4,.5,.1,.9,0,9.8,P.char);cyl(.04,.04,5.4,.9,0,9.8,P.brass);cyl(.5,.2,.6,.9,5.2,9.8,P.brass);plant(1,18.4,.8);
 /* reading corner by the balcony door */for(let y of[.4,1.6,2.8])box(.4,7.6,y-.4,y-.3,0,1.2,P.walnut);box(.4,7.6,0,3,0,.15,P.walnut);[.4,3,5.2,7.5].forEach(x=>box(x,x+.1,0,3,0,1.2,P.walnut));books(.5,2.9,.1,.1,1.1,true);books(3.1,5.1,1.3,.1,1.1,true);books(5.3,7.4,.1,.1,1.1,true);
 plant(6.4,.6,.5,P.indigo);box(4.5,6.5,0,.03,3.2,7.4,std('#ffffff',{map:tex('rug2',1,1)}));chair(4.8,4.4,TH.chair2,Math.PI*.75);chair(7.6,4.4,TH.chair2,-Math.PI*.75);cyl(.6,.6,.08,6.2,1.6,6,TH.wood());cyl(.08,.08,1.6,6.2,0,6,P.walnut);plant(1.2,1,.9);
 /* entry: jaali screen, shoe cabinet, mirror */box(11.92,12.08,0,7.5,5.8,9.6,MT.jaali());box(11.9,12.1,7.5,7.7,5.8,9.6,P.walnut);
 box(12.2,14,.4,3,8.7,9.81,P.walnut);box(12.2,14,3,3.08,8.7,9.81,MT.brass);cyl(.75,.75,.06,13.1,4.2,9.78,MT.brass).rotation.x=Math.PI/2;
 /* dining */cyl(1.9,1.9,.15,15,2.35,4.4,TH.wood());cyl(.35,.9,2.35,15,0,4.4,P.walnut);[[0,-1.6],[1.6,0],[0,1.6],[-1.6,0]].forEach((p,i)=>chair(15+p[0],4.4+p[1]*1.05,TH.chair,[Math.PI,Math.PI/2,0,-Math.PI/2][i]));
 cyl(.5,.35,.8,15,2.5,4.4,P.ivory);
 /* kitchen: sage shaker cabinets, quartz top, zellige splash */
 box(16,17.81,0,2.8,10.2,19,TH.kit);box(15.9,17.81,2.8,2.95,10.2,19,MT.marble(1,3));box(17.75,17.81,2.95,5,10.2,19,TH.tile(1,4));box(16.8,17.81,5,8.4,10.2,19,'#F2EFE8');
 box(12.2,16,0,2.8,14.2,15.81,TH.kit);box(12.2,16,2.8,2.95,14.1,15.81,MT.marble(2,1));box(12.2,15,2.95,4,15.75,15.81,TH.tile(2,1));
 box(13.1,14.4,2.9,2.97,14.6,15.5,MT.chrome);cyl(.05,.05,1,14.6,2.95,15.4,MT.chrome);
 box(16.1,17.6,2.95,3.02,12.2,14.2,'#111');box(16.6,17.81,6.4,7,12.3,14.1,P.char);box(17.1,17.81,7,8.6,12.8,13.6,P.char);
 box(12.2,14.2,0,6.2,10.3,12.2,MT.chrome);
 [16.5,17.8].forEach(z=>{for(let i=0;i<4;i++)box(16.1,16.16,.3+i*.65,.33+i*.65,z-1,z-.2,MT.brass);});
 /* balcony: glass rail, deck, planters and a cane swing */
 box(-3,-2.9,0,3.5,.2,18.8,MT.glass).castShadow=false;box(-3.05,-2.85,3.5,3.62,.2,18.8,P.char);box(-2,-1,9.2,9.5,4.6,5.4,P.char);
 [[.5,3.5],[14,18.4]].forEach(z=>{box(-2.8,-1.3,0,1.3,z[0],z[1],P.walnut);for(let k=z[0]+.4;k<z[1];k+=.8)sph(.45,-2.05,1.6,k,'#6A9A52',1,.9,1);});
 cyl(.03,.03,3.2,-1.5,6.1,5,P.char);sph(1.1,-1.5,4.8,5,MT.cane(),1,1.25,1);cush(-2.2,-.8,3.7,4.1,4.3,5.7,P.terra);
 [[6.3,14.7,'globe',6.8],[15,4.4,'cane',6.6],[14.4,15,'cone',6.4],[16.2,15,'cone',6.4]].forEach(l=>ceilLight(l[0],l[1],l[3],l[2]));fan(6.3,5);
 G=Ww.g;ac(.2,.9,11,14.2,7.4);G=room;
 return {w:18,d:19,c:[7,0,9.5],r:34,th:-2.2,name:'Living, dining and kitchen',cap:'Flat A living (12×19), dining and kitchen. Fluted teak TV wall, terracotta lime-plaster accent wall, linen sofa, cane chairs, a reading corner by the balcony door, jaali screen at the entry, sage-green modular kitchen with zellige splash, and a cane swing on the balcony.'};}

/* ---------- Room 2: bedroom 1 (12×11, plan x 0-12, z 0-11) ---------- */
function bed1(){const wc=P.ivory;floor(0,12,0,11,MT.woodFloor(2,2));
 const Ww=wallSide('w',12,11,[['w',2,9]],wc),Wn=wallSide('n',12,11,[],wc),We=wallSide('e',12,11,[['d',4,6.5]],wc),Ws=wallSide('s',12,11,[['d',8.5,11.5]],wc);
 face(Wn,0,12,0,8.7,.02,MT.chikan(5,3.5));for(let x=2.4;x<9.6;x+=.4)face(Wn,x,x+.34,0,8.7,.16,TH.wood(),.02);cush(3.1,7.9,1.3,4.6,.18,.6,P.linen);
 box(3,8,0,1.2,.6,7.2,P.walnut);box(3.1,7.9,1.2,1.95,.7,7.1,'#FAF8F3');box(3.05,7.95,1.95,2.08,3.2,7.15,TH.bed);box(3.05,7.95,2.08,2.12,3.2,4,P.ivory);
 [[3.4,5.3],[5.7,7.6]].forEach(p=>cush(p[0],p[1],1.95,2.55,.8,2,P.ivory));cush(4.4,6.6,1.95,2.45,2,2.6,TH.throw);
 [[1.5,2.8],[8.2,9.5]].forEach(p=>{box(p[0],p[1],.3,2.1,.6,1.9,P.walnut);box(p[0],p[1],0,.3,.7,1.8,P.char);cyl(.04,.04,6,(p[0]+p[1])/2,3.5,1,'#222');});
 ceilLight(2.15,1.2,4.3,'globe');ceilLight(8.85,1.2,4.3,'globe');plant(2.2,1.35,.28,P.ivory);books(8.4,9.3,2.1,.8,1.5,true);
 box(3.6,7.4,0,1.5,7.6,8.7,P.walnut);box(3.65,7.35,1.5,1.6,7.65,8.65,MT.cane());box(2,9,0,.03,4,9.2,std('#ffffff',{map:tex('rug2',2,2)}));
 /* wardrobe: two-tone, cane shutters and brass pulls */G=Ws.g;box(.4,7.8,0,8.6,9,11,P.sand);for(let x=.4;x<7.7;x+=1.85){box(x+.05,x+1.8,.3,6.8,8.97,9,x>3?MT.cane():P.sand);box(x+.9,x+.96,3,4.6,8.9,8.97,MT.brass);}box(.4,7.8,6.85,6.95,8.96,9,P.walnut);G=room;
 /* dresser + round mirror */box(10.4,12,2.6,3.6,.6,3.6,P.walnut);box(10.4,12,0,2.6,.7,3.5,P.char);const mr=cyl(1,1,.08,11.95,5.2,2.1,MT.brass);mr.rotation.z=Math.PI/2;mr.position.set(11.92,5.2,2.1);
 cyl(.95,.95,.02,11.89,0,2.1,std('#D3DEE3',{metalness:.25,roughness:.08})).rotation.z=Math.PI/2;G.children[G.children.length-1].position.set(11.86,5.2,2.1);
 chair(1.6,7.9,TH.chair2,Math.PI*.8);curtain(.05,.3,1.2,2.2);curtain(.05,.3,8.8,9.8);box(.02,.3,8.5,8.6,1,10,P.char);
 G=We.g;ac(11.2,12,6.8,9.8,7.4);G=room;fan(6,5.5);
 return {w:12,d:11,c:[6,0,5.5],r:24,th:1.15,name:'Bedroom 1',cap:'Bedroom 1 (12×11) with its own toilet. Chikankari-motif wallpaper behind a fluted teak panel and linen headboard, indigo bedding, brass pendants instead of table lamps, cane-shutter wardrobe, dresser with round mirror and a reading chair by the window.'};}

/* ---------- Room 3: bedroom 2 / study (14×8'6", plan x 18-32, z 4-12.5) ---------- */
function bed2(){const wc=P.ivory;floor(0,14,0,8.5,MT.woodFloor(2.4,1.5));
 const Wn=wallSide('n',14,8.5,[['w',3,11]],wc),Ws=wallSide('s',14,8.5,[['d',1,3.5],['d',11.5,13.5]],wc),Ww=wallSide('w',14,8.5,[],wc),We=wallSide('e',14,8.5,[],wc);
 face(We,0,8.5,0,8.7,.03,std(P.sage,{roughness:.95}));/* arch niche headboard */face(We,1.8,6.7,0,6.2,.05,std('#7E937A',{roughness:.95}),.03);
 for(let k=0;k<10;k++){const a=Math.PI*k/9;face(We,4.25-2.45*Math.cos(a)-.25,4.25-2.45*Math.cos(a)+.25,6.2,6.2+2*Math.sin(a)+.05,.05,'#7E937A',.03);}
 box(8.2,13.9,0,1.1,1.6,6.9,P.teak);box(8.3,13.8,1.1,1.8,1.7,6.8,'#FAF8F3');box(8.25,11.6,1.8,1.92,1.65,6.85,P.terra);[[2,4],[4.4,6.4]].forEach(p=>cush(12.6,13.6,1.8,2.4,p[0],p[1],P.ivory));
 box(12.6,13.9,0,1.8,.4,1.4,P.walnut);cyl(.3,.4,1.2,13.25,1.8,.9,P.ivory);cyl(.5,.3,.5,13.25,3,.9,P.sand);
 /* study wall: desk under shelves, pinboard */box(.02,2,2.4,2.55,.5,5.5,MT.teak());[[.5,.6],[5.4,5.5]].forEach(z=>box(.02,2,0,2.4,z[0],z[1],P.walnut));box(.02,1.2,4.2,4.3,.5,5.5,P.walnut);box(.02,1.2,5.8,5.9,.5,5.5,P.walnut);
 books(.1,1.1,4.3,.6,3,false);books(.1,1.1,5.9,2,5.4,false);box(.02,.1,3.2,4,3.4,5.4,'#C7AE8A');box(.3,1.2,2.55,3.4,1,2.2,'#222');box(.35,1.15,2.6,3.35,1.05,2.15,'#4A6A8A');
 chair(2.6,3,P.indigo,-Math.PI/2);cyl(.2,.4,.08,1.3,2.55,4.6,P.char);cyl(.03,.03,1.4,1.3,2.6,4.6,P.brass);cyl(.3,.15,.35,1.5,3.9,4.6,P.brass);
 /* wardrobe niche next to walk-in door */box(4.4,10.8,0,.03,2.2,7.6,std('#ffffff',{map:tex('rug',1,1)}));plant(10.6,.8,.55,P.ivory);
 curtain(2.2,3,.05,.3,'#E5EDE2');curtain(11,11.8,.05,.3,'#E5EDE2');box(2.2,11.8,8.5,8.6,.02,.3,P.char);
 ceilLight(7,4.25,6.6,'cane');G=Ww.g;ac(.2,.9,5.6,8.4,7.4);G=room;
 return {w:14,d:8.5,c:[7,0,4.25],r:24,th:2.55,name:'Bedroom 2 / study',cap:'Bedroom 2 (14×8\'6") on the court, planned as a guest room and work-from-home study. Sage walls with an arched headboard niche, teak bed, wall desk with open shelves and pinboard, cane pendant, and a walk-in wardrobe through the door at the back.'};}

/* ---------- Room 4: toilet (6×7, plan x 12-18, z 0-7) ---------- */
function bath(){const wc='#EAE5DC';floor(0,6,0,7,std('#ffffff',{map:tex('tile',3,3.5),color:'#CFC8BC'}));
 const Ww=wallSide('w',6,7,[['d',4,6.5]],wc),We=wallSide('e',6,7,[['v',.75,2.75]],wc),Wn=wallSide('n',6,7,[],wc),Ws=wallSide('s',6,7,[],wc);
 [We,Wn,Ws].forEach(W=>face(W,0,W.hz?6:7,0,7,.04,std('#ffffff',{map:tex('marble',2,2),roughness:.25})));face(We,0,3.2,0,7,.04,TH.tile(3,6),.04);face(Wn,3,6,0,7,.04,TH.tile(3,6),.04);
 face(Ww,0,4,0,4,.04,TH.tile(4,4));
 /* shower: glass partition, rain shower, niche */box(3,3.05,0,6.8,0,3.2,MT.glass).castShadow=false;box(2.95,3.1,6.8,6.9,0,3.2,P.char);box(3,6,-.02,.04,0,3.2,'#BDB6AA');
 box(5,5.05,6.9,7.6,1.5,1.55,P.char);box(4.4,5.6,6.85,6.9,.95,2.15,P.char);box(5.92,5.96,3.6,4.8,.9,2,P.brass);box(3.4,5.6,4,5,.0,.04,std('#D8D2C8'));
 /* WC + vanity */box(5.2,5.96,.8,2.6,4.4,5.6,'#FBFBFB');sph(.55,5.15,1.75,5,'#FFFFFF',1.15,.45,1);box(5.75,5.96,2.6,6,4.4,5.6,P.walnut);
 box(.04,1.7,2.4,3,.3,2.9,TH.wood());box(.04,1.7,1.2,2.4,.4,2.8,P.walnut);cyl(.55,.4,.4,.9,3,1.6,'#FBFBFB');cyl(.03,.03,.6,.15,3,1.6,MT.brass);
 const m=cyl(.95,.95,.05,.08,5,1.6,MT.brass);m.rotation.z=Math.PI/2;m.position.set(.08,5,1.6);const mm=cyl(.9,.9,.02,.12,5,1.6,std('#D3DEE3',{metalness:.25,roughness:.08}));mm.rotation.z=Math.PI/2;mm.position.set(.12,5,1.6);
 G=Ww.g;box(.04,.9,7.2,8.2,5.2,6.6,'#FBFBF9');G=room;plant(.5,6.5,.35,P.ivory);box(1.2,1.3,5,5.1,6.9,7,MT.brass);box(1,2.4,4,4.1,6.85,6.95,MT.brass);box(1.2,2.2,3.2,4,6.88,6.95,P.terra);
 if(TH.grab){box(5.82,5.96,2.6,2.75,3.3,4.3,MT.chrome);box(5.82,5.96,2.6,3.6,3.3,3.42,MT.chrome);box(3.5,4.6,3.4,3.55,.04,.18,MT.chrome);box(3.1,3.25,3,5,.04,.18,MT.chrome);}
 ceilLight(3,3.5,7.2,'globe');
 return {w:6,d:7,c:[3,0,3.5],r:15,th:2.4,name:'Toilet',cap:'Toilet (6×7). Sage zellige-look tiles in the shower and behind the WC, marble-look tiles elsewhere, glass shower partition with rain shower and niche, wall-hung WC, teak vanity with vessel basin, round brass mirror and towel rail.'};}

/* ---------- Room 5: lobby and stairs (core, plan x 18-32, z 17.5-30) ---------- */
function rail(x,z1,y1,z2,y2,m){const L=Math.hypot(z2-z1,y2-y1),r=box(x-.09,x+.09,-.07,.07,-L/2,L/2,m||MT.teak());r.position.set(x,(y1+y2)/2,(z1+z2)/2);r.rotation.x=-Math.atan2(y2-y1,z2-z1);}
function wlamp(x1,x2,y,z1,z2){box(x1,x2,y,y+.6,z1,z2,std('#FFF3DF',{emissive:'#FFD08A',emissiveIntensity:0}));lamps.push([(x1+x2)/2,y+.6,(z1+z2)/2]);}
function plate(W,a,t){face(W,a,a+.7,5.2,5.9,.04,MT.brass);}
function lobby(ground){const wc=P.ivory,gran=std('#ffffff',{map:tex('marble',1,1),color:'#A39B92',roughness:.35});
 floor(0,14,0,6.5,MT.marble(3.5,1.6));floor(0,6,6.5,12.5,'#9AA3AD');floor(6,14,3.5,12.5,gran);
 [[.4,.6],[13.4,13.6]].forEach(x=>box(x[0],x[1],0,.01,.4,3.1,P.terra));box(.4,13.6,0,.01,.4,.6,P.terra);box(.4,13.6,0,.01,2.9,3.1,P.terra);
 const Wn=wallSide('n',14,12.5,ground?[['d',1.5,4],['d',9,11.5]]:[],wc),Ww=wallSide('w',14,12.5,ground?[['sd',3.5,6.5]]:[['d',.25,3.25]],wc),We=wallSide('e',14,12.5,[['d',.25,3.25]],wc),Ws=wallSide('s',14,12.5,[],wc);
 /* lift wall in terracotta tile, steel doors, brass indicator */box(0,6,0,HT,6.5,6.9,wc);box(0,6,0,HT,12.1,12.5,'#B9B2A8');box(.0,.4,0,HT,6.9,12.1,'#B9B2A8');box(5.6,6.25,0,HT,6.5,12.5,wc);
 box(0,1.5,0,8.7,6.42,6.5,MT.zellT(2,12));box(4.5,6,0,8.7,6.42,6.5,MT.zellT(2,12));box(1.5,4.5,7,8.7,6.42,6.5,MT.zellT(4,2.5));
 box(1.5,2.98,0,7,6.44,6.5,MT.chrome);box(3.02,4.5,0,7,6.44,6.5,MT.chrome);box(1.3,4.7,7,7.15,6.36,6.5,MT.brass);box(2.5,3.5,7.4,7.9,6.36,6.42,'#1E1E1E');box(4.8,5.1,3.6,4.4,6.36,6.42,MT.brass);
 /* stairs: granite treads, glass balustrade, teak handrail */
 for(let i=0;i<8;i++){const t=(i+1)*.625;box(10.25,14,0,t,3.5+i*.729,3.5+(i+1)*.729,gran);box(10.25,14,t-.03,t+.02,3.5+i*.729,3.5+i*.729+.12,P.char);
  const t2=5+(i+1)*.625;box(6.1,9.75,t2-.9,t2,9.33-(i+1)*.729,9.33-i*.729,gran);box(6.1,9.75,t2-.03,t2+.02,9.33-i*.729-.12,9.33-i*.729,P.char);
  box(10.2,10.26,t,t+3,3.5+i*.729,3.5+(i+1)*.729,MT.glass).castShadow=false;box(9.74,9.8,t2,Math.min(t2+3,9.4),9.33-(i+1)*.729,9.33-i*.729,MT.glass).castShadow=false;}
 box(6,14,4.4,5,9.33,12.5,gran);box(9.75,10.25,0,5,3.5,9.33,wc);rail(10.23,3.5,3,9.33,8);rail(9.77,9.33,8,7.7,9.4);
 face(Ws,6.3,13.7,0,.4,.05,P.walnut);wlamp(13.6,13.95,6.6,7,7.8);wlamp(13.6,13.95,2.4,5,5.8);
 /* 9 flat numbers and lamps by doors */
 if(ground){/* backlit jaali, letter boxes, bench, planters */
  face(Ww,.3,3.2,.5,8.4,.1,std('#FFE9C4',{emissive:'#FFC877',emissiveIntensity:0}));face(Ww,.15,3.35,.35,8.55,.12,MT.jaali(),.1);lamps.push([.6,4.5,1.75]);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){face(Wn,5.2+i*1.05,6.15+i*1.05,3.2+j*.8,3.9+j*.8,.5,P.walnut);face(Wn,5.3+i*1.05,6.05+i*1.05,3.45+j*.8,3.55+j*.8,.04,MT.brass,.5);}
  box(5.2,8.4,1.3,1.5,.4,1.6,MT.teak());[5.5,8.1].forEach(x=>box(x-.12,x+.12,0,1.3,.5,1.5,P.walnut));plant(5.1,5.8,.7);
  plate(We,3.4);box(13.2,13.6,0,.03,.6,2.9,std('#ffffff',{map:tex('rug2',1,2)}));plant(13.2,4.2,.5,P.ivory);
 }else{/* landing: Flat A and B doors with brass numbers, console, art */
  plate(Ww,3.4);plate(We,3.4);face(Ww,3.6,6.5,0,8.7,.03,std(P.terra,{roughness:.95}));frame(Ww,4.2,5.9,3.5,6.5,'art2');
  face(Wn,4.5,9.5,2.5,2.65,1.2,MT.teak());face(Wn,5,9,0,2.5,1,P.walnut);G=Wn.g;const mr=cyl(1.1,1.1,.05,7,5,.08,MT.brass);mr.rotation.x=Math.PI/2;mr.position.set(7,4.6,.06);G=room;
  plant(3.2,.9,.6);plant(12.8,.9,.6,P.indigo);box(.6,3.2,0,.03,.5,3,std('#ffffff',{map:tex('rug2',1,2)}));box(10.8,13.4,0,.03,.5,3,std('#ffffff',{map:tex('rug2',1,2)}));}
 ceilLight(3,2,6.8,'cone');ceilLight(10,1.8,6.8,'globe');
 return ground?{w:14,d:12.5,c:[7,0,6],r:30,th:-1.75,name:'Ground lobby',cap:'Ground-floor lobby and stairs. Entry through a glass door beside a backlit teak jaali panel, terracotta-tile cladding around the lift with brass trim, letter boxes for all 9 flats over a teak bench, marble-look floor with a terracotta inlay border, granite stairs with a glass balustrade and teak handrail, and motion-sensor wall lights. Meter and pump rooms open off the back wall; Flat G\u2019s door is on the right.'}
  :{w:14,d:12.5,c:[7,0,6],r:30,th:-1.75,name:'Floor landing',cap:'Typical floor landing (floors 1 to 4). Flat A\u2019s door on the left and Flat B\u2019s on the right, each with a brass flat number, terracotta accent wall with a framed print, teak console with a round brass mirror, planters and runner rugs, the terracotta-clad lift wall and the same granite and glass stairs.'};}
const lobby0=()=>lobby(true),lobby1=()=>lobby(false);

/* ---------- Room 6: terrace (whole roof, plan x 0-50, z 0-30) ---------- */
function bulb(x,y,z){sph(.14,x,y,z,std('#FFF3DF',{emissive:'#FFC877',emissiveIntensity:0}));}
function terrace(){const roof=std('#ffffff',{map:tex('tile',12.5,7.5),color:'#F4F1EA',roughness:.7}),cop=P.sand,par=P.ivory;
 floor(0,50,0,30,roof);
 /* voids: side court and two OTS shafts */box(18,32,-.14,.02,0,4,'#4A4541');box(12,15,-.14,.02,27,30,'#4A4541');box(35,38,-.14,.02,27,30,'#4A4541');
 [[12,15],[35,38]].forEach(x=>{for(let k=x[0]+.3;k<x[1];k+=.5)box(k,k+.06,.03,.1,27,30,P.char);});
 for(let i=0;i<14;i++)box(18+i+.05,19+i-.05,0,3.5,3.97,4.03,MT.glass).castShadow=false;box(18,32,3.5,3.62,3.9,4.1,P.char);[18,32].forEach(x=>{box(x-.05,x+.05,0,3.5,.1,4,MT.glass).castShadow=false;box(x-.1,x+.1,3.5,3.62,0,4,P.char);});
 /* parapets 3'-6" with coping, terracotta frame to the road */
 const pw=(x1,x2,z1,z2)=>{box(x1,x2,0,3.5,z1,z2,par);box(x1-.1,x2+.1,3.5,3.7,z1-.1,z2+.1,cop);};
 pw(0,50,-.4,0);pw(0,18,30,30.4);pw(32,50,30,30.4);pw(50,50.4,0,30);pw(-.4,0,0,30);
 box(-3.4,-.4,-.5,4.2,0,30,P.terra);box(-3.55,-3.4,1,3,10,20,'#F2E6CC');
 /* mumty with door, roof tanks, wall light */
 const mw=P.ivory;box(18,18.6,0,9.5,17.5,30.4,mw);box(31.4,32,0,9.5,17.5,30.4,mw);box(18,32,0,9.5,29.8,30.4,mw);box(18,25,0,9.5,17.2,17.8,mw);box(28,32,0,9.5,17.2,17.8,mw);box(25,28,7,9.5,17.2,17.8,mw);
 box(25.05,27.95,0,7,17.3,17.45,MT.teak());box(27.4,27.5,3,3.8,17.15,17.3,MT.brass);box(17.6,32.4,9.5,10,16.9,30.6,'#E9E2D6');box(17.9,32.1,0,.8,17,17.2,P.terra);
 cyl(2.4,2.4,4,21,10,26.6,'#2E2E2E');cyl(2.4,2.4,4,28.6,10,26.6,'#2E2E2E');cyl(.1,.1,10,23.6,0,29.6,'#888');box(28.4,29,7.6,8.2,16.9,17.2,std('#FFF3DF',{emissive:'#FFC877',emissiveIntensity:0}));lamps.push([28.7,7.4,16.4]);
 /* pergola sit-out: teak posts and slats, deck, outdoor sofa, swing, string lights */
 floor(1.5,11.5,13,28.5,MT.woodFloor(2,3));
 [[1.5,13],[1.5,28.5],[11.5,13],[11.5,28.5]].forEach(p=>box(p[0]-.3,p[0]+.3,0,8.4,p[1]-.3,p[1]+.3,MT.teak()));[1.5,11.5].forEach(x=>box(x-.25,x+.25,8,8.5,12.6,28.9,P.walnut));
 for(let z=13;z<=28.6;z+=1.2)box(1,12,8.5,8.85,z,z+.35,MT.teak());
 for(let z=13.6;z<28.5;z+=2.4)for(let x=2.2;x<11.2;x+=1.3)bulb(x,8.05-.25*Math.sin((x-1.5)/10*Math.PI),z);lamps.push([4.5,7,17],[8.5,7,24.5]);
 sofa(1.9,4.7,15,24,P.linen);box(5,9.6,0,.03,15.2,23.8,std('#ffffff',{map:tex('rug',1,1)}));cyl(1.2,1.2,.12,6.8,1.3,19.5,MT.teak());cyl(.25,.4,1.3,6.8,0,19.5,P.walnut);cyl(.3,.25,.5,6.8,1.42,19.5,P.terra);
 chair(9.6,17,P.terra,Math.PI/2);chair(9.6,22,P.indigo,Math.PI/2);
 [[5.6,27.6],[9.2,27.6]].forEach(p=>{box(p[0]-.03,p[0]+.03,2,8.5,p[1]-.03,p[1]+.03,P.char);});box(5.2,9.6,1.6,2,26.5,28,MT.teak());box(5.2,9.6,2,3.6,27.8,28,MT.teak());cush(5.4,9.4,2,2.4,26.6,27.8,P.terra);
 plant(1.6,12.4,.8);plant(11.4,12.4,.8,P.indigo);plant(11.4,29,.7);
 /* planter troughs along the road parapet */box(.2,1.3,0,1.4,1.5,11.8,P.walnut);for(let z=2;z<11.6;z+=.9)sph(.5,.75,1.8,z,z%1.8<.9?'#6A9A52':'#C26A4A',1,.8,1);
 /* drying area: steel posts and lines, a few clothes */
 [[2,2.6],[2,9.6],[11,2.6],[11,9.6]].forEach(p=>box(p[0]-.08,p[0]+.08,0,5.4,p[1]-.08,p[1]+.08,MT.chrome));[3,4.6,6.2,7.8,9.4].forEach(z=>box(2,11,5.2,5.24,z-.02,z+.02,'#666'));
 [[3,3,P.indigo],[4.6,6.2,'#F2EFE8'],[6.6,4.6,P.terra],[8.6,7.8,P.sage],[5,9.4,'#D2A54E']].forEach(c=>box(c[0],c[0]+1.4,2.8,5.2,c[1]-.03,c[1]+.03,c[2]));
 /* open lawn for yoga and kids between court and mumty */
 box(19.5,30.5,0,.06,6,15.5,std('#7FA25A',{roughness:1}));[[21,10],[25,10]].forEach(p=>{box(p[0],p[0]+2.3,0,.9,p[1],p[1]+5.6,MT.teak());box(p[0],p[0]+2.3,.9,2.6,p[1]+4.6,p[1]+5.6,MT.teak());cush(p[0]+.1,p[0]+2.2,.9,1.2,p[1]+.1,p[1]+4.6,'#F2EFE8');});
 box(27.5,30,0,.04,7,13,P.indigo);[[19.2,5.6],[30.8,5.6],[19.2,15.9],[30.8,15.9]].forEach(p=>{cyl(.2,.2,2.4,p[0],0,p[1],P.char);bulb(p[0],2.5,p[1]);});lamps.push([25,3,11]);
 /* kitchen garden beds */[[33.5,5],[33.5,11]].forEach(b=>{box(b[0],b[0]+4,0,1.5,b[1],b[1]+5,P.walnut);box(b[0]+.15,b[0]+3.85,1.5,1.55,b[1]+.15,b[1]+4.85,'#5A4030');for(let i=0;i<4;i++)for(let j=0;j<3;j++)sph(.32+rnd()*.15,b[0]+.6+j*1.3,1.75,b[1]+.6+i*1.2,j===1?'#4E8A3C':'#6FA34F',1,.8,1);});
 plant(34,17,.7);plant(37,17,.6,P.ivory);
 /* solar PV on steel frames */[1.5,9.5,17.5].forEach(z=>{const pv=box(39,49,2,2.15,z,z+6,std('#1F3550',{roughness:.25,metalness:.4}));pv.rotation.x=-.3;[[39.3,z+.5],[48.7,z+.5],[39.3,z+5.5],[48.7,z+5.5]].forEach(p=>box(p[0]-.1,p[0]+.1,0,p[1]<z+3?3:1.2,p[1]-.1,p[1]+.1,MT.chrome));});
 [[1,1],[1,29],[49,1],[49,29]].forEach(p=>cyl(.2,.2,.4,p[0],0,p[1],'#777'));
 return {w:50,d:30,c:[24,0,15],r:62,th:-2.35,name:'Terrace',cap:'Terrace (about 1,500 sq ft) as a shared roof garden. Teak pergola sit-out with deck floor, outdoor sofa, cane chairs, a hanging swing and string lights; planters along the road parapet; a drying area with steel lines; an open lawn mat with loungers for yoga and kids; raised kitchen-garden beds; 3 kW solar panels; the mumty with stair door and two 2,000 L water tanks. Glass railings guard the side court, and grilles cover the two OTS shafts.'};}

/* ---------- Room 7: stilt parking, entry path and front yard (plan x -7 to 32, z 0-30) ---------- */
function pcar(x,z,c){const g=new THREE.Group(),gg=G;G=g;const paint=std(c,{roughness:.3,metalness:.35});
 box(.2,13.8,1,3,0,6,paint);box(.4,13.6,.75,1.1,.15,5.85,P.char);box(3.4,10.3,3,4.75,.45,5.55,std('#26323C',{roughness:.1,metalness:.3}));box(3.9,9.8,4.75,4.95,.6,5.4,paint);
 [[2.7,.1],[11.3,.1],[2.7,5.9],[11.3,5.9]].forEach(p=>{const w=cyl(1.05,1.05,.7,0,0,0,'#1C1C1C');w.rotation.x=Math.PI/2;w.position.set(p[0],1.05,p[1]);const h=cyl(.55,.55,.72,0,0,0,MT.chrome);h.rotation.x=Math.PI/2;h.position.set(p[0],1.05,p[1]);});
 [.7,4.3].forEach(z=>{box(13.75,13.85,2.2,2.6,z,z+1,std('#FFFFFF',{emissive:'#FFF6DD',emissiveIntensity:0}));box(.15,.25,2.2,2.6,z,z+1,std('#B3261E',{emissive:'#B3261E',emissiveIntensity:0}));});
 G=gg;g.position.set(x,0,z);G.add(g);}
function scooter(x,z,c){[z+.9,z+4.1].forEach(zz=>{const w=cyl(.6,.6,.3,0,0,0,'#1C1C1C');w.rotation.z=Math.PI/2;w.position.set(x,.6,zz);});
 box(x-.45,x+.45,.7,1.8,z+.9,z+3.2,c);box(x-.38,x+.38,.55,.8,z+2.2,z+3.4,P.char);box(x-.45,x+.45,.6,3,z+3.4,z+3.9,c);box(x-.4,x+.4,1.8,2.1,z+1,z+2.9,P.char);
 box(x-.9,x+.9,3.05,3.15,z+3.8,z+3.95,P.char);box(x-.2,x+.2,2.5,2.8,z+3.88,z+3.98,std('#FFFFFF',{emissive:'#FFF6DD',emissiveIntensity:0}));}
function tree(x,z,s){cyl(.25*s,.35*s,4*s,x,0,z,P.walnut);[[0,5,0,1.6],[1,4.4,.6,1.2],[-1,4.5,-.5,1.2],[.3,5.6,-.8,1.1]].forEach(l=>sph(l[3]*s,x+l[0]*s,l[1]*s,z+l[2]*s,'#5E8E44',1.1,.85,1.1));sph(.25*s,x+.6*s,5.9*s,z+.4*s,'#F5E6C8');sph(.25*s,x-.8*s,5.2*s,z-.6*s,'#F5E6C8');}
function parking(){const pave=std('#ffffff',{map:tex('tile',20,15),color:'#B7B2AA',roughness:.85}),stone=std('#ffffff',{map:tex('marble',4,4),color:'#CDBFA8',roughness:.6}),
  drive=std('#ffffff',{map:tex('tile',3,5),color:'#A99A88',roughness:.9}),line=std('#F4F1EA'),wall=P.ivory;
 floor(0,32,0,30,pave);floor(0,18,21,30,stone);box(18,32,-.15,.02,0,4,'#CFC6B8');
 /* front yard: ramp to the gate, sump cover, steps on the entry path */
 const rp=box(-7,0,-.15,0,1,13,drive);rp.position.set(-3.5,-.45,7);rp.rotation.z=Math.atan2(.75,7);rp.castShadow=false;
 box(-7,0,-.95,-.75,0,1,drive);box(-7,0,-.95,-.75,13,30,stone);box(-1.6,0,-.75,-.38,21.2,29.6,stone);box(-.8,0,-.38,0,21.2,29.6,stone);box(-6,-1,-.75,-.7,13.5,18.5,MT.chrome);
 /* bay markings, numbers as brass plates, wheel stops */
 [[1,1,17,10],[1,12,17,20.5]].forEach(b=>{box(b[0],b[2],.01,.03,b[1],b[1]+.2,line);box(b[0],b[2],.01,.03,b[3]-.2,b[3],line);box(b[2]-.2,b[2],.01,.03,b[1],b[3],line);box(15.4,16,0,.35,b[1]+1.2,b[1]+2.8,'#E0B23A');box(15.4,16,0,.35,b[3]-2.8,b[3]-1.2,'#E0B23A');});
 for(let i=0;i<=5;i++)[[4.6,7.8],[8.8,12]].forEach(r=>box(18.6+i*2.56,18.75+i*2.56,.01,.03,r[0],r[1],line));
 /* columns: terracotta tile to 4 ft, hazard corner guards */
 [0,12,18,32].forEach(x=>[0,11,22,30].forEach(z=>{const a=Math.min(Math.max(x-.4,0),31.2),b=Math.min(Math.max(z-.65,0),28.7);box(a,a+.8,0,9.5,b,b+1.3,wall);box(a-.04,a+.84,0,4,b-.04,b+1.34,MT.zellT(1,4));
  for(let k=0;k<3;k++)box(a-.06,a+.86,k*.5,k*.5+.5,b-.06,b+1.36,k%2?'#2A2A2A':'#E0B23A');box(a-.05,a+.85,4,4.1,b-.05,b+1.35,MT.brass);}));
 /* service block: green wall toward the cars, terracotta face toward the two-wheelers, glass lobby door */
 box(18,18.4,0,9.5,12.5,21,wall);box(18,18.4,7,9.5,21,24,wall);box(18,18.4,0,9.5,24,30,wall);box(18.1,18.3,0,7,21,24,MT.glass).castShadow=false;box(18,18.4,6.9,7.1,20.9,24.1,P.walnut);
 box(18,32,0,9.5,12.5,12.9,wall);box(32,32.4,0,9.5,0,30,wall);box(17.9,18,.4,8.4,13,20.6,'#4E6E3C');for(let y=.9;y<8.2;y+=.75)for(let z=13.4;z<20.4;z+=.7)sph(.42,17.85,y,z+(y*3%1)*.3,(y*7+z)%3<1?'#7FAF5A':(y*7+z)%3<2?'#5E8E44':'#4A7A36',.6,1,1);
 box(18.4,31.6,0,9.5,12.42,12.5,MT.zellT(6,4));box(29.5,30.6,3.2,5,12.32,12.42,'#F4F4F2');box(29.8,30.3,4.4,4.6,12.3,12.33,std('#5FD07A',{emissive:'#36C060',emissiveIntensity:.6}));
 box(13.2,14.2,3.2,5,10.95,11,'#F4F4F2');box(13.5,13.9,4.4,4.6,10.93,10.96,std('#5FD07A',{emissive:'#36C060',emissiveIntensity:.6}));
 /* court: pebbles and plants under the open sky */plant(20,2,.8);plant(30,2,.8,P.indigo);tree(25,2,.55);for(let x=21.5;x<29;x+=1.4)sph(.4,x,.3,1,'#6FA34F',1,.7,1);
 /* entry path: planters, bollards, bench */box(1,16,0,1.2,29,29.9,P.walnut);for(let x=1.5;x<16;x+=1)sph(.55,x,1.5,29.45,x%2<1?'#6A9A52':'#5E8E44',1,.8,1);
 box(1,16,0,.9,20.7,21.2,P.walnut);for(let x=1.5;x<16;x+=1.5)sph(.4,x,1.1,20.95,'#6FA34F',1,.8,1);
 [[4,22],[10,22],[16,22]].forEach(p=>{cyl(.22,.22,2.4,p[0],0,p[1],P.char);bulb(p[0],2.5,p[1]);});lamps.push([10,3,23]);box(8,13,1.3,1.5,27.6,28.8,MT.teak());[8.4,12.6].forEach(x=>box(x-.12,x+.12,0,1.3,27.7,28.7,P.walnut));
 /* boundary walls, gate, wicket, name plate, tree and hedge */
 const bw=(x1,x2,z1,z2)=>{box(x1,x2,-.95,4.25,z1,z2,wall);box(x1-.08,x2+.08,4.25,4.5,z1-.08,z2+.08,P.terra);};
 bw(-7,32,-.5,0);bw(-7,18,30,30.5);bw(-7.4,-7,13,24.5);bw(-7.4,-7,28.5,30.5);bw(-7.4,-7,-.5,1);
 [[.25],[13.25]].forEach(z=>{box(-7.6,-6.8,-.95,5.4,z[0]-.5,z[0]+.5,P.terra);box(-7.5,-6.9,5.4,5.9,z[0]-.3,z[0]+.3,std('#FFF3DF',{emissive:'#FFC877',emissiveIntensity:0}));});lamps.push([-8,5.4,.25],[-8,5.4,13.25]);
 const gj=std('#2B2B2B',{map:tex('jaali',2,2),alphaTest:.5,side:THREE.DoubleSide,metalness:.4,roughness:.5});
 [[1,6.95],[7.05,13]].forEach(l=>{box(-7.12,-6.98,-.7,4.3,l[0],l[1],gj);box(-7.15,-6.95,-.75,-.55,l[0],l[1],P.char);box(-7.15,-6.95,4.2,4.4,l[0],l[1],P.char);[l[0],l[1]-.15].forEach(z=>box(-7.15,-6.95,-.75,4.4,z,z+.15,P.char));});
 box(-7.12,-6.98,-.7,4.3,24.5,28.5,gj);box(-7.15,-6.95,4.2,4.4,24.5,28.5,P.char);
 box(-7.55,-7.42,1.2,2.8,16,21.5,'#F2E6CC');box(-7.6,-7.55,1.7,2.3,16.6,20.9,MT.brass);box(-7.6,-7.55,1.45,1.55,16.6,20.9,P.walnut);
 box(-6.8,-5.6,-.75,.4,13.6,24.2,P.walnut);for(let z=14.1;z<24;z+=.9)sph(.6,-6.2,.7,z,'#5E8E44',1,.9,1);
 const tg0=new THREE.Group(),gg=G;G=tg0;tree(0,0,1);G=gg;tg0.position.set(-3.4,-.75,20);G.add(tg0);
 box(.1,.7,8.6,9.1,.2,.7,'#F4F4F2');box(.1,.2,8.7,9,.7,.95,'#222');
 /* cars and two-wheelers */pcar(2,2,'#8E2F2F');pcar(2,13.4,'#E7E5E0');
 const sc=['#3E5675','#C26A4A','#2F2F2F','#E7E5E0','#8FA48A'];for(let i=0;i<5;i++){scooter(19.9+i*2.56,4.7,sc[i]);if(i!==2)scooter(19.9+i*2.56,8.6,sc[(i+2)%5]);}
  return {w:39,d:30,c:[11,0,15],r:52,th:-2.45,name:'Stilt parking',cap:'Ground floor: stilt parking, entry path and front yard. Two numbered car bays with wheel stops and an EV charging point, ten two-wheeler bays with a second charger, columns clad in terracotta tile to 4 ft with hazard corner guards, a vertical green wall facing the cars, terracotta tile on the service block, pebbles and plants in the open court, a stone entry path with planters, bollard lights and a bench to the glass lobby door, and at the road a black powder-coated gate and wicket with jaali panels, lit pillars, a name plate, a hedge and a flowering tree.'};}

/* ---------- Room 8: meter room (6×5) and pump room (8×5), plan x 18-32, z 12.5-17.5 ---------- */
function hpipe(x1,x2,y,z,r,c){const m=cyl(r,r,x2-x1,0,0,0,c||'#9AA3AD');m.rotation.z=Math.PI/2;m.position.set((x1+x2)/2,y,z);return m;}
function wheel(x,y,z){const t=new THREE.Mesh(new THREE.TorusGeometry(.32,.06,8,20),std('#C0392B'));t.position.set(x,y,z);t.rotation.x=Math.PI/2;G.add(t);}
function service(){const wc='#EEEBE5',gray='#8C9399',led=c=>std(c,{emissive:c,emissiveIntensity:.8});
 floor(0,6,0,5,std('#ffffff',{map:tex('marble',2,2),color:'#A7A39C',roughness:.6}));floor(6,14,0,5,std('#ffffff',{map:tex('tile',4,2.5),color:'#B9C3C8',roughness:.9}));
 const Wn=wallSide('n',14,5,[['v',1.8,4],['v',9,11.5]],wc),Ws=wallSide('s',14,5,[['d',1.5,4],['d',9,11.5]],wc),Ww=wallSide('w',14,5,[],wc),We=wallSide('e',14,5,[],wc);
 box(5.8,6.2,0,HT,0,5,wc);
 /* meter room: 9 prepaid meters + common meter, main panel, inverter and batteries, fibre rack */
 face(Wn,.4,5.4,2.8,7.6,.08,'#D9D6D0');face(Wn,.4,5.4,2.8,7.6,.04,MT.glass,.5);
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){if(j===3&&i!==1)continue;const x=.8+i*1.6,y=3.1+j*1.1;face(Wn,x,x+1.1,y,y+.85,.3,'#F7F7F5',.08);face(Wn,x+.2,x+.9,y+.45,y+.7,.04,'#20302A',.38);face(Wn,x+.85,x+.97,y+.15,y+.27,.04,led('#3DDC6A'),.38);face(Wn,x+.2,x+.6,y+.12,y+.22,.03,MT.brass,.38);}
 face(Ww,.5,3.4,1.8,6.6,.7,gray);face(Ww,1.9,2,1.9,6.5,.02,'#5E656A',.7);face(Ww,2.6,2.75,3.8,4.6,.06,'#C0392B',.7);face(Ww,.8,1.4,5.8,6.2,.03,led('#F0C040'),.7);
 face(Ww,3.9,4.6,4.6,5.3,.03,'#F2C230');face(Ww,4.05,4.45,4.8,5,.04,'#222',.03);
 for(let k=0;k<2;k++)box(4.3,5.6,0,1.4,.7+k*1.1,1.6+k*1.1,k?'#2E2E2E':'#3A3A3A');[1.15,2.25].forEach(z=>{box(4.6,4.8,1.4,1.5,z-.1,z+.1,'#C0392B');box(5.1,5.3,1.4,1.5,z-.1,z+.1,'#222');});
 box(5.3,5.8,2.8,4.6,2.8,4.4,'#E8E6E1');box(5.28,5.3,3.9,4.2,3.2,3.8,'#20302A');box(5.28,5.3,3.4,3.5,3.2,3.4,led('#3DDC6A'));
 box(5.3,5.8,5,6.8,.6,2.2,'#1E1E1E');for(let k=0;k<3;k++)box(5.28,5.3,5.3+k*.45,5.5+k*.45,.75,2.05,k===1?led('#4FA3E0'):'#333');
 box(0,5.8,8.1,8.25,.05,.9,'#9AA3AD');[1.2,2.8,4.4].forEach(x=>box(x,x+.12,7.6,8.1,.15,.27,'#9AA3AD'));box(.05,.9,8.1,8.25,.9,5,'#9AA3AD');
 box(1,4.8,0,.03,1.4,3,'#1E1E1E');cyl(.28,.28,1.8,.6,0,4.4,'#C0392B');box(.55,.65,1.8,2.2,4.3,4.5,'#222');
 /* pump room: twin pumps on a plinth, valves, gauge, pressure tank, filter, starter panel */
 face(Wn,6.2,14,0,4,.03,MT.tile(4,2));face(We,0,5,0,4,.03,MT.tile(2.5,2));box(6.2,6.24,0,4,0,5,MT.tile(2.5,2));
 box(7,12.6,0,.5,.5,3,'#A9A49C');
 [8,10.8].forEach((x,i)=>{box(x-.2,x+1.9,.5,.7,1,2.2,'#3A3A3A');hpipe(x,x+1.3,1.3,1.6,.55,'#2F5D9A');hpipe(x-.15,x+.05,1.3,1.6,.42,'#2A4F80');const c=sph(.55,x+1.6,1.3,1.6,'#7D858A');
  cyl(.16,.16,6.9,x+1.6,1.6,1.6,'#9AA3AD');wheel(x+1.6,3.6,1.6);const gq=cyl(.22,.22,.08,x+1.6,4.6,1.84,'#F7F7F5');gq.rotation.x=Math.PI/2;gq.position.set(x+1.6,4.6,1.9);
  box(x+1.4,x+1.8,1.1,1.5,0,1.6,'#9AA3AD');wheel(x+1.6,1.3,.9);});
 hpipe(9.2,14,8.5,1.6,.18);cyl(.18,.18,1.2,13.6,8.5,1.6,'#9AA3AD');box(7.2,12.6,.5,.5,0,.05,'#9AA3AD');
 cyl(.9,.9,3.2,13,0,3.9,'#2F5D9A');sph(.9,13,3.2,3.9,'#2F5D9A',1,.5,1);hpipe(12.1,13,1.2,3.9,.12);cyl(.5,.5,3,6.95,0,4.3,'#E8E8E8');sph(.5,6.95,3,4.3,'#E8E8E8',1,.4,1);
 face(Wn,12.3,13.9,3.4,6.2,.5,gray,.03);face(Wn,12.6,12.85,5.5,5.75,.03,led('#3DDC6A'),.53);face(Wn,13.05,13.3,5.5,5.75,.03,led('#E04A3A'),.53);face(Wn,12.6,13.6,4,4.9,.03,'#5E656A',.53);
 box(8.2,8.6,0,.03,3.6,4,MT.chrome);cyl(.28,.28,1.8,8.8,0,4.5,'#C0392B');box(8.75,8.85,1.8,2.2,4.4,4.6,'#222');face(We,2.8,3.5,5,5.7,.03,'#F2C230');
 [[3,'#FFFFFF'],[10.5,'#FFFFFF']].forEach(b=>{face(Wn,b[0]-1.4,b[0]+1.4,8.35,8.55,.25,std('#FFFFFF',{emissive:'#FFF6E6',emissiveIntensity:0}));lamps.push([b[0],7.8,1.2]);});
 return {w:14,d:5,c:[7,0,2.5],r:22,th:1.35,name:'Meter and pump rooms',cap:'Meter room (6×5, left) and pump room (8×5, right), off the ground lobby. Meter room: prepaid meters for all 9 flats plus a common meter in a glazed cabinet, the 3-phase main panel, inverter and batteries for the lift and common lights, the fibre internet rack, an overhead cable tray, a rubber mat, warning sign and fire extinguisher. Pump room: twin pumps (duty and standby) on a raised plinth with valves and pressure gauges, a pressure tank, a water filter, the pump starter panel, white wall tiles to 4 ft, anti-skid floor with a drain, and high louvred vents in both rooms.'};}

/* ---------- Room 9: mumty, the stair room on the terrace (plan x 18-32, z 17.5-30) ---------- */
function mumty(){const wc=P.ivory,gran=std('#ffffff',{map:tex('marble',1,1),color:'#A39B92',roughness:.35}),gray='#8C9399',led=c=>std(c,{emissive:c,emissiveIntensity:.8});
 floor(0,14,0,3.5,gran);floor(0,6,3.5,6.5,gran);box(6,14,-10.65,-10.5,0,12.5,gran);
 const Wn=wallSide('n',14,12.5,[['d',7,10]],wc),Ws=wallSide('s',14,12.5,[['w',8,12]],wc),Ww=wallSide('w',14,12.5,[],wc),We=wallSide('e',14,12.5,[['v',7,9]],wc);
 /* stairwell below: last flight arriving from the 4th floor, mid landing, walls down to the 4th floor */
 G=We.g;box(14,14.4,-10.5,0,3.5,12.5,wc);G=Ws.g;box(6,14.4,-10.5,0,12.5,12.9,wc);G=room;box(5.6,6,-10.5,0,6.5,12.5,wc);box(6,14,-.5,0,3.3,3.5,'#D6D0C6');
 for(let i=0;i<8;i++){const t=-10+(i+1)*.625;box(10.25,14,t-.9,t,3.5+i*.729,3.5+(i+1)*.729,gran);box(10.25,14,t-.03,t+.02,3.5+i*.729,3.5+i*.729+.12,P.char);
  const t2=-5+(i+1)*.625;box(6.1,9.75,t2-.9,t2,9.33-(i+1)*.729,9.33-i*.729,gran);box(6.1,9.75,t2-.03,t2+.02,9.33-i*.729-.12,9.33-i*.729,P.char);
  box(9.74,9.8,t2,t2+3,9.33-(i+1)*.729,9.33-i*.729,MT.glass).castShadow=false;}
 box(6,14,-5.6,-5,9.33,12.5,gran);box(9.75,10.25,-10,-5,3.5,9.33,wc);rail(9.77,9.33,-2,3.5,3);
 box(10.25,14,0,3.5,3.47,3.53,MT.glass).castShadow=false;box(10.2,14,3.5,3.62,3.42,3.58,MT.teak());[10.3,13.9].forEach(x=>box(x-.05,x+.05,0,3.5,3.45,3.55,P.char));
 /* lift overrun (machine-room-less lift) with controller cabinet */
 box(0,6,0,HT,6.5,6.9,wc);box(0,6,0,HT,12.1,12.5,'#B9B2A8');box(5.6,6,0,HT,6.5,12.5,wc);
 box(2.9,4.6,2.4,6.6,6.0,6.5,gray);box(3.72,3.78,2.5,6.5,5.98,6,'#5E656A');box(3.1,3.4,6,6.3,5.97,6,led('#3DDC6A'));box(3.5,3.8,6,6.3,5.97,6,led('#F0C040'));box(1.1,2.3,4.6,5.2,6.42,6.5,'#F2C230');
 const hr=new THREE.Mesh(new THREE.TorusGeometry(.55,.16,10,24),std('#3E8E4A'));hr.position.set(1.4,3,6.3);G.add(hr);box(1.3,1.5,2.4,3.6,6.4,6.5,P.char);
 /* water distribution: down-takes from the roof tanks, header with a valve for each of the 9 flats + common */
 [[.5],[1.4]].forEach(z=>cyl(.17,.17,4.4,.35,5.1,z[0],'#9AA3AD'));const hd=cyl(.16,.16,5.4,0,0,0,'#9AA3AD');hd.rotation.x=Math.PI/2;hd.position.set(.55,5,3.05);
 for(let i=0;i<10;i++){const z=.6+i*.54;cyl(.08,.08,5,.55,0,z,'#9AA3AD');const w=new THREE.Mesh(new THREE.TorusGeometry(.17,.04,6,16),std(i===9?'#3E5675':'#C0392B'));w.position.set(.8,3.2,z);w.rotation.y=Math.PI/2;G.add(w);box(.42,.46,2.2,2.5,z-.18,z+.18,MT.brass);}
 /* solar inverter and DC box, utility cabinet, cat ladder to the tank roof, extinguisher */
 face(Wn,.6,2.8,3.4,5.8,.55,'#E8E6E1');face(Wn,1,2.3,4.9,5.4,.03,'#20302A',.55);face(Wn,1,1.3,4.2,4.4,.03,led('#3DDC6A'),.55);face(Wn,3.2,4.4,3.6,4.8,.4,gray);box(3.7,3.9,4.8,HT,.05,.25,'#9AA3AD');box(1.6,1.8,5.8,HT,.05,.25,'#9AA3AD');
 face(Wn,10.6,13.2,0,6.8,1.5,'#D8C3A5');face(Wn,11.88,11.92,.2,6.6,.03,P.walnut,1.5);[11.6,12.2].forEach(x=>face(Wn,x,x+.06,3,4.2,.05,MT.brass,1.5));
 [2.6,3.4].forEach(z=>box(13.55,13.65,0,HT,z,z+.08,MT.chrome));for(let y=.8;y<HT;y+=1)box(13.55,13.65,y,y+.07,2.6,3.48,MT.chrome);
 box(12.2,14,9.3,9.5,1.8,4.2,'#D6D0C6');box(12.6,13.9,9.5,9.6,2.2,3.8,gray);
 cyl(.28,.28,1.8,5.3,0,1.2,'#C0392B');box(5.25,5.35,1.8,2.2,1.1,1.3,'#222');box(.6,5.6,0,.02,.6,2.8,'#1E1E1E');plant(9.5,1,.55,P.terra);
 face(Wn,0,14,0,.35,.04,P.walnut);face(Ww,0,6.5,0,.35,.04,P.walnut);
 ceilLight(4,2,7,'globe');face(We,4,4.6,6.2,6.8,.25,std('#FFF3DF',{emissive:'#FFD08A',emissiveIntensity:0}));lamps.push([13.6,6.5,4.3]);
 return {w:14,d:12.5,c:[7,0,5.5],r:32,th:.5,name:'Mumty',cap:'Mumty, the stair room on the terrace. The last flight arrives from the 4th floor through a glass-railed stairwell with a teak handrail. Inside: the overrun of the machine-room-less lift with its controller cabinet, down-take pipes from the two roof tanks feeding a header with a labelled valve for each of the 9 flats plus a common line, the solar inverter and DC box, a utility cabinet for terrace and garden tools, a hose reel, a steel ladder to a locked hatch for the tank roof, a fire extinguisher, a high vent and a window over the stairwell. The teak door opens onto the terrace.'};}

/* ---------- Room 10: walk-in wardrobe off bedroom 2 (3×5, plan x 29-32, z 12.5-17.5) ---------- */
function walkin(){const wc=P.ivory,carc=std('#ffffff',{map:tex('wood',.3,.3),color:'#FFF4E2',roughness:.6}),strip=()=>std('#FFF3DF',{emissive:'#FFD08A',emissiveIntensity:0});
 floor(0,3,0,5,MT.woodFloor(.8,1.2));box(1.15,2.85,0,.02,.3,4.2,std('#ffffff',{map:tex('rug2',1,2)}));
 const Wn=wallSide('n',3,5,[['d',.5,2.5]],wc),Ws=wallSide('s',3,5,[],wc),Ww=wallSide('w',3,5,[],wc),We=wallSide('e',3,5,[],wc);
 /* back wall: double hanging, loft with suitcases, LED strips */
 box(0,3,0,.3,3.2,5,P.walnut);box(0,.08,0,8.6,3.2,5,carc);box(2.92,3,0,8.6,3.2,5,carc);box(0,3,8.3,8.4,3.2,5,carc);box(0,3,4.3,4.4,3.2,5,carc);
 box(.05,2.95,4.3,4.32,3.25,3.3,strip());box(.05,2.95,8.28,8.3,3.25,3.3,strip());
 [[3.9],[7.9]].forEach(y=>box(.08,2.92,y[0],y[0]+.07,4.05,4.12,MT.brass));
 const cl=['#F2EFE8',P.indigo,'#EFE8DC',P.terra,P.sage,'#F7F5F0',P.char,'#D2A54E','#E9E2D6',P.indigo];
 cl.forEach((c,i)=>{const x=.2+i*.27;box(x,x+.05,1.3+(i%3)*.3,3.85,3.4,4.8,c);box(x-.01,x+.06,3.75,3.9,3.9,4.25,'#B9B2A8');});
 cl.slice(0,8).forEach((c,i)=>{const x=.25+i*.33;box(x,x+.06,5.2+(i%2)*.4,7.85,3.45,4.75,cl[(i+3)%10]);box(x-.01,x+.07,7.75,7.9,3.9,4.25,'#B9B2A8');});
 box(.3,1.6,8.4,9.3,3.4,4.9,P.terra);box(1.7,2.8,8.4,9.1,3.4,4.9,P.indigo);box(.8,1.1,9.3,9.36,3.9,4.4,P.char);
 /* side wall: drawers, shoe racks, open shelves with folded stacks */
 box(0,.08,0,8.6,.3,3.2,carc);box(0,1.1,0,8.6,.3,.38,carc);box(0,1.1,0,2.3,.3,3.2,carc);
 for(let k=0;k<3;k++){box(1.1,1.12,.1+k*.72,.78+k*.72,.35,3.15,std('#E9DCC8'));box(1.12,1.15,.4+k*.72,.48+k*.72,1.45,2.05,MT.brass);}
 [2.3,2.9,3.5].forEach((y,i)=>{box(.08,1.1,y,y+.05,.3,3.2,carc);for(let z=.45;z<3;z+=.55)box(.35+(i%2)*.1,.95,y+.05,y+.4,z,z+.4,[P.walnut,'#2A2A2A','#C79A6E',P.terra][(Math.round(z*10)+i)%4]);});
 [4.4,5.5,6.6,7.6].forEach((y,i)=>{box(.08,1.1,y,y+.06,.3,3.2,carc);box(1.06,1.1,y-.06,y,.32,3.18,strip());for(let z=.45;z<3;z+=.85){const n=3+((i+Math.round(z))%3);for(let k=0;k<n;k++)box(.2,1,y+.06+k*.14,y+.19+k*.14,z,z+.7,cl[(k+i*2+Math.round(z*3))%10]);}});
 box(.08,1.1,8.6,8.65,.3,3.2,carc);box(.2,1,7.7,8.2,.5,1.4,MT.cane());box(.2,1,7.7,8.2,1.7,2.6,MT.cane());
 /* opposite wall: chikankari wallpaper, full-length brass mirror, hooks with bags, cane laundry basket */
 face(We,.2,5,0,8.6,.02,MT.chikan(1,3));face(We,.45,2.7,.6,7,.08,MT.brass,.02);face(We,.55,2.6,.7,6.9,.03,std('#D3DEE3',{metalness:.25,roughness:.08}),.1);
 [3.2,3.7].forEach(z=>{face(We,z,z+.08,6,6.3,.25,MT.brass,.02);});face(We,3.05,3.45,4.4,5.8,.3,P.terra,.02);face(We,3.55,3.95,4.7,5.9,.25,'#C79A6E',.02);
 cyl(.45,.38,1.6,2.35,0,.75,MT.cane());cyl(.46,.46,.06,2.35,1.6,.75,P.walnut);
 ceilLight(1.6,2.2,7.2,'cone');
 return {w:3,d:5,c:[1.5,4,2.5],r:18,th:-.95,name:'Walk-in wardrobe',cap:'Walk-in wardrobe (3×5) off bedroom 2 in Flat A. Oak carcass with double hanging and a loft for suitcases on the back wall, drawers, shoe racks and open shelves for folded clothes on one side, a full-length brass-framed mirror on chikankari-motif wallpaper with bag hooks on the other, warm LED strips under the shelves, a cane laundry basket and a brass cone pendant.'};}

/* ---------- Room 11: toilet 2 of Flat A (6×5, plan x 23-29, z 12.5-17.5) ---------- */
function bath2(){const wc='#F1ECE3',terr=(rx,ry)=>std('#ffffff',{map:tex('terrazzo',rx,ry),roughness:.35}),flt=(rx,ry)=>std('#ffffff',{map:tex('fluted',rx,ry),roughness:.3});
 floor(0,6,0,5,terr(2,1.6));
 const Ww=wallSide('w',6,5,[['d',1,3.5]],wc),We=wallSide('e',6,5,[],wc),Wn=wallSide('n',6,5,[],wc),Ws=wallSide('s',6,5,[],wc);
 /* fluted sage tiles to 4 ft, limewash above, terracotta zellige in the shower */
 face(Ws,0,6,0,4,.04,flt(6,1));face(Ww,3.5,5,0,4,.04,flt(1.5,1));face(Ww,0,1,0,4,.04,flt(1,1));face(We,2.6,5,0,4,.04,flt(2.4,1));
 face(Wn,3.8,6,0,7.5,.04,MT.zellT(2,7));face(We,0,2.6,0,7.5,.04,MT.zellT(2.6,7));face(Wn,0,3.8,0,4,.04,flt(3.8,1));
 [[Ws,6],[Wn,3.8]].forEach(q=>face(q[0],0,q[1],4,4.1,.07,MT.brass));face(We,2.6,5,4,4.1,.07,MT.brass);
 /* shower corner: glass, brass rain shower, niche, teak stool, linear drain */
 box(3.78,3.82,0,7,0,1.9,MT.glass).castShadow=false;box(3.8,6,0,7,2.58,2.62,MT.glass).castShadow=false;box(3.76,3.84,7,7.06,0,2.62,MT.brass);box(3.76,6,7,7.06,2.56,2.64,MT.brass);
 cyl(.5,.5,.06,5.1,7.3,1.1,MT.brass);box(5.1,5.98,7.36,7.42,1.05,1.15,MT.brass);box(5.94,6,3.4,4.2,1.2,1.5,MT.brass);box(5.92,5.98,3.1,3.2,1.3,1.4,MT.brass);
 box(4.2,5.4,4.2,5.4,.04,.38,'#B8AE9E');[[4.4,'#F2EFE8'],[4.7,P.indigo],[5,'#C9A15B']].forEach(b=>cyl(.1,.1,.55,b[0],4.25,.2,b[1]));
 box(4.4,5.2,0,1.4,1.2,1.9,MT.teak());box(3.9,5.9,0,.02,2.3,2.45,MT.chrome);
 /* vanity on the back wall: floating teak, terrazzo top, undermount basin, arched brass mirror, sconces */
 box(.6,3.2,1.6,2.8,4.1,4.96,MT.teak());box(.55,3.25,2.8,2.95,4,4.96,terr(1,.4));for(let k=0;k<3;k++)box(.75+k*.8,1.35+k*.8,1.75,2.65,4.08,4.1,MT.teak());[1.05,1.85,2.65].forEach(x=>box(x-.15,x+.15,2.5,2.56,4.06,4.08,MT.brass));
 cyl(.5,.45,.12,1.9,2.85,4.45,'#FBFBFB');cyl(.04,.04,.6,1.9,3.2,4.9,MT.brass);box(1.86,1.94,3.75,3.8,4.55,4.9,MT.brass);
 const arch=(r,dz,m)=>{box(1.9-r,1.9+r,3.6,5.6,4.96-dz-.03,4.96-dz,m);const d=cyl(r,r,.03,0,0,0,m);d.rotation.x=Math.PI/2;d.position.set(1.9,5.6,4.96-dz-.015);};
 arch(.95,.02,MT.brass);arch(.85,.05,std('#D3DEE3',{metalness:.25,roughness:.08}));
 [[.55],[3.25]].forEach(x=>{box(x[0]-.05,x[0]+.05,5.3,5.6,4.85,4.96,MT.brass);sph(.22,x[0],5.6,4.75,std('#FFF3DF',{emissive:'#FFD08A',emissiveIntensity:0}));lamps.push([x[0],5.6,4.4]);});
 
 /* WC with concealed cistern, brass flush plate; towel ladder; exhaust grille; mat */
 face(We,2.9,4.8,0,3.6,.5,MT.teak());face(We,3.6,4.1,3,3.35,.03,MT.brass,.5);box(4.9,5.5,.9,2.3,3.4,4.3,'#FBFBFB');sph(.5,4.95,1.65,3.85,'#FFFFFF',1.15,.45,.9);
 [3.9,4.7].forEach(z=>box(.05,.15,.5,5,z,z+.06,MT.brass));for(let y=.9;y<5;y+=.8)box(.05,.15,y,y+.05,3.9,4.76,MT.brass);box(.15,.25,2.6,4.4,3.95,4.7,'#F2EFE8');
 face(Wn,.8,1.8,7.8,8.4,.05,'#D9D6D0');for(let y=7.9;y<8.4;y+=.12)face(Wn,.85,1.75,y,y+.05,.02,'#9AA3AD',.05);
 box(1,2.8,0,.03,2.6,3.8,std('#ffffff',{map:tex('rug2',1,1)}));ceilLight(2,2.2,7.4,'globe');
 return {w:6,d:5,c:[3,3,2.5],r:17,th:-2.6,name:'Toilet 2',cap:'Toilet 2 (6×5), off the hall in Flat A. Terrazzo floor, sage fluted tiles to 4 ft with a brass trim line and limewash above, terracotta zellige-look tiles in the shower corner. Glass shower with brass rain shower, tiled niche, teak stool and linear drain; floating teak vanity with terrazzo top, undermount basin, wall-mounted brass tap, arched brass mirror and two globe sconces; wall-hung WC with concealed cistern and brass flush plate; brass towel ladder and a high exhaust grille.'};}

/* ---------- Room 12: Flat A hall (5×5, plan x 18-23, z 12.5-17.5) ---------- */
function hall(){const wc=P.ivory;floor(0,5,0,5,MT.woodFloor(1,1));
 const Ww=wallSide('w',5,5,[['o',.5,4]],wc),Wn=wallSide('n',5,5,[['d',1,3.5]],wc),We=wallSide('e',5,5,[['d',1,3.5]],wc),Ws=wallSide('s',5,5,[],wc);
 box(.4,4.6,0,8.4,3.6,5,P.sand);for(let i=0;i<4;i++){const x=.45+i*1.04;box(x,x+1,.3,7.8,3.56,3.6,MT.cane());box(x+(i%2?.12:.82),x+(i%2?.18:.88),3.4,4.6,3.5,3.56,MT.brass);}box(.4,4.6,7.85,7.95,3.55,3.6,P.walnut);
 frame(Wn,3.75,4.75,4,5.6,'art2');box(1.1,3.9,0,.02,.6,3.2,std('#ffffff',{map:tex('rug',1,1)}));plant(4.4,.55,.45,P.ivory);ceilLight(2.5,2,6.9,'cane');
 return {w:5,d:5,c:[2.5,0,2.5],r:16,th:-2.3,name:'Hall',cap:'Flat A hall (5×5), between the dining area, bedroom 2 and toilet 2. A full-height linen and utility cabinet with cane shutters and brass pulls, a framed print, a hand-tufted runner, a cane pendant and a plant.'};}

/* ---------- Room 13: store rooms (6×4, plan x 12-18, z 7-11; mirrored in Flat B) ---------- */
function store(kind){const wc=P.ivory,carc=std('#ffffff',{map:tex('wood',.3,.3),color:'#FFF4E2',roughness:.6});
 floor(0,6,0,4,kind==='a'?MT.tile(3,2):MT.woodFloor(1.2,.8));
 const Ws=wallSide('s',6,4,[['d',1.5,4]],wc),Wn=wallSide('n',6,4,[],wc),Ww=wallSide('w',6,4,[],wc),We=wallSide('e',6,4,[],wc);
 if(kind==='a'){/* pantry and utility: open shelving with jars, steel dabbas and cane baskets */
  [0,2,4,5.94].forEach(x=>box(x,x+.06,0,8.4,0,1.3,carc));[.3,1.5,2.7,3.9,5.1,6.3,7.5].forEach((y,j)=>{box(0,6,y,y+.06,0,1.3,carc);if(j===6)return;
   for(let x=.35;x<5.7;x+=.62){if(Math.abs(x-2)<.25||Math.abs(x-4)<.25)continue;const t=(Math.round(x*3)+j)%3;
    if(t===0)box(x-.25,x+.25,y+.06,y+.66,.15,1.15,MT.cane());else if(t===1){cyl(.2,.2,.6,x,y+.06,.6,'#F4EEE3');cyl(.21,.21,.1,x,y+.66,.6,P.walnut);}else cyl(.22,.22,.55,x,y+.06,.6,MT.chrome);}});
  face(Ww,1.8,3.2,.3,5,.12,'#D9CDBA');face(Ww,2.2,2.8,4.6,5,.2,MT.brass,.12);cyl(.35,.3,1,.6,0,3.5,'#3E5675');box(.55,.65,1,3.6,3.45,3.55,P.char);box(.1,.25,0,5,1.3,1.4,MT.teak());
  box(5.1,5.95,0,1.2,2,3.2,'#2A2A2A');box(5.5,5.95,3.6,5.1,2.1,3.1,'#F4F4F2');box(5.48,5.5,4.6,4.8,2.3,2.5,std('#3DDC6A',{emissive:'#3DDC6A',emissiveIntensity:.8}));
  [1.6,1].forEach((z,i)=>{face(We,z,z+.08,6,6.2,.25,MT.brass);});face(We,1.2,1.7,4.4,5.9,.25,P.terra);
  ceilLight(3,2.2,7.2,'globe');
  return {w:6,d:4,c:[3,0,2],r:16,th:1.25,name:'Store',cap:'Flat A store (6×4) as pantry and utility room, off the dining area. Floor-to-ceiling open shelving with glass-and-teak jars, steel dabbas and cane baskets; an ironing board and vacuum on the side wall; the flat\u2019s own inverter and battery; hooks for bags.'};}
 /* 1BHK: compact home office */
 box(.15,5.85,2.45,2.6,0,2,MT.oak());box(.15,.3,0,2.45,0,2,MT.oak());box(4.3,5.85,0,2.45,0,1.9,'#E9DCC8');for(let k=0;k<3;k++)box(4.35,5.8,.15+k*.75,.8+k*.75,1.9,1.93,'#E9DCC8');[.5,1.25,2].forEach(y=>box(4.9,5.25,y,y+.06,1.92,1.95,MT.brass));
 box(2.2,3.8,3.2,4.1,.3,.36,'#151515');box(2.3,3.7,3.3,4,.36,.37,std('#3B5B7A',{emissive:'#6FA0D0',emissiveIntensity:.4}));box(2.95,3.05,2.6,3.2,.3,.4,P.char);box(2.3,3.6,2.6,2.65,.9,1.3,'#2A2A2A');
 cyl(.2,.3,.06,1.2,2.6,.6,P.char);cyl(.03,.03,1.2,1.2,2.66,.6,MT.brass);cyl(.3,.12,.35,1.35,3.8,.7,MT.brass);
 [5,6.2,7.4].forEach(y=>{box(0,6,y,y+.08,0,1,MT.oak());books(.3,2.6,y+.08,.1,.9,true);books(3.6,5.7,y+.08,.1,.9,true);});
 chair(3,2.9,P.terra,0);face(Ww,.4,2.4,3.4,5.4,.06,'#C7AE8A');face(We,.4,3.6,0,8.6,.02,std(P.indigo,{roughness:.95}));frame(We,1.2,2.8,3.6,5.8,'art');plant(.5,3.4,.5);
 box(.8,5.2,0,.02,2.2,3.8,std('#ffffff',{map:tex('rug2',1,1)}));ceilLight(3,2,7.2,'cone');
 return {w:6,d:4,c:[3,0,2],r:16,th:1.25,name:'Store / home office',cap:'Flats B and G store (6×4) fitted as a compact home office: an oak desk wall-to-wall with a drawer unit, monitor, brass task lamp and bookshelves above, a cork pinboard, an indigo accent wall with a framed print, a terracotta chair and a rug. The shelves work equally well as a pantry.'};}
const storeA=()=>store('a'),storeB=()=>store('b');

/* ---------- Room 14: lift car (3'-8" × 4'-2" inside) ---------- */
function liftcar(){const w=3.8,d=4.2,steel=std('#D8DCDF',{metalness:.2,roughness:.35});
 floor(0,w,0,d,std('#ffffff',{map:tex('marble',1,1),color:'#8F877F',roughness:.3}));[[.3,.36,.3,d-.3],[w-.36,w-.3,.3,d-.3]].forEach(b=>box(b[0],b[1],0,.012,b[2],b[3],MT.brass));box(.3,w-.3,0,.012,.3,.36,MT.brass);box(.3,w-.3,0,.012,d-.36,d-.3,MT.brass);
 const Wn=wallSide('n',w,d,[['o',.5,3.3]],steel),Ws=wallSide('s',w,d,[],steel),Ww=wallSide('w',w,d,[],steel),We=wallSide('e',w,d,[],steel);
 G=Wn.g;box(.5,1.88,0,7,-.14,-.06,steel);box(1.92,3.3,0,7,-.14,-.06,steel);G=room;
 [[Ww,d],[We,d]].forEach(q=>{face(q[0],.15,q[1]-.15,.4,7.6,.04,MT.teak());face(q[0],0,q[1],0,.4,.05,P.char);});face(Ws,.15,w-.15,.4,3,.04,MT.teak());face(Ws,.3,w-.3,3.1,7.5,.04,std('#CDBFA6',{metalness:.2,roughness:.08}));face(Ws,0,w,0,.4,.05,P.char);
 [[Ws,w],[Ww,d],[We,d]].forEach(q=>{face(q[0],.4,q[1]-.4,3,3.1,.08,MT.brass,.18);[.5,q[1]-.6].forEach(a=>face(q[0],a,a+.1,2.98,3.05,.2,MT.brass));});
 face(We,.25,.95,2.6,6.8,.06,std('#E4E6E8',{metalness:.2,roughness:.25}),.04);for(let i=0;i<6;i++){const y=3+i*.5;const b=cyl(.1,.1,.04,0,0,0,MT.brass);b.rotation.z=Math.PI/2;b.position.set(w-.12,y,.6);}
 face(We,.35,.85,6,6.5,.03,std('#E04A3A',{emissive:'#E04A3A',emissiveIntensity:.8}),.1);face(We,.35,.85,5.6,5.8,.02,MT.brass,.1);face(Ww,1.6,2.6,5.8,6.3,.03,MT.brass,.04);
 lamps.push([1.9,7.4,2.1]);
 return {w:3.8,d:4.2,c:[1.9,3.2,2.1],r:13,th:2.3,name:'Lift car',cap:'Lift car for 6 passengers (about 3\'-8" × 4\'-2" inside). Teak-laminate wall panels above a charcoal kick strip, a bronze-tint mirror on the back wall, brass handrails on three sides, a granite-look floor with a brass inlay border, a steel button panel with brass buttons and a floor display, a brass capacity plate and a warm LED ceiling panel. The stainless steel doors are shown closed.'};}

/* ---------- Whole typical floor: every room assembled at its place on the plan, cut at 5 ft ---------- */
function floorAll(){const top=room,saveTH=TH;
 const parts=[[living,0,11,'a'],[bed1,0,0,'a'],[bath,12,0,'a'],[storeA,12,7,'a'],[hall,18,12.5,'a'],[bed2,18,4,'a'],[bath2,23,12.5,'a'],[walkin,29,12.5,'a'],[lobby1,18,17.5,'a'],
  [living,0,11,'b',1],[bed1,0,0,'b',1],[bath,12,0,'b',1],[storeB,12,7,'b',1]];
 parts.forEach(p=>{const sub=new THREE.Group();top.add(sub);if(p[4]){sub.scale.x=-1;sub.position.set(50-p[1],0,p[2]);}else sub.position.set(p[1],0,p[2]);top.updateMatrixWorld(true);
  TH=THEMES[p[3]];const n0=lamps.length;room=sub;G=sub;p[0]();for(let i=n0;i<lamps.length;i++){const v=new THREE.Vector3(lamps[i][0],lamps[i][1],lamps[i][2]);sub.localToWorld(v);lamps[i]=[v.x,v.y,v.z];}});
 room=top;G=top;TH=saveTH;box(18,32,-.15,0,0,4,'#CFC6B8');
 return {w:56,d:30,c:[25,0,15],r:66,th:-2.25,cut:true,name:'Whole floor',cap:'A whole typical floor (floors 1 to 4) with every room furnished and the walls cut at 5 ft, like a plan you can turn around. Flat A (2BHK, left) in the terracotta-and-teak palette, Flat B (1BHK, right, mirrored) in indigo and oak, with the landing, lift and stairs between them and the open court at the top. Pick a single room from the other switches to see the full-height view.'};}

/* ---------- viewer ---------- */
const hemi=new THREE.HemisphereLight(0xFFF8EE,0x8C7B66,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xFFF1DC,.75);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;const sc=sun.shadow.camera;sc.left=sc.bottom=-20;sc.right=sc.top=20;sc.near=1;sc.far=120;scene.add(sun);scene.add(sun.target);
let room=null,pts=[],evening=false,info;const rooms={living:living,bed1:bed1,bed2:bed2,bath:bath,lobby0:lobby0,lobby1:lobby1,terrace:terrace,parking:parking,service:service,mumty:mumty,walkin:walkin,bath2:bath2,hall:hall,storeA:storeA,storeB:storeB,liftcar:liftcar,floorAll:floorAll};
function build(k){if(room)scene.remove(room);walls.length=0;lamps=[];pts.forEach(p=>scene.remove(p));pts=[];room=new THREE.Group();G=room;scene.add(room);info=rooms[k]();if(TH.caps&&TH.caps[k])info.cap=TH.caps[k];const cp=info.cut?[CUT]:null;room.traverse(o=>{if(o.material&&o.material.clippingPlanes!==cp){o.material.clippingPlanes=cp;o.material.needsUpdate=true;}});if(info.cut)lamps=lamps.filter((l,i)=>i%3===0).slice(0,10);
 lamps.forEach(l=>{const p=new THREE.PointLight(0xFFC98A,0,16,2);p.position.set(l[0],l[1]-.3,l[2]);scene.add(p);pts.push(p);});
 const ex=Math.max(20,Math.max(info.w,info.d)*.75);sc.left=sc.bottom=-ex;sc.right=sc.top=ex;sc.far=200;sc.updateProjectionMatrix();sun.position.set(info.c[0]-40,45,info.c[2]+18);sun.target.position.set(info.c[0],0,info.c[2]);tg.set(info.c[0],info.c[1]||2.5,info.c[2]);rad=info.r;th=info.th;ph=.95;
 document.getElementById('icap').textContent=info.cap;light();}
function light(){hemi.intensity=evening?.22:.62;sun.intensity=evening?.06:.75;hemi.color.set(evening?0xB8C4E0:0xFFF8EE);
 pts.forEach(p=>p.intensity=evening?.9:0);room.traverse(o=>{if(o.material&&o.material.emissive&&o.material.emissive.getHex()>0){o.material.emissiveIntensity=evening?1:.05;}});upd();}
let th=-2.2,ph=.95,rad=30;const tg=new THREE.Vector3();
function upd(){if(!info)return;cam.position.set(tg.x+rad*Math.sin(ph)*Math.cos(th),tg.y+rad*Math.cos(ph),tg.z+rad*Math.sin(ph)*Math.sin(th));cam.lookAt(tg);
 const v=new THREE.Vector3(cam.position.x-tg.x,0,cam.position.z-tg.z).normalize();walls.forEach(w=>{w.visible=info.cut||w.userData.n.dot(v)<.25;});R.render(scene,cam);}
let drag=null;el.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId);el.style.cursor='grabbing';});
el.addEventListener('pointermove',e=>{if(!drag)return;th+=(e.clientX-drag[0])*.008;ph=Math.min(1.35,Math.max(.25,ph-(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];upd();});
el.addEventListener('pointerup',()=>{drag=null;el.style.cursor='grab';});el.addEventListener('wheel',e=>{e.preventDefault();rad=Math.min(info.r*1.7,Math.max(8,rad*(1+e.deltaY*.001)));upd();},{passive:false});
const bw=document.getElementById('ibtns'),fw=document.getElementById('iflat'),bs=[],fs=[];let cur='living';
[['Living, dining, kitchen','living'],['Bedroom 1','bed1'],['Bedroom 2 / study','bed2'],['Walk-in wardrobe','walkin'],['Toilet','bath'],['Toilet 2','bath2'],['Hall','hall'],['Store','storeA'],['Store / home office','storeB'],['Lift car','liftcar'],['Whole typical floor','floorAll'],['Ground lobby','lobby0'],['Floor landing','lobby1'],['Terrace','terrace'],['Ground parking','parking'],['Meter and pump rooms','service'],['Mumty','mumty']].forEach(a=>{const b=document.createElement('button');b.type='button';b.className='tab';b.textContent=a[0];b.dataset.k=a[1];b.setAttribute('aria-pressed','false');
 b.onclick=()=>{cur=a[1];bs.forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));build(a[1]);};bw.appendChild(b);bs.push(b);});
const SETS={f:['floorAll'],a:['living','bed1','bed2','walkin','bath','bath2','hall','storeA'],b:['living','bed1','bath','storeB'],c:['lobby0','lobby1','liftcar'],t:['terrace'],p:['parking'],m:['service'],u:['mumty']};
[['Whole floor','f'],['Flat A · 2BHK','a'],['Flats B and G · 1BHK','b'],['Lobby and stairs','c'],['Terrace','t'],['Parking and entrance','p'],['Meter and pump rooms','m'],['Mumty','u']].forEach(a=>{const b=document.createElement('button');b.type='button';b.className='tab';b.textContent=a[0];b.setAttribute('aria-pressed','false');
 b.onclick=()=>{const set=SETS[a[1]];if(THEMES[a[1]])TH=THEMES[a[1]];fs.forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));
  bs[1].textContent=a[1]==='b'?'Bedroom':'Bedroom 1';bs.forEach(x=>x.hidden=!set.includes(x.dataset.k));if(!set.includes(cur))cur=set[0];bs.find(x=>x.dataset.k===cur).click();};fw.appendChild(b);fs.push(b);});
const lb=document.createElement('button');lb.type='button';lb.className='tab';lb.textContent='Evening lights';lb.onclick=()=>{evening=!evening;lb.textContent=evening?'Daylight':'Evening lights';light();};bw.appendChild(lb);

/* ---------- builders for the main building model: assemble rooms, merge into one mesh per material ---------- */
function mergeInto(src,dst){src.updateMatrixWorld(true);const by=new Map();
 src.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);
  if(o.matrixWorld.determinant()<0)['position','normal','uv'].forEach(k=>{const a=g.attributes[k];if(!a)return;const n=a.itemSize,arr=a.array;for(let t=0;t<arr.length;t+=3*n)for(let c=0;c<n;c++){const i=t+n+c,j=t+2*n+c,v=arr[i];arr[i]=arr[j];arr[j]=v;}});
  if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g);});
 by.forEach((gs,m)=>{let n=0;gs.forEach(g=>n+=g.attributes.position.count);const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;
  gs.forEach(g=>{pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();});
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('uv',new THREE.BufferAttribute(uv,2));dst.add(new THREE.Mesh(bg,m));});}
function offline(fn){const sv=[G,room,TH,walls.slice(),lamps],t=new THREE.Group();room=t;G=t;lamps=[];
 try{fn(t);}finally{G=sv[0];room=sv[1];TH=sv[2];walls.length=0;sv[3].forEach(w=>walls.push(w));lamps=sv[4];}const out=new THREE.Group();mergeInto(t,out);return out;}
function place(top,parts){parts.forEach(p=>{const sub=new THREE.Group();top.add(sub);sub.position.set(p[4]?50-p[1]:p[1],p[5]||0,p[2]);if(p[4])sub.scale.x=-1;TH=THEMES[p[3]||'a'];room=sub;G=sub;p[0]();});room=top;G=top;}
let floorCache=null;
window.LRB={
 floor(dst){if(!floorCache)floorCache=offline(()=>floorAll());dst.add(floorCache.clone());},
 ground(dst){dst.add(offline(t=>place(t,[[parking,0,0],[lobby0,18,17.5],[service,18,12.5],[living,0,11,'b',1,.75],[bed1,0,0,'b',1,.75],[bath,12,0,'b',1,.75],[storeB,12,7,'b',1,.75]])));},
 terrace(dst){dst.add(offline(t=>place(t,[[terrace,0,0]])));}
};
window.addEventListener('resize',()=>{Wd=el.clientWidth;H=el.clientHeight;cam.aspect=Wd/H;cam.updateProjectionMatrix();R.setSize(Wd,H);upd();});
fs[1].click();
})();
