/* dnd-map-engine v8 — 구조 지도(방·길·문·집)와 위치 핀. 절차적 질감·자동 돌벽·환경광·그림자. three.js r128. window.DMAP(M) */
window.DMAP=function(M){
M=M||{};
const W=document.getElementById("w"),LB=document.getElementById("lb"),NN=document.getElementById("n");
if(NN)NN.textContent=M.note||"";
const fail=s=>{W&&W.insertAdjacentHTML("beforeend","<p style='padding:1rem;color:#c55'>"+(s||"3D 지도를 불러오지 못했습니다.")+"</p>")};
if(!window.THREE||!W)return fail();
try{run()}catch(e){console.error(e);fail("지도를 그리지 못했습니다: "+e.message)}
function run(){
const T3=THREE,PI=Math.PI,R=PI/180,A=v=>Array.isArray(v)?v:(v?[v]:[]);
const OUT=/^(town|out|day|field)$/.test(M.mood||"");
const SMALL=(W.clientWidth||680)<500||Math.min(screen.width||999,screen.height||999)<500;
W.style.background=OUT?"#cfdde6":"#17161a";
const sc=new T3.Scene(),G=new T3.Group();sc.add(G);
const CL=h=>new T3.Color(h).convertSRGBToLinear();
sc.background=CL(OUT?0xcfdde6:0x17161a);

/* ---------- 잡음 ---------- */
const hsh=(x,y,s)=>{const h=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return h-Math.floor(h)};
const vn=(x,y,s,P)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 const m=P?(q=>((q%P)+P)%P):(q=>q),a=hsh(m(xi),m(yi),s),b=hsh(m(xi+1),m(yi),s),c=hsh(m(xi),m(yi+1),s),d=hsh(m(xi+1),m(yi+1),s);
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,y,s,o,P)=>{let t=0,a=.5,f=1,n=0;for(let i=0;i<(o||4);i++){t+=a*vn(x*f,y*f,s+i*13,P?P*f:0);n+=a;f*=2;a*=.5}return t/n};

/* ---------- 절차적 질감 ---------- */
const TS=SMALL?128:256,TX={},mix=(a,b,t)=>a+(b-a)*t,C3=h=>[(h>>16)&255,(h>>8)&255,h&255],lerpC=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const vor=(u,v,N,s)=>{let d1=9,d2=9,id=0;const cu=u*N,cv=v*N,iu=Math.floor(cu),iv=Math.floor(cv);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const px=iu+a,py=iv+b,q=((px%N)+N)%N,r=((py%N)+N)%N,x=px+.12+.76*hsh(q,r,s),y=py+.12+.76*hsh(q,r,s+1),dd=Math.hypot(cu-x,cv-y);
  if(dd<d1){d2=d1;d1=dd;id=q*31+r}else if(dd<d2)d2=dd}return[d2-d1,id]};
const GEN={
flag:(u,v)=>{const[e,id]=vor(u,v,4,41),n=fbm(u*10,v*10,44,4,10),t=hsh(id,3,45),k=fbm(u*28,v*28,46,2,28);
 let c=lerpC(C3(0x6C675E),C3(0xA39D90),n*.55+t*.45);c=lerpC(c,C3(0x58544C),Math.max(0,k-.6)*1.5);if(e<.08)c=lerpC(C3(0x24211D),c,Math.pow(e/.08,1.5));return[c,e<.08?e/.08*.75:.75+n*.25]},
stone:(u,v)=>{const rows=4,rv=v*rows,ri=Math.floor(rv),off=(ri%2)*.5,cu=u*2+off,ci=Math.floor(cu),fu=cu-ci,fv=rv-ri,
 e=Math.min(fu,1-fu,fv*.5,(1-fv)*.5),n=fbm(u*10,v*10,6,4,10),t=hsh(((ci%2)+2)%2,ri,8);
 let c=lerpC(C3(0x77736A),C3(0xACA79A),n*.65+t*.35);if(e<.045)c=lerpC(C3(0x34312C),c,e/.045);return[c,e<.045?e/.045*.6:.6+n*.4]},
slab:(u,v)=>{const n=fbm(u*6,v*6,51,5,6),k=Math.abs(fbm(u*3,v*3,52,3,3)-.5);let c=lerpC(C3(0x8A867C),C3(0xB4AFA2),n);if(k<.02)c=lerpC(c,C3(0x55514A),.5);return[c,n*.8-(k<.02?.2:0)]},
rock:(u,v)=>{const n=fbm(u*6,v*6,11,5,6),k=Math.abs(fbm(u*4,v*4,12,3,4)-.5);let c=lerpC(C3(0x5E5A53),C3(0x9A968A),n);if(k<.03)c=lerpC(c,C3(0x302C28),.6);return[c,n-(k<.03?.3:0)]},
dark:(u,v)=>{const n=fbm(u*5,v*5,81,4,5);return[lerpC(C3(0x2C2A28),C3(0x4A4642),n),n*.4]},
grass:(u,v)=>{const n=fbm(u*6,v*6,2,4,6),m=fbm(u*3,v*3,9,3,3),g=hsh(Math.floor(u*TS),Math.floor(v*TS),5);
 let c=lerpC(C3(0x3E5E22),C3(0x7C9A3C),n);c=lerpC(c,C3(0x8A7A4A),Math.max(0,m-.62)*2.2);if(g>.88)c=lerpC(c,C3(0xA8C060),.45);return[c,n*.7+g*.3]},
dirt:(u,v)=>{const n=fbm(u*7,v*7,3,5,7),p=fbm(u*16,v*16,4,2,16);let c=lerpC(C3(0x5E4630),C3(0x9A7A56),n);if(p>.7)c=lerpC(c,C3(0xA8A090),(p-.7)*2.5);return[c,n*.6+(p>.7?.4:0)]},
sand:(u,v)=>{const n=fbm(u*8,v*8,1,4,8),r=Math.sin((v*10+fbm(u*4,v*4,7,3,4)*1.6)*PI*2)*.5+.5;return[lerpC(C3(0xA88E62),C3(0xCDB68A),n*.8+r*.25),n*.6+r*.4]},
snow:(u,v)=>{const n=fbm(u*6,v*6,61,4,6);return[lerpC(C3(0xC8D0DA),C3(0xF4F6FA),n),n]},
plank:(u,v)=>{const pw=.25,pi=Math.floor(v/pw),fv=v/pw-pi,g=fbm(u*2+pi*3.1,v*40,14,4,0),t=hsh(pi,1,15),e=Math.min(fv,1-fv);
 let c=lerpC(C3(0x6A4528),C3(0xA87A4C),g*.7+t*.3);if(e<.05)c=lerpC(C3(0x2E1C0E),c,e/.05);return[c,e<.05?e/.05*.5:.5+g*.5]},
metal:(u,v)=>{const n=fbm(u*1.5,v*50,51,3,0);return[lerpC(C3(0x6E7278),C3(0xA4A8AE),n),n*.3]},
roof:(u,v)=>{const rows=8,rv=v*rows,ri=Math.floor(rv),fv=rv-ri,off=(ri%2)*.5,cu=u*6+off,fu=cu-Math.floor(cu),t=hsh(Math.floor(cu),ri,61),n=fbm(u*8,v*8,62,3,8);
 const edge=Math.min(fu,1-fu);let c=lerpC(C3(0x7A2E16),C3(0xAA4A26),t*.6+n*.4);c=lerpC(c.map(x=>x*.55),c,Math.min(1,fv*1.6));if(edge<.04)c=c.map(x=>x*.7);return[c,fv]}
};
GEN.roof2=(u,v)=>{const[c,h]=GEN.roof(u,v);return[[c[0]*.6,c[1]*.62,c[2]*.66],h]};
GEN.brick=(u,v)=>{const[c,h]=GEN.stone(u,v);return[[c[0]*1.15,c[1]*.82,c[2]*.7],h]};
GEN.moss=(u,v)=>{const[c,h]=GEN.grass(u*2,v*2);return[c.map(x=>x*.8),h]};
const mkTex=k=>{if(TX[k])return TX[k];const f=GEN[k];
 const cv=document.createElement("canvas"),bv=document.createElement("canvas");cv.width=cv.height=bv.width=bv.height=TS;
 const cx=cv.getContext("2d"),bx=bv.getContext("2d"),id=cx.createImageData(TS,TS),bd=bx.createImageData(TS,TS);
 for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const[c,h]=f(i/TS,j/TS),o=(j*TS+i)*4;id.data[o]=c[0];id.data[o+1]=c[1];id.data[o+2]=c[2];id.data[o+3]=255;const hv=Math.max(0,Math.min(255,h*255));bd.data[o]=bd.data[o+1]=bd.data[o+2]=hv;bd.data[o+3]=255}
 cx.putImageData(id,0,0);bx.putImageData(bd,0,0);
 const m=new T3.CanvasTexture(cv),b=new T3.CanvasTexture(bv);[m,b].forEach(t=>{t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8});m.encoding=T3.sRGBEncoding;
 return TX[k]={map:m,bump:b}};
let WN=null;const waterN=()=>{if(WN)return WN;const N=TS,cv=document.createElement("canvas");cv.width=cv.height=N;const cx=cv.getContext("2d"),id=cx.createImageData(N,N),H=(i,j)=>fbm(i/N*6,j/N*6,201,4,6)+.4*fbm(i/N*14,j/N*14,202,3,14);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=H(i+1,j)-H(i-1,j),dy=H(i,j+1)-H(i,j-1),o=(j*N+i)*4;id.data[o]=128-dx*300;id.data[o+1]=128-dy*300;id.data[o+2]=255;id.data[o+3]=255}
 cx.putImageData(id,0,0);WN=new T3.CanvasTexture(cv);WN.wrapS=WN.wrapT=T3.RepeatWrapping;return WN};

/* ---------- 빛·환경 ---------- */
let rw;try{rw=new T3.WebGLRenderer({antialias:true})}catch(e){return fail()}
const MD=OUT?{sun:0xFFF0DA,si:1.9,sky:0xCFE4FF,gnd:0x6B5A48,hi:.55,env:[0xAFC8E2,0x7C6A52],exp:1.0}:{sun:0xFFE2BE,si:1.5,sky:0x9C90A0,gnd:0x2A2224,hi:.75,env:[0x7A6A70,0x221A1A],exp:1.2};
(()=>{try{const es=new T3.Scene(),g=new T3.SphereGeometry(10,24,12),top=CL(MD.env[0]),bot=CL(MD.env[1]),c=[],p=g.attributes.position;
 for(let i=0;i<p.count;i++){const t=Math.max(0,Math.min(1,(p.getY(i)/10+.3)/1.1)),cc=bot.clone().lerp(top,t);c.push(cc.r,cc.g,cc.b)}
 g.setAttribute("color",new T3.Float32BufferAttribute(c,3));es.add(new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true,side:T3.BackSide})));
 const pm=new T3.PMREMGenerator(rw);sc.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}})();

/* ---------- 재질 ---------- */
const MS={flag:{t:3,r:.82,b:.045},stone:{t:2.2,r:.88,b:.04},slab:{t:2,r:.7,b:.025},rock:{t:2.5,r:.9,b:.06},dark:{t:3,r:.95,b:.02},
 grass:{t:4,r:.95,b:.03},dirt:{t:3,r:.95,b:.04},sand:{t:4,r:.95,b:.025},snow:{t:4,r:.75,b:.02},plank:{t:2,r:.75,b:.025},wood:{t:2,r:.75,b:.025,tex:"plank"},
 metal:{t:1.5,r:.35,b:.01,m:.8},roof:{t:2.5,r:.8,b:.04},roof2:{t:2.5,r:.8,b:.04},brick:{t:2.2,r:.88,b:.04},moss:{t:2,r:.95,b:.03}};
const PAL={gold:0xD8B040,bone:0xE6DCC4,red:0xE24B4A,fire:0xF08A30,glow:0xB48CFF,green:0x2E9E6E,purple:0x7A5AC8,black:0x2A282C,white:0xEAE6DC,water:0x1C4E66};
const MC={};
const mat=(c,op)=>{c=c||"stone";op=op||1;const k=c+"|"+op;if(MC[k])return MC[k];let m;
 if(c=="water"){m=new T3.MeshStandardMaterial({color:CL(0x1C4E66),roughness:.06,metalness:.2,normalMap:waterN(),normalScale:new T3.Vector2(.9,.9),transparent:true,opacity:.92,envMapIntensity:1.5})}
 else if(MS[c]){const s=MS[c],tx=mkTex(s.tex||c);m=new T3.MeshStandardMaterial({map:tx.map,bumpMap:tx.bump,bumpScale:s.b,roughness:s.r,metalness:s.m||0,envMapIntensity:.6})}
 else{const h=PAL[c]!==undefined?PAL[c]:/^#[0-9a-f]{6}$/i.test(c)?parseInt(c.slice(1),16):0x9A968C,tx=mkTex("slab");
  m=new T3.MeshStandardMaterial({color:CL(h),bumpMap:tx.bump,bumpScale:.015,roughness:c=="gold"?.35:.7,metalness:c=="gold"?.7:0,envMapIntensity:.6});
  if(c=="red"||c=="glow"||c=="fire"){m.emissive=CL(h);m.emissiveIntensity=1.2}}
 if(op<1){m=m.clone();m.map=null;m.color=CL(0x8A8A90);m.transparent=true;m.opacity=op;m.depthWrite=false}
 return MC[k]=m};
const tile=c=>(MS[c]||{t:2}).t;
const wuv=(g,t)=>{const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;if(!uv||!n)return g;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
  if(ay>=ax&&ay>=az)uv.setXY(i,x/t,z/t);else if(ax>=az)uv.setXY(i,z/t,y/t);else uv.setXY(i,x/t,y/t)}uv.needsUpdate=true;return g};
/* geo를 (로컬 회전 rot → 위치 x,y,z → 묶음 행렬 GM) 순서로 굽고 세계 좌표 질감을 입힘 */
const bake=(geo,x,y,z,rot,GM)=>{if(rot)geo.rotateY(rot);geo.translate(x,z,y);if(GM)geo.applyMatrix4(GM);return geo};
const add=(geo,c,x,y,z,o)=>{o=o||{};bake(geo,x,y,z,o.rot,o.GM);const mm=o.mats||mat(c,o.op);wuv(geo,o.t||tile(Array.isArray(c)?c[0]:c));
 const me=new T3.Mesh(geo,mm);me.castShadow=o.cast!==false&&!(o.op<1);me.receiveShadow=true;G.add(me);return me};
const GMx=(x,y,z,deg)=>new T3.Matrix4().makeRotationY(-(deg||0)*R).setPosition(x,z,y);
const LBL=[],lab=(x,y,z,t,k,c)=>{if(t!==undefined&&t!==null&&t!=="")LBL.push({x,y,z,t:String(t),k,c})};
const line=(pts,c,dash)=>{const g=new T3.BufferGeometry().setFromPoints(pts.map(p=>new T3.Vector3(p[0],p[2],p[1])));
 const l=new T3.Line(g,dash?new T3.LineDashedMaterial({color:c,dashSize:.5,gapSize:.35}):new T3.LineBasicMaterial({color:c}));if(dash)l.computeLineDistances();G.add(l);return l};
let anim=false;

/* ---------- 자료 정리 ---------- */
const TH=OUT?.15:.5,rooms=A(M.rooms),paths=A(M.paths);
const isR=o=>o.r!==undefined&&o.w===undefined;
const inRoom=(o,x,y,m)=>{m=m||0;return isR(o)?Math.hypot(x-o.x,y-o.y)<=o.r+m:x>=o.x-m&&x<=o.x+o.w+m&&y>=o.y-m&&y<=o.y+o.d+m};
paths.forEach(o=>{let last=null;o._w=o.w||(OUT?3:1.5);o._p=A(o.p).map(q=>{let z=q[2];if(z===undefined){const r=rooms.find(r=>inRoom(r,q[0],q[1],.01));z=r?(r.z||0):last!==null?last:0}last=z;return[q[0],q[1],z]})});
const segs=[];paths.forEach(o=>{for(let i=0;i<o._p.length-1;i++)segs.push({a:o._p[i],b:o._p[i+1],w:o._w,o})});
const dSeg=(s,x,y)=>{const a=s.a,b=s.b,dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L2));return[Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y),t]};
const hAt=(x,y)=>{for(const r of rooms)if(!r.dim&&inRoom(r,x,y,.01))return r.z||0;for(const r of rooms)if(inRoom(r,x,y,.01))return r.z||0;
 for(const s of segs){const[d,t]=dSeg(s,x,y);if(d<=s.w/2+.01)return s.a[2]+(s.b[2]-s.a[2])*t}return 0};
const DOORS=A(M.doors).map(o=>Array.isArray(o)?{x:o[0],y:o[1],n:o[2]}:o);
const nearDoor=(x,y)=>DOORS.some(d=>Math.hypot(x-d.x,y-d.y)<=(d.w||1.4)/2+.12);
const inOther=(x,y,self,m)=>rooms.some(r=>r!==self&&inRoom(r,x,y,m))||segs.some(s=>s!==self&&s.o!==self&&dSeg(s,x,y)[0]<=s.w/2+m);
const cell=M.grid?(M.grid===true?1.5:+M.grid||1.5):0;

/* ---------- 바닥: 방·마당 ---------- */
const flo=c=>c=="stone"?"flag":c;
rooms.forEach(o=>{const z=o.z||0,c=o.c||(OUT?"dirt":"stone"),wat=c=="water",th=o.th||(wat?.08:TH);
 if(o.dim){const g=isR(o)?new T3.CylinderGeometry(o.r,o.r,.05,48):new T3.BoxGeometry(o.w,.05,o.d);add(g,"stone",isR(o)?o.x:o.x+o.w/2,isR(o)?o.y:o.y+o.d/2,z-.03,{op:.3});
  const zz=z+.01;if(isR(o)){const p=[];for(let i=0;i<=64;i++){const a=i/64*2*PI;p.push([o.x+Math.cos(a)*o.r,o.y+Math.sin(a)*o.r,zz])}line(p,0x9a9a9a,1)}
  else line([[o.x,o.y,zz],[o.x+o.w,o.y,zz],[o.x+o.w,o.y+o.d,zz],[o.x,o.y+o.d,zz],[o.x,o.y,zz]],0x9a9a9a,1);
  lab(isR(o)?o.x:o.x+o.w/2,isR(o)?o.y:o.y+o.d/2,z+.05,o.n,"room");return}
 const top=wat?mat("water"):mat(flo(c)),side=mat(wat?"dark":(OUT?"dirt":"rock"));
 if(wat){anim=true;if(isR(o))add(new T3.CylinderGeometry(o.r,o.r,th,48),c,o.x,o.y,z-th/2,{mats:[top,top,top],t:3.5,cast:false});
  else add(new T3.BoxGeometry(o.w,th,o.d),c,o.x+o.w/2,o.y+o.d/2,z-th/2,{mats:top,t:3.5,cast:false})}
 else if(isR(o))add(new T3.CylinderGeometry(o.r,o.r,th,64),c,o.x,o.y,z-th/2,{mats:[side,top,side],t:tile(flo(c))});
 else add(new T3.BoxGeometry(o.w,th,o.d),c,o.x+o.w/2,o.y+o.d/2,z-th/2,{mats:[side,side,top,side,side,side],t:tile(flo(c))});
 if(cell&&!isR(o)){const zz=z+.015,x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.d,v=[];for(let x=x0+cell;x<x1-.01;x+=cell)v.push(x,zz,y0,x,zz,y1);for(let y=y0+cell;y<y1-.01;y+=cell)v.push(x0,zz,y,x1,zz,y);
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(v,3));G.add(new T3.LineSegments(g,new T3.LineBasicMaterial({color:0,transparent:true,opacity:.28})))}
 lab(isR(o)?o.x:o.x+o.w/2,isR(o)?o.y:o.y+o.d/2,z+.05,o.n,"room")});

/* ---------- 길·복도·계단·강 ---------- */
paths.forEach(o=>{const p=o._p,w=o._w,c=o.c||(OUT?"dirt":"stone"),wat=c=="water",th=wat?.1:TH,op=o.dim?.3:1;if(wat)anim=true;
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ang=-Math.atan2(dy,dx),dz=b[2]-a[2];if(L<.01)continue;
  if(Math.abs(dz)<.05)add(new T3.BoxGeometry(L,th,w),wat?"water":flo(c),(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]-.02-th/2,{rot:ang,op,cast:!wat,mats:wat?mat("water"):undefined,t:wat?3.5:undefined});
  else{const n=Math.max(2,Math.round(Math.abs(dz)/.28)),bot=Math.min(a[2],b[2])-TH;
   for(let s=0;s<n;s++){const t=(s+.5)/n,tp=a[2]+dz*s/(n-1)-.02,h=Math.max(.05,tp-bot);add(new T3.BoxGeometry(L/n+.02,h,w),"slab",a[0]+dx*t,a[1]+dy*t,bot+h/2,{rot:ang,op})}}}
 for(let i=1;i<p.length-1;i++)if(Math.abs(p[i][2]-p[i-1][2])<.05&&Math.abs(p[i+1][2]-p[i][2])<.05)add(new T3.CylinderGeometry(w/2,w/2,th,32),wat?"water":flo(c),p[i][0],p[i][1],p[i][2]-.02-th/2,{op,mats:wat?mat("water"):undefined});
 if(o.n&&p.length>1){const k=Math.floor((p.length-1)/2),a=p[k],b=p[k+1];lab((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+.1,o.n,"path")}});

/* ---------- 자동 돌벽 (던전) ---------- */
const WH=M.wall!==undefined?+M.wall:(OUT?0:1.1),WT=.32,WG=[];
const wallLine=(ax,ay,ux,uy,nx,ny,L,z,h,self,stepP)=>{const st=.2,t0=-WT,t1=L+WT,cl=[];
 for(let t=t0;t<t1-1e-6;t+=st){const tm=t+st/2,px=ax+ux*tm,py=ay+uy*tm,qx=px+nx*.25,qy=py+ny*.25;
  cl.push(!(inOther(px,py,self,-.05)||inOther(qx,qy,self,0)||nearDoor(px,py)))}
 let s0=-1;for(let i=0;i<=cl.length;i++){if(i<cl.length&&cl[i]){if(s0<0)s0=i}else if(s0>=0){const ta=t0+s0*st,tb=t0+i*st,tm=(ta+tb)/2,len=tb-ta;
   const g=new T3.BoxGeometry(len,h,WT);bake(g,ax+ux*tm+nx*WT/2,ay+uy*tm+ny*WT/2,z+h/2,-Math.atan2(uy,ux));WG.push(g);s0=-1}}};
if(WH>0){
 rooms.forEach(o=>{const h=o.wall!==undefined?+o.wall:WH;if(o.dim||h<=0||o.c=="water")return;const z=o.z||0;
  if(isR(o)){const n=Math.max(24,Math.round(2*PI*o.r/.3));for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,cx=Math.cos(a),cy=Math.sin(a),px=o.x+cx*o.r,py=o.y+cy*o.r;
    if(inOther(px,py,o,-.05)||inOther(px+cx*.25,py+cy*.25,o,0)||nearDoor(px,py))continue;const g=new T3.BoxGeometry(2*PI*o.r/n+.06,h,WT);bake(g,px+cx*WT/2,py+cy*WT/2,z+h/2,-Math.atan2(cx,-cy));WG.push(g)}return}
  const x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.d;
  wallLine(x0,y0,1,0,0,-1,o.w,z,h,o);wallLine(x1,y0,0,1,1,0,o.d,z,h,o);wallLine(x1,y1,-1,0,0,1,o.w,z,h,o);wallLine(x0,y1,0,-1,-1,0,o.d,z,h,o)});
 segs.forEach(s=>{const o=s.o,h=o.wall!==undefined?+o.wall:WH,c=o.c||"stone";if(o.dim||h<=0||c=="water"||Math.abs(s.b[2]-s.a[2])>=.05)return;
  const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],L=Math.hypot(dx,dy);if(L<.01)return;const ux=dx/L,uy=dy/L;
  [[-uy,ux],[uy,-ux]].forEach(([nx,ny])=>wallLine(s.a[0]+nx*s.w/2,s.a[1]+ny*s.w/2,ux,uy,nx,ny,L,s.a[2],h,s))})}
if(WG.length){const P=[],N=[],U=[];WG.forEach(g=>{wuv(g,tile("stone"));g=g.toNonIndexed();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...g.attributes.uv.array)});
 const mg=new T3.BufferGeometry();mg.setAttribute("position",new T3.Float32BufferAttribute(P,3));mg.setAttribute("normal",new T3.Float32BufferAttribute(N,3));mg.setAttribute("uv",new T3.Float32BufferAttribute(U,2));
 const me=new T3.Mesh(mg,mat(M.wallc||"stone"));me.castShadow=me.receiveShadow=true;G.add(me)}

/* ---------- 문 ---------- */
DOORS.forEach(o=>{const z=o.z!==undefined?o.z:hAt(o.x,o.y);let a=o.a;
 if(a===undefined){let best=1e9;a=0;rooms.forEach(r=>{if(isR(r))return;const inX=o.x>=r.x-.6&&o.x<=r.x+r.w+.6,inY=o.y>=r.y-.6&&o.y<=r.y+r.d+.6;
  [[Math.abs(o.y-r.y),0,inX],[Math.abs(o.y-r.y-r.d),0,inX],[Math.abs(o.x-r.x),90,inY],[Math.abs(o.x-r.x-r.w),90,inY]].forEach(([d,an,ok])=>{if(ok&&d<best){best=d;a=an}})})}
 const w=o.w||1.4,h=o.h||(WH>0?Math.max(1.7,WH+.6):2),GM=GMx(o.x,o.y,z,a),fc=OUT?"stone":"slab";
 [-1,1].forEach(s=>add(new T3.BoxGeometry(.24,h,.42),fc,s*(w/2+.12),0,h/2,{GM}));add(new T3.BoxGeometry(w+.48,.24,.42),fc,0,0,h+.12,{GM});
 if(!o.open){const c=o.c||"wood";add(new T3.BoxGeometry(w,h,.12),c=="wood"?"plank":c,0,0,h/2,{GM,op:o.dim?.4:1});
  if(c=="wood")[.25,.75].forEach(f=>add(new T3.BoxGeometry(w,.07,.16),"metal",0,0,h*f,{GM}))}
 lab(o.x,o.y,z+h+.35,o.n,"door")});

/* ---------- 물건 (석관·제단·탁자·기둥·우물) ---------- */
A(M.boxes).forEach(o=>{const rnd=isR(o),cx=rnd?o.x:o.x+o.w/2,cy=rnd?o.y:o.y+o.d/2,z=o.z!==undefined?o.z:hAt(cx,cy),h=o.h||1,c=o.c||"stone",k=c=="stone"?"slab":c=="wood"?"plank":c;
 add(rnd?new T3.CylinderGeometry(o.r,o.r*1.04,h,32):new T3.BoxGeometry(o.w,h,o.d),k,cx,cy,z+h/2,{rot:-(o.rot||0)*R,op:o.dim?.3:1});
 if(!rnd&&h<1.6&&!o.dim)add(new T3.BoxGeometry(o.w+.08,.08,o.d+.08),k,cx,cy,z+h-.04,{rot:-(o.rot||0)*R});
 lab(cx,cy,z+h+.15,o.n,"obj")});

/* ---------- 집 ---------- */
A(M.houses).forEach(o=>{const cx=o.x+o.w/2,cy=o.y+o.d/2,z=o.z!==undefined?o.z:hAt(cx,cy),h=o.h||3,GM=GMx(cx,cy,z,o.rot),op=o.dim?.35:1,wc=o.c||"plank";
 add(new T3.BoxGeometry(o.w,h,o.d),wc=="wood"?"plank":wc,0,0,h/2,{GM,op});
 add(new T3.BoxGeometry(o.w+.12,.35,o.d+.12),"stone",0,0,.17,{GM,op});
 const lo=Math.max(o.w,o.d),sh=Math.min(o.w,o.d),rh=o.flat?0:(o.rh||sh*.45),rc=o.rc||"roof";
 if(o.flat)add(new T3.BoxGeometry(o.w+.3,.25,o.d+.3),o.rc||"roof2",0,0,h+.12,{GM,op});
 else{const s=new T3.Shape();s.moveTo(-sh/2-.35,-.05);s.lineTo(sh/2+.35,-.05);s.lineTo(0,rh);s.closePath();const rg=new T3.ExtrudeGeometry(s,{depth:lo+.5,bevelEnabled:false});rg.translate(0,0,-(lo+.5)/2);
  if(o.w>=o.d)rg.rotateY(PI/2);add(rg,rc,0,0,h,{GM,op,t:2.5})}
 lab(cx,cy,z+h+rh+.3,o.n,"room")});

/* ---------- 나무·바위·언덕 ---------- */
const lumpy=(g,amp,seed)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(fbm(x*1.7+seed,z*1.7+y,seed,3)-.5)*amp;p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g};
A(M.trees).forEach((o,i)=>{if(Array.isArray(o))o={x:o[0],y:o[1],r:o[2]};const r=o.r||1.4,z=o.z!==undefined?o.z:hAt(o.x,o.y),lc=o.c||"moss";
 add(new T3.CylinderGeometry(r*.09,r*.14,r*1.3,8),"plank",o.x,o.y,z+r*.65,{t:1});
 [[0,1.55,0,1],[.45,1.3,.3,.7],[-.4,1.35,-.25,.72],[.1,2.05,-.1,.68]].forEach(([dx,dz,dy,s],j)=>add(lumpy(new T3.IcosahedronGeometry(r*s,1),.5,i*7+j),lc,o.x+dx*r,o.y+dy*r,z+dz*r,{t:1.5}));
 lab(o.x,o.y,z+r*2.9,o.n,"obj")});
A(M.rocks).forEach((o,i)=>{if(Array.isArray(o))o={x:o[0],y:o[1],r:o[2]};const r=o.r||.8,z=o.z!==undefined?o.z:hAt(o.x,o.y),g=lumpy(new T3.DodecahedronGeometry(r,1),.55,i*3+1);
 g.scale(1,.7,1);add(g,o.c||"rock",o.x,o.y,z+r*.3,{t:1.5});lab(o.x,o.y,z+r*1.1,o.n,"obj")});
A(M.hills).forEach(o=>{const r=o.r||6,h=o.h||2,z=o.z||0,g=new T3.SphereGeometry(r,40,14,0,2*PI,0,PI/2);g.scale(1,h/r,1);add(g,o.c||(OUT?"grass":"rock"),o.x,o.y,z-.05,{t:4});lab(o.x,o.y,z+h+.2,o.n,"room")});

/* ---------- 위치 표시 ---------- */
const bS=new T3.Box3().setFromObject(G),szS=bS.isEmpty()?10:Math.max(bS.max.x-bS.min.x,bS.max.z-bS.min.z);
const ms=M.ms||1;/* 실제 크기: 고리 반지름 0.55m(1.5m 칸 하나), 핀 높이 약 1.2m — 큰 적은 r로 */
const TC={me:0x1FB070,ally:0x3A8DDE,foe:0xE5484D,npc:0xB0ADA4,odd:0x9A70F0,item:0xF0B830};
const PM=new T3.MeshStandardMaterial({color:CL(0x2a2a2a),roughness:.4,metalness:.6});
A(M.marks).concat(A(M.tokens)).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],n:o[2],t:o[3]};const t=TC[o.t]?o.t:"npc",c=TC[t],z=o.z!==undefined?o.z:hAt(o.x,o.y),s=(o.s||1)*ms,rr=o.r||.55*s,g=new T3.Group();
 g.position.set(o.x,z,o.y);G.add(g);
 const mb=new T3.MeshBasicMaterial({color:CL(c),toneMapped:false}),md=new T3.MeshBasicMaterial({color:CL(c),transparent:true,opacity:.3,depthWrite:false,toneMapped:false}),
  mh=new T3.MeshStandardMaterial({color:CL(c),roughness:.25,metalness:.1,emissive:CL(c),emissiveIntensity:.35,envMapIntensity:1.2});
 const ring=new T3.Mesh(new T3.TorusGeometry(rr,Math.max(.06,rr*.12)*(o.r?.6:1),8,48),mb);ring.rotation.x=PI/2;ring.position.y=.07;g.add(ring);
 const disc=new T3.Mesh(new T3.CircleGeometry(rr,40),md);disc.rotation.x=-PI/2;disc.position.y=.05;g.add(disc);
 let top;
 if(t=="item"){const d=new T3.Mesh(new T3.OctahedronGeometry(.3*s),mh);d.position.y=.6*s;d.castShadow=true;g.add(d);top=1*s}
 else{const pl=new T3.Mesh(new T3.CylinderGeometry(.045*s,.045*s,.85*s,10),PM);pl.position.y=.43*s;pl.castShadow=true;g.add(pl);
  const hd=new T3.Mesh(new T3.SphereGeometry(.22*s,24,16),mh);hd.position.y=.95*s;hd.castShadow=true;g.add(hd);top=1.25*s}
 lab(o.x,o.y,z+top,o.n,"mark",c)});
A(M.texts).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],n:o[2]};lab(o.x,o.y,(o.z!==undefined?o.z:hAt(o.x,o.y))+.3,o.n,"text")});

/* ---------- 바닥 땅 ---------- */
const bb=new T3.Box3().setFromObject(G);if(bb.isEmpty())bb.set(new T3.Vector3(-5,0,-5),new T3.Vector3(5,1,5));
if(OUT||M.ground){const pad=Math.max(6,szS*.12),gw=bb.max.x-bb.min.x+pad*2,gd=bb.max.z-bb.min.z+pad*2,gz=(M.groundZ||0)-.06,gc=typeof M.ground=="string"?M.ground:"grass";
 add(new T3.BoxGeometry(gw,.3,gd),gc,(bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2,gz-.15,{cast:false})}

/* ---------- 조명 ---------- */
const ctr=bb.getCenter(new T3.Vector3()),rad=Math.max(3,bb.getBoundingSphere(new T3.Sphere()).radius);
sc.add(new T3.HemisphereLight(CL(MD.sky),CL(MD.gnd),MD.hi));
const dl=new T3.DirectionalLight(CL(MD.sun),MD.si);dl.position.set(ctr.x-rad*.7,ctr.y+rad*1.8,ctr.z-rad*.5);dl.target.position.copy(ctr);dl.castShadow=true;
dl.shadow.mapSize.set(SMALL?1024:2048,SMALL?1024:2048);Object.assign(dl.shadow.camera,{left:-rad*1.2,right:rad*1.2,top:rad*1.2,bottom:-rad*1.2,near:.1,far:rad*6});dl.shadow.bias=-.0004;dl.shadow.normalBias=.02;sc.add(dl,dl.target);

/* ---------- 렌더러·카메라 ---------- */
rw.outputEncoding=T3.sRGBEncoding;rw.toneMapping=T3.ACESFilmicToneMapping;rw.toneMappingExposure=MD.exp;
rw.setPixelRatio(Math.min(SMALL?1.5:2,window.devicePixelRatio||1));rw.shadowMap.enabled=true;rw.shadowMap.type=T3.PCFSoftShadowMap;
rw.domElement.style.display="block";W.prepend(rw.domElement);
const va=(M.view!==undefined?M.view:90)*R,tl=Math.min(88,Math.max(10,M.tilt!==undefined?M.tilt:50))*R;
const cam=new T3.OrthographicCamera(-1,1,1,-1,.1,rad*20);
cam.position.copy(ctr).add(new T3.Vector3(Math.cos(va)*Math.cos(tl),Math.sin(tl),Math.sin(va)*Math.cos(tl)).multiplyScalar(rad*5));cam.lookAt(ctr);cam.updateMatrixWorld();
const cs=[];for(const X of[bb.min.x,bb.max.x])for(const Y of[bb.min.y,bb.max.y])for(const Z of[bb.min.z,bb.max.z])cs.push(new T3.Vector3(X,Y,Z).applyMatrix4(cam.matrixWorldInverse));
const ex=Math.max(...cs.map(v=>Math.abs(v.x))),ey=Math.max(...cs.map(v=>Math.abs(v.y)))+.6;
const ctl=new T3.OrbitControls(cam,rw.domElement);ctl.target.copy(ctr);ctl.enablePan=true;ctl.screenSpacePanning=true;ctl.maxPolarAngle=1.45;ctl.minZoom=.5;ctl.maxZoom=8;ctl.update();
const fit=()=>{const w=W.clientWidth||680,h=W.clientHeight||440,a=w/h;let hx=ex*1.08,hy=ey*1.1;if(hx/hy>a)hy=hx/a;else hx=hy*a;cam.left=-hx;cam.right=hx;cam.top=hy;cam.bottom=-hy;cam.updateProjectionMatrix();rw.setSize(w,h)};
fit();ctl.saveState();

/* ---------- 이름표·나침반 ---------- */
const KO={mark:0,text:1,room:2,obj:3,door:4,path:5};
const ST={mark:"background:#fff;color:#1d1d1f;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.45);",
 room:"background:rgba(24,22,28,.8);color:#f4f1ea;border:1px solid rgba(255,255,255,.2);",
 obj:"background:rgba(24,22,28,.62);color:#e8e4da;",door:"background:rgba(96,62,30,.88);color:#fff3e0;",
 path:"background:rgba(24,22,28,.55);color:#e0ddd5;font-style:italic;",text:"background:rgba(255,236,170,.94);color:#4a3510;"};
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const draw=()=>{rw.render(sc,cam);const w=W.clientWidth,h=W.clientHeight,occ=[];let s="";
 LBL.slice().sort((a,b)=>KO[a.k]-KO[b.k]).forEach(L=>{const p=new T3.Vector3(L.x,L.z,L.y).project(cam);if(p.x<-1.05||p.x>1.05||p.y<-1.05||p.y>1.05)return;
  const px=(p.x+1)/2*w,py=(1-p.y)/2*h,fs=L.k=="mark"?12.5:L.k=="room"?12:11,lh=Math.round(fs+7),
   lw=Math.round([...L.t].reduce((a,ch)=>a+(ch.charCodeAt(0)>0x2e80?fs*1.02:fs*.6),0)+(L.k=="mark"?18:14));
  let X=Math.round(px-lw/2),Y=Math.round(L.k=="mark"?py-lh-2:py-lh/2),ok=false;
  const hit=(x,y)=>occ.some(q=>!(x+lw<q[0]||x>q[2]||y+lh<q[1]||y>q[3]));
  const sx=Math.round(lw/2+4),cand=L.k=="mark"?[[0,0],[sx,0],[-sx,0],[0,-1],[sx,-1],[-sx,-1],[0,-2],[0,-3]]:[[0,0],[0,-1],[0,1],[0,-2],[0,2],[0,-3],[0,3]];
  for(const[kx,ky]of cand)if(!hit(X+kx,Y+ky*(lh+2))){X+=kx;Y+=ky*(lh+2);ok=true;break}
  if(!ok&&(L.k=="door"||L.k=="path"||L.k=="obj"))return;
  occ.push([X,Y,X+lw,Y+lh]);
  s+=`<div style="position:absolute;left:${X}px;top:${Y}px;${ST[L.k]}font-size:${fs}px;line-height:${lh}px;padding:0 6px;border-radius:4px;white-space:nowrap;${L.c!==undefined?"border-left:4px solid #"+L.c.toString(16).padStart(6,"0")+";":""}">${esc(L.t)}</div>`});
 const p0=ctr.clone().project(cam),p1=ctr.clone().add(new T3.Vector3(0,0,-rad*.3)).project(cam),dx=(p1.x-p0.x)*w,dy=-(p1.y-p0.y)*h,an=Math.round(Math.atan2(dx,-dy)/R);
 s+=`<div style="position:absolute;right:8px;top:8px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.88);box-shadow:0 1px 3px rgba(0,0,0,.35)"><svg viewBox="-20 -20 40 40" width="40" height="40" style="display:block;transform:rotate(${an}deg)"><path d="M0,-4 L6,12 L0,8 L-6,12Z" fill="#d23c3c"/><text x="0" y="-10" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#333" transform="rotate(${-an} 0 -10)">북</text></svg></div>`;
 if(LB)LB.innerHTML=s};
ctl.addEventListener("change",draw);rw.domElement.addEventListener("dblclick",()=>{ctl.reset();draw()});
if(window.ResizeObserver)new ResizeObserver(()=>{fit();draw()}).observe(W);else addEventListener("resize",()=>{fit();draw()});
draw();
if(anim&&WN){const t0=performance.now(),loop=()=>{if(!rw.domElement.isConnected)return;const t=performance.now()-t0;WN.offset.set(t*.000012,t*.000018);rw.render(sc,cam);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
}};
