// Builds a dress-form figure and a dress from formulas (own work, no person, no foreign model). Units: cm.
import fs from 'fs';
const len=Math.hypot,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
const smax=(a,b,k)=>-smin(-a,-b,k);
function spline(rows){return y=>{const n=rows.length;if(y<=rows[0][0])return rows[0].slice(1);if(y>=rows[n-1][0])return rows[n-1].slice(1);let i=0;while(rows[i+1][0]<y)i++;
 const p1=rows[i],p2=rows[i+1],p0=rows[i-1]||p1,p3=rows[i+2]||p2,h=p2[0]-p1[0],t=(y-p1[0])/h,o=[];
 for(let j=1;j<p1.length;j++){const m1=p0===p1?(p2[j]-p1[j])/h:(p2[j]-p0[j])/(p2[0]-p0[0]),m2=p3===p2?(p2[j]-p1[j])/h:(p3[j]-p1[j])/(p3[0]-p1[0]);
 const t2=t*t,t3=t2*t;o.push((2*t3-3*t2+1)*p1[j]+(t3-2*t2+t)*h*m1+(-2*t3+3*t2)*p2[j]+(t3-t2)*h*m2)}return o}}
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k0=len(x/a,y/b,z/c),k1=len(x/a/a,y/b/b,z/c/c);return k1<1e-9?-Math.min(a,b,c):k0*(k0-1)/k1};
const slab=(x,z,a,b)=>{const k0=len(x/a,z/b),k1=len(x/a/a,z/b/b);return k1<1e-9?-Math.min(a,b):k0*(k0-1)/k1};
const torso=spline([[74,14.6,9.2,-.4],[82,17.3,10.4,-.6],[88,17.6,10.6,-.7],[95,16,9.9,-.2],[104,12.9,9.1,.5],[112,13.3,9.3,.3],[121,14.7,9.7,-.2],[129,15.4,9.2,-.8],[133,15.2,7.6,-1.4],[137,12.6,6.2,-1.7],[141,8.2,5.6,-1.6],[145,5.9,5.3,-.8],[149,5.2,5.2,-.1],[156,5.2,5.4,.9]]);
const leg=spline([[2,7.7,-2.2,3.2],[10,7.7,-1.7,3.3],[22,7.9,-1.6,4.4],[33,8.1,-1.6,5.7],[40,8.1,-.8,5.4],[47,8.1,.2,5.6],[56,8.3,.3,6.8],[68,8.6,0,8.3],[80,8.8,-.4,9]]);
export const ARM=[[15.6,131.2,-1.4],[27,111,-1.6],[35.2,88.5,2.2]];
const armR=spline([[0,4.75],[8,4.7],[16,4.25],[25.7,3.6],[32,3.8],[40,3.1],[50,2.3]]);
function armAxis(x,y,z){let best=1e9,q=null,s0=0,S=0;for(let i=0;i<2;i++){const a=ARM[i],b=ARM[i+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=len(...d);let t=((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/L/L;t=cl(t,0,1);const p=[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t],e=len(x-p[0],y-p[1],z-p[2]);if(e<best){best=e;q=p;S=s0+t*L}s0+=L}return{d:best,q,s:S}}
function cap(x,y,z,a,b,r1,r2,fz=1){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],t=cl(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/L2,0,1);return len(x-a[0]-d[0]*t,y-a[1]-d[1]*t,(z-a[2]-d[2]*t)*fz)-(r1+(r2-r1)*t)}
const dTorso=(ax,y,z)=>{const[a,b,c]=torso(y);let d=slab(ax,z-c,a,b);d=smax(d,y-157,2);d=smax(d,71-y,6);return d};
const bust=(ax,y,z)=>ell(ax,y,z,6.9,120.5,5.2,6.3,6.8,6.4),seat=(ax,y,z)=>ell(ax,y,z,7.4,87,-5.4,8.2,9,7);
const dArm=(ax,y,z)=>{const m=armAxis(ax,y,z);let d=m.d-armR(m.s)[0];
 // hand: flat palm, finger block, thumb
 const w=ARM[2];d=smin(d,cap(ax,y,z,[w[0]+.5,w[1]-1.5,w[2]+.4],[w[0]+2.6,w[1]-8,w[2]+1.4],2.1,2.2,.56),2.6);
 d=smin(d,cap(ax,y,z,[w[0]+2.6,w[1]-8,w[2]+1.4],[w[0]+3.3,w[1]-15.4,w[2]+2.6],1.75,1.15,.5),2);
 d=smin(d,cap(ax,y,z,[w[0]+.8,w[1]-3,w[2]+2.6],[w[0]+1.6,w[1]-9.5,w[2]+6.2],1.15,.8),1.4);return d};
const dLeg=(ax,y,z)=>{const[cx,cz,r]=leg(y);let d=(len(ax-cx,z-cz)-r)*.97;d=smax(d,y-84,3);d=smax(d,2-y,1);
 let f=cap(ax,y,z,[7.7,3.2,-3.6],[8.6,2.4,7.5],3.4,2.9);f=smin(f,cap(ax,y,z,[8.6,2.2,7.5],[9,1.6,13],2.9,1.9),2);f=smax(f,.2-y,.8);return smin(d,f,3)};
const dHead=(ax,y,z)=>{let d=ell(ax,y,z,0,158.6,.8,7.2,9.4,8.8);d=smin(d,ell(ax,y,z,0,152.8,3.6,5,5.8,5.4),4);d=smin(d,ell(ax,y,z,0,155.6,9.2,1,2.6,1.5),2.2);return d};
export function body(x,y,z){const ax=Math.abs(x);let t=dTorso(ax,y,z);t=smin(t,bust(ax,y,z),3.5);t=smin(t,seat(ax,y,z),5);t=smin(t,dLeg(ax,y,z),5);t=smin(t,dHead(ax,y,z),2.5);return smin(t,dArm(ax,y,z),5)}
// dress: eased body above the hip, own skirt below
const skirt=spline([[20,25.2,18.6,-.4],[45,22.4,16,-.4],[70,19.6,13.4,-.7],[86,18.4,12.2,-.8],[96,16.4,10.6,-.2],[104,14,9.8,.4],[112,14,9.9,.4],[121,14.9,9.9,0],[129,15.5,9.4,-.7],[133,15.3,7.8,-1.4],[137,12.8,6.4,-1.7],[141,8.5,5.9,-1.6],[145,6.3,5.6,-.8],[150,5.6,5.6,0]]);
export const HEM=34,SL=23;
const gT=(ax,y,z)=>{const[a,b,c]=skirt(y);let d=slab(ax,z-c,a,b);d=smin(d,bust(ax,y,z)+.2,9);if(y>70)d=smin(d,seat(ax,y,z)+.3,9);return d};
const gA=(ax,y,z)=>{const m=armAxis(ax,y,z);return m.d-armR(m.s)[0]-.35-.03*m.s};
export function dress(x,y,z){const ax=Math.abs(x);return smin(gT(ax,y,z),gA(ax,y,z),4)-1.1}
export const neck=(x,y,z,f=1)=>(len(x/9.6/f,(y-146.5)/11.6/f,(z-1.2)/10.4/f)-1)*9;
const sleeveS=(x,y,z)=>{const ax=Math.abs(x);if(gA(ax,y,z)>gT(ax,y,z))return 99;const A=ARM[0],B=ARM[1],d=B.map((v,e)=>v-A[e]);return SL-((ax-A[0])*d[0]+(y-A[1])*d[1]+(z-A[2])*d[2])/len(...d)};
function mesh(f,lo,hi,h){const N=lo.map((l,i)=>Math.ceil((hi[i]-l)/h)+1),[X,Y,Z]=N,v=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
 for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)v[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const P=[],I=[],map=new Int32Array(X*Y*Z).fill(-1);
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){let n=0,s=[0,0,0];const c=[];for(let q=0;q<8;q++)c.push(v[id(i+(q&1),j+(q>>1&1),k+(q>>2))]);
  for(let a=0;a<8;a++)for(const b of[a|1,a|2,a|4]){if(b===a||(c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);for(let e=0;e<3;e++){const A=a>>e&1,B=b>>e&1;s[e]+=A+(B-A)*t}n++}
  if(n){map[id(i,j,k)]=P.length/3;let p=[0,1,2].map(e=>lo[e]+([i,j,k][e]+s[e]/n)*h);for(let r=0;r<4;r++){const E=.05,d=f(...p),g=[0,1,2].map(e=>{const a=p.slice(),b=p.slice();a[e]+=E;b[e]-=E;return(f(...a)-f(...b))/2/E}),gg=g[0]**2+g[1]**2+g[2]**2||1;p=p.map((x,e)=>x-cl(d*g[e]/gg,-.5,.5))}P.push(...p)}}
 const quad=(a,b,c,d,fl)=>{if(Math.min(a,b,c,d)<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const a=v[id(i,j,k)]<0;
  let b=v[id(i+1,j,k)]<0;if(a!==b)quad(map[id(i,j-1,k-1)],map[id(i,j,k-1)],map[id(i,j,k)],map[id(i,j-1,k)],a);
  b=v[id(i,j+1,k)]<0;if(a!==b)quad(map[id(i-1,j,k-1)],map[id(i-1,j,k)],map[id(i,j,k)],map[id(i,j,k-1)],a);
  b=v[id(i,j,k+1)]<0;if(a!==b)quad(map[id(i-1,j-1,k)],map[id(i,j-1,k)],map[id(i,j,k)],map[id(i-1,j,k)],a)}
 return{P,I}}
function clip(m,f){const{P,I}=m,F=[];for(let i=0;i<P.length;i+=3)F.push(f(P[i],P[i+1],P[i+2]));const O=[],E=new Map();
 const cut=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(E.has(k))return E.get(k);const t=F[a]/(F[a]-F[b]),n=P.length/3;for(let e=0;e<3;e++)P.push(P[a*3+e]+(P[b*3+e]-P[a*3+e])*t);F.push(0);E.set(k,n);return n};
 for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]],o=[];for(let e=0;e<3;e++){const a=t[e],b=t[(e+1)%3];if(F[a]>=0)o.push(a);if((F[a]>=0)!==(F[b]>=0)&&F[a]!==0&&F[b]!==0)o.push(cut(a,b))}for(let e=2;e<o.length;e++)O.push(o[0],o[e-1],o[e])}
 return compact({P,I:O})}
function compact(m){const mp=new Map(),P=[],I=[];for(const a of m.I){if(!mp.has(a)){mp.set(a,P.length/3);P.push(m.P[a*3],m.P[a*3+1],m.P[a*3+2])}I.push(mp.get(a))}return{P,I}}
export function section(P,I,W,y){const pts=[];for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const a=I[i+e],b=I[i+(e+1)%3];if(W[a]>.5||W[b]>.5)continue;const ya=P[a*3+1]-y,yb=P[b*3+1]-y;if((ya<0)===(yb<0))continue;const t=ya/(ya-yb);pts.push([P[a*3]+(P[b*3]-P[a*3])*t,P[a*3+2]+(P[b*3+2]-P[a*3+2])*t])}
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=q=>{const h=[];for(const p of q){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h};
 const h=[...half(pts),...half(pts.slice().reverse())];let c=0;h.forEach((p,i)=>{const q=h[(i+1)%h.length];c+=len(p[0]-q[0],p[1]-q[1])});return{c,h}}
const armW=(P,garm)=>{const W=[];for(let i=0;i<P.length;i+=3){const ax=Math.abs(P[i]),y=P[i+1],z=P[i+2];const t=garm?gT(ax,y,z):Math.min(smin(dTorso(ax,y,z),bust(ax,y,z),3),dLeg(ax,y,z),dHead(ax,y,z),seat(ax,y,z)),a=garm?gA(ax,y,z):dArm(ax,y,z);const u=cl(.42+(t-a)/7,0,1);W.push(u*u*(3-2*u))}return W};
if(process.argv[2]){
 let b=mesh(body,[-44,-2,-20],[44,171,20],1.05);b=compact(b);const bw=armW(b.P,false);
 const cov=[];for(let i=0;i<b.P.length;i+=3){const[x,y,z]=[b.P[i],b.P[i+1],b.P[i+2]],ax=Math.abs(x),s=armAxis(ax,y,z).s;cov.push(y>HEM+4&&y<141&&neck(x,y,z,1)>2.2&&(bw[i/3]<.5||s<SL-3)&&!(ax>20&&y<100)?1:0)}
 let g=mesh(dress,[-46,22,-28],[46,152,28],1.25);g=clip(g,(x,y,z)=>y-HEM);g=clip(g,neck);g=clip(g,sleeveS);const gw=armW(g.P,true);
 const ed=[];for(let i=0;i<g.P.length;i+=3){const[x,y,z]=[g.P[i],g.P[i+1],g.P[i+2]];ed.push(Math.max(0,Math.min(y-HEM,neck(x,y,z),sleeveS(x,y,z),12)))}
 const L={bust:121,waist:104,hip:87},B={},G={},H={};for(const k in L){const s=section(b.P,b.I,bw,L[k]);B[k]=+s.c.toFixed(2);H[k]=s.h.map(p=>p.map(v=>+v.toFixed(2)));G[k]=+section(g.P,g.I,gw,L[k]).c.toFixed(2)}
 const b64=a=>Buffer.from(a.buffer).toString('base64'),pack=(m,w,x)=>({n:m.P.length/3,p:b64(Int16Array.from(m.P,v=>Math.round(v*150))),i:b64(Uint16Array.from(m.I)),w:b64(Uint8Array.from(w,v=>Math.round(v*255))),x:b64(Uint8Array.from(x))});
 console.log('body',b.P.length/3,b.I.length/3,'dress',g.P.length/3,g.I.length/3,B,G);
 fs.writeFileSync('data.js','export default '+JSON.stringify({ARM,HEM,B,G,H,body:pack(b,bw,cov),dress:pack(g,gw,ed.map(v=>v*20))}));
 console.log(fs.statSync('data.js').size)}
