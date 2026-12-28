import {Scene,PerspectiveCamera,WebGLRenderer,BufferGeometry,BufferAttribute,Mesh,Points,MeshStandardMaterial,MeshBasicMaterial,ShaderMaterial,HemisphereLight,DirectionalLight,Group,Color,DoubleSide,CanvasTexture,PlaneGeometry,Vector3,RepeatWrapping,SRGBColorSpace,LineSegments,LineBasicMaterial} from 'three';
import D from './data.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- example data ---------- */
const M=[['height','Height',148,186,168],['shoulder','Shoulders',35,47,39.5],['bust','Bust',78,124,94],['waist','Waist',58,110,76],['hip','Hips',84,130,102]];
const PEOPLE=[{height:168,shoulder:39.5,bust:94,waist:76,hip:102},{height:156,shoulder:38,bust:84,waist:65,hip:90},{height:176,shoulder:43,bust:111,waist:95,hip:117}];
const EASE={shoulder:0,bust:7,waist:7,hip:6};
const SIZES=[['XS',37.4,87,69,94,106],['S',38.5,93,75,100,107.5],['M',39.6,99,81,107,109],['L',41,106,88,114,110.5],['XL',42.6,114,97,122,112],['XXL',44.4,123,107,131,113.5]].map(a=>({name:a[0],shoulder:a[1],bust:a[2],waist:a[3],hip:a[4],length:a[5]}));
const goodLength=h=>h*.649;
function area(k,g,b){ // difference between dress and body, in cm, against the room the dress is cut with
  const room=k==='length'?g.length-goodLength(b.height):g[k]-b[k],d=room-(EASE[k]||0),f=k==='shoulder'?2.6:k==='length'?.9:1;const e=d*f;
  let word=e<-7?'Too tight':e<-3.5?'Close fit':e<=3.5?'Perfect Fit':e<=8?'Slightly Loose':'More Relaxed Fit';
  if(k==='length')word=e<-3.5?'Shorter Length':e<=3.5?'Perfect Fit':'Longer Length';
  return{k,room,e,word,t:cl(Math.sign(e)*Math.max(0,Math.abs(e)-2)/9,-1,1)}}
const KEYS=['shoulder','bust','waist','hip','length'];
const fitOf=(g,b)=>KEYS.map(k=>area(k,g,b));
const cost=(g,b)=>fitOf(g,b).reduce((s,a)=>s+(a.k==='length'?.3:1)*(a.e<0?2.2*a.e*a.e:a.e*a.e),0);
const AT={shoulder:'shoulders',bust:'bust',waist:'waist',hip:'hips'};
const off=(g,b)=>fitOf(g,b).filter(a=>a.k!=='length'&&(a.e<-7||a.e>14)); // places where a size cannot be worn well
const best=b=>{const ok=SIZES.filter(g=>!off(g,b).length);return(ok.length?ok:SIZES).reduce((m,g)=>cost(g,b)<cost(m,b)?g:m)};
const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0];
const where=(g,b)=>{const o=off(g,b),q=s=>o.filter(a=>s*a.e>0).map(a=>AT[a.k]),t=q(-1),w=q(1);return[t.length?'too tight at the '+list(t):'',w.length?'too wide at the '+list(w):''].filter(Boolean).join(' and ')};
/* ---------- meshes ---------- */
const un=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
function load(o){const p=Float32Array.from(un(o.p,Int16Array),v=>v/150),w=Float32Array.from(un(o.w,Uint8Array),v=>v/255),x=Float32Array.from(un(o.x,Uint8Array)),i=un(o.i,Uint16Array),q=new Float32Array(o.n*4);
  for(let n=0;n<o.n;n++){const X=Math.abs(p[n*3]),Y=p[n*3+1],Z=p[n*3+2];let be=1e9,S=0;for(let a=0;a<2;a++){const A=D.ARM[a],B=D.ARM[a+1],d=B.map((v,e)=>v-A[e]),L=Math.hypot(...d);let t=((X-A[0])*d[0]+(Y-A[1])*d[1]+(Z-A[2])*d[2])/L/L;t=a?Math.max(0,t):cl(t,0,1);const P=A.map((v,e)=>v+d[e]*t),r=Math.hypot(X-P[0],Y-P[1],Z-P[2]);if(r<be){be=r;q.set([P[0],P[1],P[2],S+t*L],n*4)}S+=L}}
  const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(p),3));g.setAttribute('base',new BufferAttribute(p,3));g.setAttribute('extra',new BufferAttribute(x,1));g.setAttribute('arm',new BufferAttribute(w,1));g.setIndex(new BufferAttribute(i,1));return{g,p,w,q,n:o.n}}
const hull=p=>{p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const s=[];for(const x of q){while(s.length>1&&c(s[s.length-2],s[s.length-1],x)<=0)s.pop();s.push(x)}s.pop();return s},u=[...h(p),...h(p.slice().reverse())];return{u,c:u.reduce((s,a,i)=>{const b=u[(i+1)%u.length];return s+Math.hypot(a[0]-b[0],a[1]-b[1])},0)}};
// the solved hull, read at the same shares of its length as the stored tape
const follow=(H,{u,c})=>{const L=(q,i)=>{const a=q[i],b=q[(i+1)%q.length];return Math.hypot(a[0]-b[0],a[1]-b[1])};let T=0;H.forEach((_,i)=>T+=L(H,i));let s=0,j=0,at=0;return H.map((_,i)=>{const w=s/T*c;s+=L(H,i);while(j<u.length-1&&at+L(u,j)<w)at+=L(u,j++);const a=u[j],b=u[(j+1)%u.length],t=cl((w-at)/(L(u,j)||1),0,1);return[mix(a[0],b[0],t),mix(a[1],b[1],t)]})};
function slice(m,y){const I=m.g.index.array,o=[];for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const a=I[i+e],b=I[i+(e+1)%3];if(a>b||m.w[a]>.5||m.w[b]>.5)continue;const A=m.p[a*3+1]-y,B=m.p[b*3+1]-y;if((A<0)!==(B<0))o.push([a,b,A/(A-B)])}return o}
const body=load(D.body),dress=load(D.dress);dress.g.setAttribute('color',new BufferAttribute(new Float32Array(dress.n*3),3));
body.cut=slice(body,121);dress.cut=slice(dress,121);
const track=(rows,y)=>{if(y<=rows[0][0])return rows[0][1];for(let i=1;i<rows.length;i++)if(y<rows[i][0]){const a=rows[i-1],b=rows[i];return mix(a[1],b[1],sm((y-a[0])/(b[0]-a[0])))}return rows[rows.length-1][1]};
const bodyScale=b=>({h:b.height/168,s:b.shoulder/39,b:b.bust/D.B.bust,w:b.waist/D.B.waist,p:b.hip/D.B.hip});
const tracks=(r,g)=>{const soft=1+(r.b-1)*.35;return{x:[[0,g?r.p:1+(r.p-1)*.25],[12,g?r.p:1+(r.p-1)*.3],[45,g?r.p:1+(r.p-1)*.55],[87,r.p],[104,r.w],[121,r.b],[133,r.s],[144,soft],[152,1]],z:[[0,g?r.p:1],[12,g?r.p:1+(r.p-1)*.3],[45,g?r.p:1+(r.p-1)*.55],[87,r.p],[104,r.w],[121,r.b],[134,1+(r.b-1)*.6],[144,soft],[152,1]]}};
function shape(m,b,G){const B=bodyScale(b),h=B.h;let r={...B},hem=0,ez=0;
  if(G){const c=(k)=>Math.max(G[k],b[k]+4.5)/D.G[k];r={h,s:Math.max(G.shoulder,b.shoulder-.4)/39,b:c('bust'),w:c('waist'),p:c('hip')};hem=143*h-G.length;ez=cl((G.hip-b.hip-2)/14,0,1.4)}
  const pos=m.g.attributes.position.array,p=m.p,q=m.q,w=m.w,ra=1+.55*((B.b+B.w)/2-1)+(G?cl((G.bust-b.bust-7)/70,-.03,.2):0),fat=Math.max(0,B.p-1,(B.w-1)*.8);
  // the armpits move with the arm, so the bust scale is solved until the tape reads the asked number
  const want=r.b*(G?D.G:D.B).bust,arm=(n)=>{const j=n*4,x=p[n*3],sg=x<0?-1:1,s=q[j+3];return[(q[j]+15.6*(B.s-1)+cl(s/45,0,1.4)*fat*15)*sg+(x-q[j]*sg)*ra,q[j+2]+(p[n*3+2]-q[j+2])*ra]};
  const at=n=>{const a=arm(n),k=w[n];return[mix(p[n*3]*r.b,a[0],k),mix(p[n*3+2]*r.b,a[1],k)]};
  for(let e=0;e<4;e++){const o=hull(m.cut.map(([a,b,t])=>{const A=at(a),B=at(b);return[mix(A[0],B[0],t),mix(A[1],B[1],t)]}));m.tape=o;r.b*=1+(want/o.c-1)*1.1}
  const T=tracks(r,!!G);
  for(let n=0;n<m.n;n++){const i=n*3,x=p[i],y=p[i+1],z=p[i+2],sg=x<0?-1:1;let X=x*track(T.x,y),Z=z*track(T.z,y),Y=y*h;
    if(G&&y<87){const t=(87-y)/(87-D.HEM);Y=mix(87*h,hem,t);const a=Math.atan2(z,x),f=sm(cl(t*1.15,0,1))*(.45+1.5*ez)*(Math.sin(a*8+.6)+.45*Math.sin(a*13+2));const L=Math.hypot(X,Z)||1;X+=X/L*f;Z+=Z/L*f}
    const k=w[n];if(k>0){const j=n*4,s=q[j+3],dx=15.6*(B.s-1)+cl(s/45,0,1.4)*fat*15,ax=(q[j]+dx)*sg,XA=ax+(x-q[j]*sg)*ra,YA=(q[j+1]+(y-q[j+1])*ra)*h,ZA=q[j+2]+(z-q[j+2])*ra;X=mix(X,XA,k);Y=mix(Y,YA,k);Z=mix(Z,ZA,k)}
    pos[i]=X;pos[i+1]=Y;pos[i+2]=Z}
  m.g.attributes.position.needsUpdate=true;m.g.computeVertexNormals()}
const C={tight:new Color('#a81f16'),ok:new Color('#f3e8d3'),loose:new Color('#1f6f7c')};
function paint(b,G,on){const c=dress.g.attributes.color.array,f=Object.fromEntries(fitOf(G,b).map(a=>[a.k,a.t])),R=[[D.HEM,f.length],[D.HEM+13,mix(f.length,f.hip,.35)*.6],[66,f.hip*.75],[87,f.hip],[104,f.waist],[121,f.bust],[134,f.shoulder]],o=new Color();
  for(let n=0;n<dress.n;n++){let t=on?track(R,dress.p[n*3+1]):0;const k=dress.w[n];if(on&&k>0)t=mix(t,f.shoulder*(1-.5*cl(dress.q[n*4+3]/23,0,1)),k);o.copy(C.ok).lerp(t<0?C.tight:C.loose,Math.pow(Math.abs(t),.85));c.set([o.r,o.g,o.b],n*3)}
  dress.g.attributes.color.needsUpdate=true}
/* ---------- scene ---------- */
const box=$('#stage'),cv=$('#view');let R;
try{R=new WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){document.body.classList.add('nogl')}
const scene=new Scene(),cam=new PerspectiveCamera(24,1,50,1500),fig=new Group();scene.add(fig);
scene.add(new HemisphereLight('#ffffff','#c4b09f',1.5));const key=new DirectionalLight('#fff4e6',1.75);key.position.set(-120,230,190);scene.add(key);const fill=new DirectionalLight('#fff6ea',1.05);fill.position.set(60,40,260);scene.add(fill);const rim=new DirectionalLight('#dfeaf0',1.0);rim.position.set(160,120,-160);scene.add(rim);
const U={build:{value:0},drop:{value:999},scan:{value:999},seen:{value:0},px:{value:2},hot:{value:0}};
const patch=(mat,v,f)=>{mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 base;attribute float extra;attribute float arm;varying vec3 vB;varying float vE;varying float vA;varying float vY;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=base;vE=extra;vA=arm;vY=position.y;');s.fragmentShader='uniform float build;uniform float drop;varying vec3 vB;varying float vE;varying float vA;varying float vY;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+f)};return mat};
const skin=patch(new MeshStandardMaterial({color:'#c7b496',roughness:.7}),0,'if(vY>build)discard;if(vE>.5&&vY>drop+3.)discard;float sx=abs(vB.x);float suit=smoothstep(55.,55.5,vB.y)*(1.-smoothstep(.0,.5,vB.y-136.-.045*sx*sx+(vB.z>0.?.35*vB.z:0.)))*(1.-smoothstep(.93,.96,vA));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.052,.043),suit);');
const cloth=patch(new MeshStandardMaterial({vertexColors:true,roughness:.88,side:DoubleSide}),0,`if(vY<drop)discard;
float e=vE/20.;float ln=0.;ln=max(ln,1.-smoothstep(.06,.2,abs(e-1.7)));ln=max(ln,.8*(1.-smoothstep(.08,.24,abs(vB.y-104.))) *step(vA,.4));ln=max(ln,.7*(1.-smoothstep(.02,.06,abs(vA-.5))));
diffuseColor.rgb*=1.-.3*ln;if(!gl_FrontFacing)diffuseColor.rgb*=.62;`);
const solid=new Mesh(body.g,skin),wear=new Mesh(dress.g,cloth);fig.add(solid,wear);solid.frustumCulled=wear.frustumCulled=false;
const dots=new Points(body.g,new ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`uniform float build,scan,seen,px;varying float a;varying float h;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);float face=smoothstep(-.05,.45,n.z);float under=step(scan,position.y);h=1.-smoothstep(0.,5.,abs(position.y-scan));a=face*max(seen,mix(.16,.95,under));if(position.y<build)a=0.;gl_Position=projectionMatrix*m;gl_PointSize=px*(1.+1.2*h);}`,fragmentShader:`varying float a;varying float h;void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25||a<.02)discard;gl_FragColor=vec4(mix(vec3(.93,.87,.77),vec3(1.),h),a);}`}));dots.frustumCulled=false;fig.add(dots);
{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(50,22,18,.42)');g.addColorStop(1,'rgba(50,22,18,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const m=new Mesh(new PlaneGeometry(105,80),new MeshBasicMaterial({map:new CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-.4;scene.add(m)}
/* the light bar of the scan */
const beam=new LineSegments(new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array([-60,0,0,60,0,0]),3)),new LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.9}));beam.visible=false;scene.add(beam);
/* measuring tapes, laid round the figure at the measured heights */
const tape=(()=>{const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle='#f6d768';x.fillRect(0,0,512,64);x.fillStyle='#3a1a17';for(let i=0;i<20;i++){x.fillRect(i*25.6,0,i%5?3:5,i%5?22:40)}const t=new CanvasTexture(c);t.wrapS=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.anisotropy=4;return t})();
const LV={bust:121,waist:104,hip:87},rings={};
for(const k in LV){const N=D.H[k].length+1,g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(N*6),3));const uv=new Float32Array(N*4),I=[];let s=0;for(let i=0;i<N;i++){const p=D.H[k][i%(N-1)],o=D.H[k][(i+N-2)%(N-1)];if(i)s+=Math.hypot(p[0]-o[0],p[1]-o[1]);uv.set([s/20,0,s/20,1],i*4);if(i)I.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}g.setAttribute('uv',new BufferAttribute(uv,2));g.setIndex(I);const m=new Mesh(g,new MeshBasicMaterial({map:tape,side:DoubleSide}));m.frustumCulled=false;m.visible=false;fig.add(m);rings[k]=m}
function layTapes(b){for(const k in LV){const m=rings[k],a=m.geometry.attributes.position.array,own=k==='bust'&&body.tape,H=own?follow(D.H[k],own):D.H[k],s=own?1:b[k]/D.B[k],off=own?.8:.5,y=LV[k]*b.height/168;for(let i=0;i<=H.length;i++){const p=H[i%H.length],x=p[0]*s,z=p[1]*s,L=Math.hypot(x,z)||1,X=x+x/L*off,Z=z+z/L*off;a.set([X,y-1,Z,X,y+1,Z],i*6)}m.geometry.attributes.position.needsUpdate=true}}
/* ---------- state ---------- */
const S={step:0,scan:0,to:{...PEOPLE[0]},now:{...PEOPLE[0]},size:best(PEOPLE[0]),g:null,picked:false,map:true,near:false,rot:0,rotTo:0,zoom:0,busy:false};S.g={...S.size};
let dirty=true,moved=true;const anim=[];
const play=(ms,f,done)=>{if(calm)ms=1;const a={t:0,ms,f,done};anim.push(a);dirty=true;return a};
function size(){const r=box.getBoundingClientRect();if(!R||!r.width)return;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix();U.px.value=Math.max(1.6,r.height/330)*Math.min(devicePixelRatio||1,2);dirty=true}
function aim(){const H=S.now.height,far=Math.tan(cam.fov*Math.PI/360),z=sm(S.zoom),sc=S.step===0,vis=sc?H*1.34:mix(H*1.13,H*.66,z),wide=mix(104,78,z)/cam.aspect,d=Math.max(vis,wide)/2/far;const y=sc?H*.475:mix(H*.5,H*.66,z);cam.position.set(0,y+8,d);cam.lookAt(0,y,0);const bh=box.clientHeight;beam.scale.x=Math.min((bh-28)*.6,box.clientWidth-28)/2*(d*2*far/bh)/60*.97}
const tags=Object.fromEntries($$('#tags [data-k]').map(e=>[e.dataset.k,e])),lines=Object.fromEntries($$('#lead [data-k]').map(e=>[e.dataset.k,e])),v=new Vector3();
function place(){const w=box.clientWidth,h=box.clientHeight,show=S.step>0&&!S.busy,b=S.now,F=S.step===2?Object.fromEntries(fitOf(S.g,b).map(a=>[a.k,a])):null,c=Math.cos(fig.rotation.y),s=Math.sin(fig.rotation.y);const used={};
  for(const k in tags){const e=tags[k],l=lines[k];const on=show&&(k==='length'?S.step===2:k==='height'?S.step===1:true);e.style.visibility=l.style.visibility=on?'visible':'hidden';if(!on)continue;
    const val=e.lastElementChild,txt=F?(k==='length'?F.length.word:F[k].room>=0?(k==='shoulder'?(F[k].room<.75?'matches':Math.round(F[k].room)+' cm wider'):Math.round(F[k].room)+' cm room'):k==='shoulder'?(F[k].room>-.75?'matches':Math.round(-F[k].room)+' cm narrower'):Math.max(1,Math.round(-F[k].room))+' cm short'):fmt(b[k]);if(val.textContent!==txt)val.textContent=txt;e.dataset.fit=F?(F[k].e<-3.5?'tight':F[k].e>3.5?'loose':'ok'):''
    const left=k==='waist'||k==='shoulder'||k==='length',sg=left?-1:1,y={height:b.height,shoulder:134*b.height/168,bust:121*b.height/168,waist:104*b.height/168,hip:87*b.height/168,length:143*b.height/168-S.g.length+2}[k];
    const half=k==='height'?6:k==='shoulder'?Math.hypot((b.shoulder/2-2)*c,6*s):k==='length'?19:Math.hypot(b[k]/5.6*c,b[k]/8.2*s);v.set(sg*half,y,0).project(cam);let px=(v.x+1)/2*w,py=(1-v.y)/2*h;
    const ew=e.offsetWidth,eh=e.offsetHeight,mid=w/2,reach=Math.min(w/2-ew-10,h*mix(.31,.5,S.zoom));let tx=left?mid-reach-ew:mid+reach,ty=cl(py-eh/2,8,h-eh-8);if(k==='height')ty=8;e.style.textAlign=left?'right':'left';e.style.transform=`translate(${tx}px,${ty}px)`;
    if(py<0||py>h){e.style.visibility=l.style.visibility='hidden';continue}
    l.setAttribute('x1',px);l.setAttribute('y1',py);l.setAttribute('x2',left?tx+ew+6:tx-6);l.setAttribute('y2',ty+eh/2);
}}
const fmt=n=>(Math.round(n*2)/2).toFixed(1).replace('.0','')+' cm';
let last=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(50,t-last||16);last=t;
  for(let i=anim.length-1;i>=0;i--){const a=anim[i];a.t+=dt;const q=cl(a.t/a.ms,0,1);a.f(q);dirty=true;if(q>=1){anim.splice(i,1);a.done&&a.done()}}
  const e=calm?1:1-Math.exp(-dt/110);let ch=false;for(const k in S.to){const d=S.to[k]-S.now[k];if(Math.abs(d)>.02){S.now[k]+=d*e;ch=true}else if(d){S.now[k]=S.to[k];ch=true}}
  for(const k in S.g)if(k!=='name'){const d=S.size[k]-S.g[k];if(Math.abs(d)>.02){S.g[k]+=d*e;ch=true}else if(d){S.g[k]=S.size[k];ch=true}}
  const dr=S.rotTo-S.rot;if(Math.abs(dr)>.001){S.rot+=dr*(calm?1:1-Math.exp(-dt/90));dirty=true}const dz=(S.near?1:0)-S.zoom;if(Math.abs(dz)>.002){S.zoom+=dz*(calm?1:1-Math.exp(-dt/160));dirty=true}
  if(ch||moved){shape(body,S.now);layTapes(S.now);if(S.step===2||U.drop.value<900){shape(dress,S.now,S.g);paint(S.now,S.g,S.map)}moved=false;dirty=true}
  if(dirty&&R){dirty=false;fig.rotation.y=S.rot;aim();wear.visible=U.drop.value<900;solid.visible=U.build.value>0;dots.visible=U.build.value<S.now.height+3;for(const k in rings)rings[k].visible=S.step===1&&!S.busy;R.render(scene,cam);place()}}
/* ---------- the three steps ---------- */
const say=t=>{$('#live').textContent=t};
function sweep(rot,next){if(S.busy)return;S.busy=true;ui();S.rotTo=rot;play(500,()=>{},()=>{beam.visible=true;play(2300,q=>{const y=mix(S.now.height+4,-3,q);U.scan.value=y;beam.position.set(0,y,30);$('#shot').style.setProperty('--q',q)},()=>{beam.visible=false;S.busy=false;S.scan=next;if(next===2){U.seen.value=1;S.rotTo=-.5}else U.scan.value=-3;ui();say(next===1?'Front scan done. Now the side scan.':'Both scans done. Five measures found.');dirty=true})})}
function go(n){if(S.busy)return;if(n>0&&S.scan<2){S.scan=2;U.seen.value=1}const from=S.step;S.step=n;S.near=false;dirty=true;moved=true;document.body.dataset.step=n;
  if(n===0){U.build.value=0;U.drop.value=999;S.rotTo=S.scan===2?-.5:0}
  if(n>=1&&U.build.value<S.now.height){S.busy=true;S.rotTo=-.35;play(1300,q=>{U.build.value=sm(q)*(S.now.height+6)},()=>{U.build.value=400;S.busy=false;ui();if(S.step===2)put()})}
  if(n===1)U.drop.value=999;
  if(n===2){if(!S.picked)S.size=best(S.to);S.g={...S.size};if(!S.busy)put()}
  ui();$('#panel').scrollTop=0;if(innerWidth<960)scrollTo({top:0,behavior:calm?'auto':'smooth'});if(from!==n)$('#h'+n).focus({preventScroll:true})}
function put(){moved=true;S.busy=true;S.rotTo=.35;const top=S.now.height*.88;U.drop.value=top;play(1000,q=>{U.drop.value=mix(top,0,sm(q))},()=>{U.drop.value=-9;S.busy=false;ui()})}
function setSize(name){S.size=SIZES.find(s=>s.name===name);S.picked=true;ui();dirty=true}
function measure(k,val){S.to[k]=val;if(S.step===2&&!S.picked)S.size=best(S.to);ui()}
function ui(){const b=S.to,rec=best(b),none=off(rec,b).length>0;
  $$('[data-in]').forEach(i=>{const k=i.dataset.in,m=M.find(m=>m[0]===k);if(document.activeElement!==i||+i.value!==b[k])i.value=b[k];i.style.setProperty('--at',(b[k]-m[2])/(m[3]-m[2]));i.setAttribute('aria-valuetext',b[k]+' centimetres')});$$('[data-out]').forEach(o=>o.textContent=fmt(b[o.dataset.out]));
  $$('#steps button').forEach((x,i)=>{x.setAttribute('aria-current',i===S.step?'step':'false')});$$('.step').forEach((x,i)=>x.hidden=i!==S.step);
  document.body.dataset.scan=S.scan;document.body.classList.toggle('busy',S.busy);
  const sb=$('#scanbtn');sb.hidden=S.scan===2;sb.textContent=S.busy&&S.step===0?'Scanning':S.scan===0?'Start front scan':'Start side scan';sb.disabled=S.busy;$('#found').hidden=S.scan<2;$('#h0').textContent=S.scan===0?'Front scan':S.scan===1?'Side scan':'Scan done';
  $('#saytext').textContent=S.scan===0?'This is an example figure. Tap to see how a phone reads it from the front.':S.scan===1?'The figure turns, and the phone reads it from the side.':'Five measures found. Drag any tape to change it.';
  $('#again').hidden=S.scan<2;$('#shot span').textContent=S.scan===0?'Front scan':S.scan===1?'Side scan':'Front and side done';
  $$('#people button').forEach((x,i)=>x.setAttribute('aria-pressed',M.every(m=>PEOPLE[i][m[0]]===b[m[0]])));
  $$('#sizes button').forEach(x=>{x.setAttribute('aria-pressed',x.dataset.s===S.size.name);x.classList.toggle('rec',!none&&x.dataset.s===rec.name)});
  const F=fitOf(S.size,b),W=[...F].filter(a=>a.k!=='length').sort((a,c)=>Math.abs(c.e)-Math.abs(a.e))[0];
  $('#verdict').textContent=none&&S.size===rec?'No size sits well yet':S.size.name+': '+W.word;const L=F.find(a=>a.k==='length'),len=L.e<-3.5?' At this height the dress ends shorter.':L.e>3.5?' At this height the dress ends longer.':'';
  $('#ask').hidden=!none;$('#askdone').hidden=true;
  $('#why').textContent=none?(S.size===rec?rec.name+' comes closest, but it is '+where(rec,b)+'.':'No size sits well on these measures. '+rec.name+' comes closest.'):S.size===rec?(W.word==='Perfect Fit'?'This is the size for these measures.':'This is the closest size. Look at the '+AT[W.k]+'.')+len:'For these measures we suggest '+rec.name+'.';$('#back').hidden=S.size===rec;$('#back').textContent='Show '+rec.name;
  F.forEach(a=>{const r=$('#fit-'+a.k);r.querySelector('b').textContent=a.word;r.querySelector('i').style.setProperty('--t',a.t);r.dataset.fit=a.e<-3.5?'tight':a.e>3.5?'loose':'ok'});
  $('#maptoggle').setAttribute('aria-pressed',S.map);$('#legend').style.visibility=S.step===2&&S.map?'visible':'hidden';$('#near').textContent=S.near?'Whole figure':'Closer';$('#near').hidden=S.step===0;dirty=true}
/* ---------- controls ---------- */
$('#scanbtn').onclick=()=>S.scan===0?sweep(0,1):sweep(-Math.PI/2,2);
$('#again').onclick=()=>{if(S.busy)return;S.scan=0;U.seen.value=0;U.scan.value=999;S.rotTo=0;ui();dirty=true};
$$('#steps button').forEach((b,i)=>b.onclick=()=>go(i));$$('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
$$('[data-in]').forEach(i=>i.addEventListener('input',()=>measure(i.dataset.in,+i.value)));
$$('#people button').forEach((b,i)=>b.onclick=()=>{Object.assign(S.to,PEOPLE[i]);S.picked=false;S.size=best(S.to);ui()});
$$('#sizes button').forEach(b=>b.onclick=()=>{setSize(b.dataset.s);const F=fitOf(S.size,S.to);say('Size '+S.size.name+'. '+F.map(a=>a.k+' '+a.word).join(', '))});
$('#back').onclick=()=>{setSize(best(S.to).name);S.picked=false};$('#maptoggle').onclick=()=>{S.map=!S.map;moved=true;ui()};$('#askbtn').onclick=()=>{$('#askdone').hidden=false};$('#near').onclick=()=>{S.near=!S.near;ui()};
let dn=null;box.addEventListener('pointerdown',e=>{if(e.target.closest('button')||S.busy)return;dn={x:e.clientX,r:S.rotTo};box.setPointerCapture(e.pointerId)});box.addEventListener('pointermove',e=>{if(dn){S.rotTo=dn.r+(e.clientX-dn.x)*.011;document.body.classList.add('turned')}});for(const n of['pointerup','pointercancel'])box.addEventListener(n,()=>dn=null);
cv.addEventListener('keydown',e=>{const d={ArrowLeft:-.3,ArrowRight:.3}[e.key];if(d&&!S.busy){S.rotTo+=d;e.preventDefault()}});
new ResizeObserver(size).observe(box);U.scan.value=999;size();ui();if(R){cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{moved=true;size()});requestAnimationFrame(frame)}
/* small door for our own tests */
window.fitDemo={state:S,body,dress,area,best,off,SIZES};
