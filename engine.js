/* dnd-map-engine v7 — 간단 지도: 구조(방·길·문·집)와 위치 표시(동그라미 핀). three.js r128. window.DMAP(M) */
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
W.style.background=OUT?"linear-gradient(#e4edf3,#cfdcc6)":"radial-gradient(ellipse at 50% 35%,#3b3842,#131216)";
const sc=new T3.Scene(),G=new T3.Group();sc.add(G);
const PAL={stone:0xA39E92,dark:0x5A5650,wood:0x9A6A3C,plank:0xB08A5A,grass:0x86AD5A,dirt:0xB89A6C,sand:0xDCCBA0,water:0x3F86C8,metal:0x9AA0A8,
 roof:0xA4492A,roof2:0x6E5A48,rock:0x85817A,gold:0xD8B040,bone:0xE6DCC4,red:0xE24B4A,fire:0xF08A30,glow:0xB48CFF,green:0x2E9E6E,purple:0x7A5AC8,
 black:0x2A282C,moss:0x5E7A3E,snow:0xF2F4F6,brick:0xA86A50,white:0xEAE6DC};
const cv=c=>typeof c=="number"?c:PAL[c]!==undefined?PAL[c]:/^#[0-9a-f]{6}$/i.test(c||"")?parseInt(c.slice(1),16):PAL.stone;
const CL=h=>new T3.Color(h).convertSRGBToLinear();
sc.background=CL(OUT?0xdde8ee:0x1f1e23);
const MC={};
const mat=(c,op)=>{c=c||"stone";op=op||1;const k=c+"|"+op;if(MC[k])return MC[k];
 const m=new T3.MeshStandardMaterial({color:CL(cv(c)),roughness:c=="water"?.3:c=="metal"||c=="gold"?.45:.88,metalness:c=="metal"||c=="gold"?.35:0,flatShading:true});
 if(c=="red"||c=="glow"||c=="fire"){m.emissive=CL(cv(c));m.emissiveIntensity=.7}
 if(c=="water"&&op==1){m.transparent=true;m.opacity=.85}
 if(op<1){m.transparent=true;m.opacity=op;m.depthWrite=false}
 return MC[k]=m};
const put=(par,geo,c,x,y,z,op)=>{const o=new T3.Mesh(geo,mat(c,op));o.position.set(x,z,y);o.castShadow=!(op<1);o.receiveShadow=true;par.add(o);return o};
const mesh=(geo,c,x,y,z,op)=>put(G,geo,c,x,y,z,op);
const EM=new T3.LineBasicMaterial({color:0,transparent:true,opacity:.35});
const edges=o=>{o.add(new T3.LineSegments(new T3.EdgesGeometry(o.geometry),EM));return o};
const LBL=[],lab=(x,y,z,t,k,c)=>{if(t!==undefined&&t!==null&&t!=="")LBL.push({x,y,z,t:String(t),k,c})};
const line=(pts,c,dash)=>{const g=new T3.BufferGeometry().setFromPoints(pts.map(p=>new T3.Vector3(p[0],p[2],p[1])));
 const l=new T3.Line(g,dash?new T3.LineDashedMaterial({color:c,dashSize:.5,gapSize:.35}):new T3.LineBasicMaterial({color:c}));if(dash)l.computeLineDistances();G.add(l);return l};
const TH=OUT?.15:.45,rooms=A(M.rooms),paths=A(M.paths);
const isR=o=>o.r!==undefined&&o.w===undefined;
const inRoom=(o,x,y)=>isR(o)?Math.hypot(x-o.x,y-o.y)<=o.r+.01:x>=o.x-.01&&x<=o.x+o.w+.01&&y>=o.y-.01&&y<=o.y+o.d+.01;
paths.forEach(o=>{let last=null;o._p=A(o.p).map(q=>{let z=q[2];if(z===undefined){const r=rooms.find(r=>inRoom(r,q[0],q[1]));z=r?(r.z||0):last!==null?last:0}last=z;return[q[0],q[1],z]})});
const hAt=(x,y)=>{for(const r of rooms)if(inRoom(r,x,y))return r.z||0;
 for(const o of paths){const p=o._p,w=(o.w||(OUT?3:1.5))/2;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1,
  t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L2));if(Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y)<=w+.01)return a[2]+(b[2]-a[2])*t}}
 return 0};
const cell=M.grid?(M.grid===true?1.5:+M.grid||1.5):0;

/* 방·마당 */
rooms.forEach(o=>{const z=o.z||0,th=o.th||TH,op=o.dim?.3:1,c=o.c||(OUT?"dirt":"stone"),lc=o.dim?0x9a9a9a:(c=="water"?0x1a3a5a:0x24201c),zz=z+.02;
 if(isR(o)){mesh(new T3.CylinderGeometry(o.r,o.r,th,48),c,o.x,o.y,z-th/2,op);const pts=[];for(let i=0;i<=64;i++){const a=i/64*2*PI;pts.push([o.x+Math.cos(a)*o.r,o.y+Math.sin(a)*o.r,zz])}line(pts,lc,o.dim);lab(o.x,o.y,z+.05,o.n,"room");return}
 mesh(new T3.BoxGeometry(o.w,th,o.d),c,o.x+o.w/2,o.y+o.d/2,z-th/2,op);
 const x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.d;line([[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],[x0,y0,zz]],lc,o.dim);
 if(cell&&!o.dim){const v=[];for(let x=x0+cell;x<x1-.01;x+=cell)v.push(x,zz,y0,x,zz,y1);for(let y=y0+cell;y<y1-.01;y+=cell)v.push(x0,zz,y,x1,zz,y);
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(v,3));G.add(new T3.LineSegments(g,new T3.LineBasicMaterial({color:0,transparent:true,opacity:.2})))}
 lab(x0+o.w/2,y0+o.d/2,z+.05,o.n,"room")});

/* 길·복도·계단·강 */
paths.forEach(o=>{const p=o._p,w=o.w||(OUT?3:1.5),c=o.c||(OUT?"dirt":"stone"),op=o.dim?.3:1,th=c=="water"?.12:TH;
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ang=-Math.atan2(dy,dx),dz=b[2]-a[2];if(L<.01)continue;
  if(Math.abs(dz)<.05){mesh(new T3.BoxGeometry(L,th,w),c,(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]-.02-th/2,op).rotation.y=ang}
  else{const n=Math.max(2,Math.round(Math.abs(dz)/.3)),bot=Math.min(a[2],b[2])-TH;
   for(let s=0;s<n;s++){const t=(s+.5)/n,top=a[2]+dz*s/(n-1)-.02,h=Math.max(.05,top-bot);
    edges(mesh(new T3.BoxGeometry(L/n,h,w),c,a[0]+dx*t,a[1]+dy*t,bot+h/2,op)).rotation.y=ang}}}
 for(let i=1;i<p.length-1;i++)if(Math.abs(p[i][2]-p[i-1][2])<.05&&Math.abs(p[i+1][2]-p[i][2])<.05)mesh(new T3.CylinderGeometry(w/2,w/2,th,24),c,p[i][0],p[i][1],p[i][2]-.02-th/2,op);
 if(o.n&&p.length>1){const k=Math.floor((p.length-1)/2),a=p[k],b=p[k+1];lab((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+.1,o.n,"path")}});

/* 문 */
A(M.doors).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],n:o[2]};const z=o.z!==undefined?o.z:hAt(o.x,o.y);let a=o.a;
 if(a===undefined){let best=1e9;a=0;rooms.forEach(r=>{if(isR(r))return;const inX=o.x>=r.x-.6&&o.x<=r.x+r.w+.6,inY=o.y>=r.y-.6&&o.y<=r.y+r.d+.6;
  [[Math.abs(o.y-r.y),0,inX],[Math.abs(o.y-r.y-r.d),0,inX],[Math.abs(o.x-r.x),90,inY],[Math.abs(o.x-r.x-r.w),90,inY]].forEach(([d,an,ok])=>{if(ok&&d<best){best=d;a=an}})})}
 const w=o.w||1.4,h=o.h||2,c=o.c||"wood",g=new T3.Group();g.position.set(o.x,z,o.y);g.rotation.y=-a*R;G.add(g);
 [-1,1].forEach(s=>put(g,new T3.BoxGeometry(.18,h,.3),"dark",s*(w/2+.09),0,h/2));put(g,new T3.BoxGeometry(w+.36,.18,.3),"dark",0,0,h+.09);
 if(!o.open)edges(put(g,new T3.BoxGeometry(w,h,.14),c,0,0,h/2,o.dim?.4:1));
 lab(o.x,o.y,z+h+.35,o.n,"door")});

/* 물건(상자·석관·제단·기둥·우물) */
A(M.boxes).forEach(o=>{const rnd=isR(o),cx=rnd?o.x:o.x+o.w/2,cy=rnd?o.y:o.y+o.d/2,z=o.z!==undefined?o.z:hAt(cx,cy),h=o.h||1,c=o.c||"stone",op=o.dim?.3:1;
 const m=edges(mesh(rnd?new T3.CylinderGeometry(o.r,o.r,h,28):new T3.BoxGeometry(o.w,h,o.d),c,cx,cy,z+h/2,op));if(o.rot)m.rotation.y=-o.rot*R;
 lab(cx,cy,z+h+.15,o.n,"obj")});

/* 집 */
A(M.houses).forEach(o=>{const cx=o.x+o.w/2,cy=o.y+o.d/2,z=o.z!==undefined?o.z:hAt(cx,cy),h=o.h||3,g=new T3.Group();g.position.set(cx,z,cy);g.rotation.y=-(o.rot||0)*R;G.add(g);
 edges(put(g,new T3.BoxGeometry(o.w,h,o.d),o.c||"plank",0,0,h/2,o.dim?.35:1));
 const lo=Math.max(o.w,o.d),sh=Math.min(o.w,o.d),rh=o.flat?0:(o.rh||sh*.45);
 if(o.flat)put(g,new T3.BoxGeometry(o.w+.3,.25,o.d+.3),o.rc||"roof2",0,0,h+.12);
 else{const s=new T3.Shape();s.moveTo(-sh/2-.3,0);s.lineTo(sh/2+.3,0);s.lineTo(0,rh);s.closePath();const rg=new T3.ExtrudeGeometry(s,{depth:lo+.4,bevelEnabled:false});rg.translate(0,0,-(lo+.4)/2);
  const rf=new T3.Mesh(rg,mat(o.rc||"roof",o.dim?.35:1));rf.position.y=h;rf.castShadow=rf.receiveShadow=true;if(o.w>=o.d)rf.rotation.y=PI/2;g.add(rf)}
 lab(cx,cy,z+h+rh+.3,o.n,"room")});

/* 나무·바위·언덕 */
A(M.trees).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],r:o[2]};const r=o.r||1.4,z=o.z!==undefined?o.z:hAt(o.x,o.y);
 mesh(new T3.CylinderGeometry(r*.1,r*.14,r*1.1,6),"wood",o.x,o.y,z+r*.55);mesh(new T3.IcosahedronGeometry(r,0),o.c||"moss",o.x,o.y,z+r*1.6);lab(o.x,o.y,z+r*2.7,o.n,"obj")});
A(M.rocks).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],r:o[2]};const r=o.r||.8,z=o.z!==undefined?o.z:hAt(o.x,o.y);
 const m=mesh(new T3.DodecahedronGeometry(r,0),o.c||"rock",o.x,o.y,z+r*.35);m.scale.y=.7;m.rotation.y=o.x*1.7+o.y;lab(o.x,o.y,z+r*1.1,o.n,"obj")});
A(M.hills).forEach(o=>{const r=o.r||6,h=o.h||2,z=o.z||0,m=mesh(new T3.SphereGeometry(r,32,12,0,2*PI,0,PI/2),o.c||(OUT?"grass":"rock"),o.x,o.y,z-.05);m.scale.y=h/r;lab(o.x,o.y,z+h+.2,o.n,"room")});

/* 위치 표시 */
const bS=new T3.Box3().setFromObject(G),szS=bS.isEmpty()?10:Math.max(bS.max.x-bS.min.x,bS.max.z-bS.min.z);
const ms=M.ms||Math.min(4,Math.max(1,szS/22));
const TC={me:0x1FB070,ally:0x3A8DDE,foe:0xE5484D,npc:0xB0ADA4,odd:0x9A70F0,item:0xF0B830};
A(M.marks).concat(A(M.tokens)).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],n:o[2],t:o[3]};const t=TC[o.t]?o.t:"npc",c=TC[t],z=o.z!==undefined?o.z:hAt(o.x,o.y),s=(o.s||1)*ms,rr=o.r||.55*s,g=new T3.Group();
 g.position.set(o.x,z,o.y);G.add(g);
 const mb=new T3.MeshBasicMaterial({color:CL(c)}),md=new T3.MeshBasicMaterial({color:CL(c),transparent:true,opacity:.3,depthWrite:false}),
  mh=new T3.MeshStandardMaterial({color:CL(c),roughness:.45,emissive:CL(c),emissiveIntensity:.3});
 const ring=new T3.Mesh(new T3.TorusGeometry(rr,Math.max(.06,rr*.12)*(o.r?.6:1),8,48),mb);ring.rotation.x=PI/2;ring.position.y=.07;g.add(ring);
 const disc=new T3.Mesh(new T3.CircleGeometry(rr,40),md);disc.rotation.x=-PI/2;disc.position.y=.05;g.add(disc);
 let top;
 if(t=="item"){const d=new T3.Mesh(new T3.OctahedronGeometry(.3*s),mh);d.position.y=.6*s;d.castShadow=true;g.add(d);top=1*s}
 else{const pl=new T3.Mesh(new T3.CylinderGeometry(.045*s,.045*s,.85*s,8),new T3.MeshStandardMaterial({color:0x3a3a3a}));pl.position.y=.43*s;pl.castShadow=true;g.add(pl);
  const hd=new T3.Mesh(new T3.SphereGeometry(.22*s,20,14),mh);hd.position.y=.95*s;hd.castShadow=true;g.add(hd);top=1.25*s}
 lab(o.x,o.y,z+top,o.n,"mark",c)});
A(M.texts).forEach(o=>{if(Array.isArray(o))o={x:o[0],y:o[1],n:o[2]};lab(o.x,o.y,(o.z!==undefined?o.z:hAt(o.x,o.y))+.3,o.n,"text")});

/* 바닥 땅 */
const bb=new T3.Box3().setFromObject(G);if(bb.isEmpty())bb.set(new T3.Vector3(-5,0,-5),new T3.Vector3(5,1,5));
if(OUT||M.ground){const pad=Math.max(6,szS*.12),gw=bb.max.x-bb.min.x+pad*2,gd=bb.max.z-bb.min.z+pad*2,gz=(M.groundZ||0)-.06;
 mesh(new T3.BoxGeometry(gw,.3,gd),typeof M.ground=="string"?M.ground:"grass",(bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2,gz-.15).castShadow=false}

/* 빛 */
const ctr=bb.getCenter(new T3.Vector3()),rad=Math.max(3,bb.getBoundingSphere(new T3.Sphere()).radius);
sc.add(new T3.HemisphereLight(0xffffff,OUT?0x6a6050:0x3a3440,OUT?1.1:.75));
const dl=new T3.DirectionalLight(0xfff4e6,OUT?1.3:.85);dl.position.set(ctr.x-rad*.6,ctr.y+rad*2,ctr.z-rad*.9);dl.target.position.copy(ctr);dl.castShadow=true;
dl.shadow.mapSize.set(2048,2048);Object.assign(dl.shadow.camera,{left:-rad*1.3,right:rad*1.3,top:rad*1.3,bottom:-rad*1.3,near:.1,far:rad*6});dl.shadow.bias=-.0005;sc.add(dl,dl.target);

/* 카메라 */
const rw=new T3.WebGLRenderer({antialias:true,alpha:true});rw.outputEncoding=T3.sRGBEncoding;rw.setPixelRatio(Math.min(2,window.devicePixelRatio||1));rw.shadowMap.enabled=true;rw.shadowMap.type=T3.PCFSoftShadowMap;
rw.domElement.style.display="block";W.prepend(rw.domElement);
const va=(M.view!==undefined?M.view:90)*R,tl=Math.min(88,Math.max(10,M.tilt!==undefined?M.tilt:50))*R;
const cam=new T3.OrthographicCamera(-1,1,1,-1,.1,rad*20);
cam.position.copy(ctr).add(new T3.Vector3(Math.cos(va)*Math.cos(tl),Math.sin(tl),Math.sin(va)*Math.cos(tl)).multiplyScalar(rad*5));cam.lookAt(ctr);cam.updateMatrixWorld();
const cs=[];for(const X of[bb.min.x,bb.max.x])for(const Y of[bb.min.y,bb.max.y])for(const Z of[bb.min.z,bb.max.z])cs.push(new T3.Vector3(X,Y,Z).applyMatrix4(cam.matrixWorldInverse));
const ex=Math.max(...cs.map(v=>Math.abs(v.x-0))),ey=Math.max(...cs.map(v=>Math.abs(v.y)))+.6;
const ctl=new T3.OrbitControls(cam,rw.domElement);ctl.target.copy(ctr);ctl.enablePan=true;ctl.screenSpacePanning=true;ctl.maxPolarAngle=1.45;ctl.minZoom=.5;ctl.maxZoom=8;ctl.update();
const fit=()=>{const w=W.clientWidth||680,h=W.clientHeight||440,a=w/h;let hx=ex*1.08,hy=ey*1.1;if(hx/hy>a)hy=hx/a;else hx=hy*a;cam.left=-hx;cam.right=hx;cam.top=hy;cam.bottom=-hy;cam.updateProjectionMatrix();rw.setSize(w,h)};
fit();ctl.saveState();

/* 이름표·나침반 */
const KO={mark:0,text:1,room:2,obj:3,door:4,path:5};
const ST={mark:"background:#fff;color:#1d1d1f;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.4);",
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
}};
