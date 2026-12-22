// Builds the facility. Used by the game and by the light baker, so both see the same building.
// Units are metres. x runs along the corridor, z goes south into the shop and the air handler room.
export function build(T,{RoundedBoxGeometry,merge}){
 const parts={},bake=[],nray=[],solid=[],lamps=[],col=new T.Color(),M4=new T.Matrix4(),SZ={wall:1.6,floor:1.2,conc:2.4,ceil:.6,metal:1.3,paint:1.7,wrap:.8,wood:1.2,plain:1,rubber:1,gloss:1};
 const push=(mat,g,tint,temp,m,uvSize)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,c=p.count,uv=new Float32Array(c*2),cl=new Float32Array(c*3),tp=new Float32Array(c),s=uvSize||SZ[mat]||1;col.set(tint);
  for(let i=0;i<c;i+=3){const ax=Math.abs(n.getX(i)+n.getX(i+1)+n.getX(i+2)),ay=Math.abs(n.getY(i)+n.getY(i+1)+n.getY(i+2)),az=Math.abs(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2));for(let k=i;k<i+3;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);uv[k*2]=(ay>=ax&&ay>=az?x:ax>az?z:x)/s;uv[k*2+1]=(ay>=ax&&ay>=az?z:y)/s;cl[k*3]=col.r;cl[k*3+1]=col.g;cl[k*3+2]=col.b;tp[k]=temp}}
  const o=new T.BufferGeometry();o.setAttribute('position',p);o.setAttribute('normal',n);o.setAttribute('uv',new T.BufferAttribute(uv,2));o.setAttribute('color',new T.BufferAttribute(cl,3));o.setAttribute('temp',new T.BufferAttribute(tp,1));(parts[mat]??=[]).push(o)};
 const ALB={wall:.8,floor:.62,conc:.36,ceil:.72,metal:.55,paint:.75,wrap:.7,wood:.35,plain:.8,rubber:.8,gloss:.8};
 let NB=false,NR=false;const toBake=(mat,tint,x0,x1,y0,y1,z0,z1)=>{if(NR)nray.push([x0,x1,y0,y1,z0,z1]);if(NB)return;col.set(tint);const a=ALB[mat]??.5;bake.push([x0,x1,y0,y1,z0,z1,col.r*a,col.g*a,col.b*a])};
 // axis aligned box by its corners
 const box=(mat,tint,x0,x1,y0,y1,z0,z1,o={})=>{const w=x1-x0,h=y1-y0,d=z1-z0,m=M4.makeTranslation((x0+x1)/2,(y0+y1)/2,(z0+z1)/2).clone();push(mat,o.r?new RoundedBoxGeometry(w,h,d,2,Math.min(o.r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d),tint,o.t??70,m,o.uv);if(o.bake!==false&&Math.max(w,h,d)>.22)toBake(mat,tint,x0,x1,y0,y1,z0,z1);if(o.s)solid.push([x0,x1,z0,z1,y0,y1])};
 // turned box: centre, size, yaw, pitch, roll
 const tb=(mat,tint,x,y,z,w,h,d,ry=0,rx=0,rz=0,o={})=>{const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1));const r=o.r||0;push(mat,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new T.BoxGeometry(w,h,d),tint,o.t??70,m,o.uv);if(o.s){const c=Math.abs(Math.cos(ry)),s=Math.abs(Math.sin(ry)),W=(w*c+d*s)/2,D=(w*s+d*c)/2;solid.push([x-W,x+W,z-D,z+D,y-h/2,y+h/2])}if(o.bk){const c=Math.abs(Math.cos(ry)),s=Math.abs(Math.sin(ry)),W=(w*c+d*s)/2,D=(w*s+d*c)/2;toBake(mat,tint,x-W,x+W,y-h/2,y+h/2,z-D,z+D)}};
 const cyl=(mat,tint,x,y,z,r,len,axis='y',o={})=>{const g=new T.CylinderGeometry(o.r2??r,r,len,o.n||16,1);const m=new T.Matrix4();if(axis==='x')m.makeRotationZ(Math.PI/2);else if(axis==='z')m.makeRotationX(Math.PI/2);m.setPosition(x,y,z);push(mat,g,tint,o.t??70,m,o.uv);if(o.bk||(r>.09&&o.bk!==false)){const q=r*.82,l=len/2;toBake(mat,tint,x-(axis==='x'?l:q),x+(axis==='x'?l:q),y-(axis==='y'?l:q),y+(axis==='y'?l:q),z-(axis==='z'?l:q),z+(axis==='z'?l:q))}if(o.s)solid.push([x-r,x+r,z-r,z+r,y-len/2,y+len/2])};
 const ball=(mat,tint,x,y,z,r,o={})=>push(mat,new T.SphereGeometry(r,o.n||14,10),tint,o.t??70,new T.Matrix4().makeScale(1,o.sy||1,1).setPosition(x,y,z));
 const ring=(mat,tint,x,y,z,r,t,axis='y',o={})=>{const m=new T.Matrix4();if(axis==='y')m.makeRotationX(Math.PI/2);else if(axis==='x')m.makeRotationY(Math.PI/2);m.setPosition(x,y,z);push(mat,new T.TorusGeometry(r,t,8,o.n||20),tint,o.t??70,m)};
 const pipe=(mat,tint,r,pts,o={})=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],ax=Math.abs(a[0]-b[0])>.01?'x':Math.abs(a[1]-b[1])>.01?'y':'z',k='xyz'.indexOf(ax);cyl(mat,tint,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,Math.abs(a[k]-b[k]),ax,o);if(i)ball(mat,tint,...a,r*1.06,o);const L=Math.abs(a[k]-b[k]);if(o.joint)for(let q=1;q<L/1.5;q++){const c=[...a];c[k]+=(b[k]-a[k])*q*1.5/L;cyl(o.joint,o.jt||tint,...c,r*1.12,.05,ax,{bk:false,t:o.t})}}};
 // emissive panel: group a steady, b flicker, c emergency
 const lamp=(g,x0,x1,y,z0,z1,rgb,power)=>{const c=new T.Color(rgb);lamps.push({g,x0,x1,y,z0,z1,c:[c.r*power,c.g*power,c.b*power]});push('lamp_'+g,new T.BoxGeometry(x1-x0,.03,z1-z0),rgb,86,M4.makeTranslation((x0+x1)/2,y+.015,(z0+z1)/2).clone())};
 const CREAM='#cfcbb6',GREEN='#5f8578',STEEL='#aeb4b8',DK='#2b2e31',RED='#a8201c',YEL='#d9a21b',WHITE='#e8e6dc',AHU='#93a7a6';
 // wall run with openings. along x (dir 0) or z (dir 1). at = near face, th = thickness toward +
 const wall=(dir,a0,a1,at,th,h,open=[],top=CREAM,low=GREEN,mat='wall')=>{const seg=(p0,p1,y0,y1)=>{if(p1-p0<.001||y1-y0<.001)return;const f=(tint,a,b,g=0)=>{if(b-a>.001)dir?box(mat,tint,at-g,at+th+g,a,b,p0,p1,{}):box(mat,tint,p0,p1,a,b,at-g,at+th+g,{})};f(low,Math.max(y0,0),Math.min(y1,1.2));f(top,Math.max(y0,1.2),y1);if(y0<1.2&&y1>1.2){const c='#37453f';dir?box('plain',c,at-.008,at+th+.008,1.185,1.235,p0,p1,{bake:false}):box('plain',c,p0,p1,1.185,1.235,at-.008,at+th+.008,{bake:false})}if(y0<.05){const c='#26292b';dir?box('rubber',c,at-.012,at+th+.012,0,.11,p0,p1,{bake:false}):box('rubber',c,p0,p1,0,.11,at-.012,at+th+.012,{bake:false});solid.push(dir?[at,at+th,p0,p1,0,h]:[p0,p1,at,at+th,0,h])}};let p=a0;for(const[o0,o1,oh,oy=0]of open){seg(p,o0,0,h);if(oy)seg(o0,o1,0,oy);seg(o0,o1,oh,h);p=o1}seg(p,a1,0,h)};
 const frame=(dir,a0,a1,at,th,h)=>{const c='#4a5552',w=.06,e=.03;if(dir){box('paint',c,at-e,at+th+e,0,h,a0,a0+w,{});box('paint',c,at-e,at+th+e,0,h,a1-w,a1,{});box('paint',c,at-e,at+th+e,h-w,h,a0,a1,{})}else{box('paint',c,a0,a0+w,0,h,at-e,at+th+e,{});box('paint',c,a1-w,a1,0,h,at-e,at+th+e,{});box('paint',c,a0,a1,h-w,h,at-e,at+th+e,{})}};
 const doorLeaf=(mk,w,h,tint,glass)=>{const P=[];return P};

 /* ===== shell ===== */
 box('floor','#d9d6c9',-.3,24.3,-.2,0,-.0,3,{});box('floor','#c9cdbf',9,13,-.2,0,-3.3,0,{});box('conc','#cfcbc2',0,8.3,-.2,0,3,9.8,{});box('conc','#c4c3bf',11.7,24.3,-.2,0,3,13.3,{});
 wall(0,-.3,24.3,-.3,.3,3.4,[[9.3,12.7,2.6],[14.5,15.5,2.2]]);wall(0,-.3,24.3,3,.3,3.4,[[5.4,6.5,2.2],[17.5,19.5,2.3]]);wall(1,0,3,-.3,.3,3.4);wall(1,0,3,24,.3,3.4,[[.6,2.4,2.3]]);
 wall(1,-3.3,-.3,9,.3,3.4);wall(1,-3.3,-.3,12.7,.3,3.4);wall(0,9,13,-3.6,.3,3.4,[[9.9,12.1,2.3,1]]);
 wall(1,3.3,9.8,-.3,.3,3.4,[],'#c8c3ad','#68706c');wall(1,3.3,9.8,8,.3,3.4,[],'#c8c3ad','#68706c');wall(0,-.3,8.3,9.5,.3,3.4,[],'#c8c3ad','#68706c');
 wall(1,3.3,13.3,11.7,.3,4.6,[],'#bdb9a8','#70777a');wall(1,3.3,13.3,24,.3,4.6,[],'#bdb9a8','#70777a');wall(0,11.7,24.3,13,.3,4.6,[],'#bdb9a8','#70777a');box('wall','#bdb9a8',11.7,24.3,3.4,4.6,3,3.3);
 // slabs above
 box('conc','#8d8b86',-.3,24.3,3.4,3.6,-3.6,3,{});box('conc','#a09d97',-.3,8.3,3.4,3.6,3,9.8,{});box('conc','#8d8b86',11.7,24.3,4.6,4.8,3,13.3,{});
 // corridor ceiling tiles, some missing
 const miss=new Set(['7,3','8,3','8,2','14,1','15,1','15,2','21,3','27,2','28,2','28,3','33,0','34,0','4,1','38,3','37,3']);
 const fix={};const cor=[[1.8,'a'],[6,'a'],[10.2,'b'],[14.4,'a'],[18.6,'a'],[22.2,'b']];for(const[x,g]of cor)for(const k of[0,1])fix[`${Math.round(x/.6)+k},2`]=g;
 for(let i=0;i<40;i++)for(let j=0;j<5;j++){const k=i+','+j,x=i*.6,z=j*.6;if(fix[k]||miss.has(k))continue;const sag=(i*7+j*13)%11===0?.02:0;tb('ceil',['#e9e6dc','#dcd8ca','#f0eee6'][(i*3+j)%3],x+.3,2.89,z+.3,.585,.02,.585,0,sag,sag*.7,{uv:.6})}
 for(let i=0;i<=40;i++)box('plain','#b9b8b0',i*.6-.012,i*.6+.012,2.872,2.885,0,3,{bake:false});for(let j=0;j<=5;j++)box('plain','#b9b8b0',0,24,2.872,2.885,j*.6-.012,j*.6+.012,{bake:false});
 toBake('ceil','#e4e1d6',0,24,2.9,2.96,0,3);box('paint','#75817f',12.03,12.68,.06,2.05,4.95,5.85,{r:.012});for(let k=0;k<7;k++)box('plain','#15191a',12.675,12.688,1.45+k*.055,1.472+k*.055,5.1,5.7,{bake:false});box('metal',STEEL,12.68,12.72,1.0,1.18,5.68,5.72,{bake:false});solid.push([12,12.7,4.93,5.87,0,2.1]);box('ceil','#dcd8ca',9.3,12.7,2.88,2.9,-3.3,0,{uv:.6});
 for(const[x,g]of cor){const a=Math.round(x/.6)*.6;lamp(g,a+.05,a+1.15,2.868,1.25,1.75,g==='b'?'#e9ffe8':'#f4fbee',g==='b'?5.5:4.6);box('plain','#d8d8d0',a,a+1.2,2.87,2.92,1.2,1.25,{bake:false});box('plain','#d8d8d0',a,a+1.2,2.87,2.92,1.75,1.8,{bake:false});for(let q=1;q<6;q++)box('plain','#d8dcd2',a+q*.2-.005,a+q*.2+.005,2.855,2.868,1.25,1.75,{bake:false})}
 // fallen tiles and hanging grid
 tb('ceil','#d2cdbd',5.2,.02,1.9,.58,.02,.55,.5,0,0,{uv:.6});tb('ceil','#c9c3b0',16.9,.1,.5,.58,.02,.5,.9,.35,0,{uv:.6});tb('ceil','#d8d4c6',8.8,2.5,2.0,.58,.02,.58,.2,.9,.2,{uv:.6});
 pipe('wrap','#cfc9b8',.07,[[-.2,3.15,.5],[24,3.15,.5]],{joint:'metal'});pipe('metal','#9aa0a2',.03,[[-.2,3.1,2.5],[24,3.1,2.5]]);

 /* ===== corridor dressing ===== */
 for(const z of[.035,2.965])for(const[a,b]of z<1?[[.2,9.2],[12.9,14.4],[15.6,23.8]]:[[.2,5.2],[6.7,17.3],[19.7,23.8]]){tb('wood','#b98d5e',(a+b)/2,.92,z,b-a,.14,.04,0,0,0,{r:.015});for(let x=a+.3;x<b;x+=1.4)box('metal',STEEL,x-.02,x+.02,.88,.96,z<1?0:2.98,z<1?.02:3,{bake:false})}
 const sideDoor=(x,n,s=1)=>{const z=n?-.004:3.004,e=n?1:-1;box('paint','#4a5552',x-.56,x+.56,0,2.2,Math.min(z,z+e*.03),Math.max(z,z+e*.03));box('wood','#a98259',x-.49,x+.49,.01,2.13,Math.min(z,z+e*.05),Math.max(z,z+e*.05),{r:.01});box('gloss','#141a1c',x-.36,x-.2,1.25,1.85,Math.min(z,z+e*.055),Math.max(z,z+e*.055));box('metal',STEEL,x-.47,x+.47,.03,.25,Math.min(z,z+e*.056),Math.max(z,z+e*.056),{bake:false});cyl('metal',STEEL,x+.4,1.02,z+e*.09,.014,.12,'x');cyl('metal',STEEL,x+.43,1.02,z+e*.065,.03,.03,'z')};
 for(const x of[2.4,5.6,20.6])sideDoor(x,1);for(const x of[1.6,9.6,13.8,22])sideDoor(x,0);
 // gurney
 const gurney=(x,z,ry,sheet=1)=>{const c=Math.cos(ry),s=Math.sin(ry),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];const P=(mat,t,u,y,v,w,h,d,o)=>{const[a,b]=at(u,v);tb(mat,t,a,y,b,w,h,d,ry,0,0,o)};P('metal','#c4c9cb',0,.66,0,1.95,.05,.66,{r:.02,bk:1});P('rubber','#38505a',0,.75,0,1.88,.13,.6,{r:.05});if(sheet){P('plain','#b9b6a6',.1,.79,.02,1.4,.1,.64,{r:.045});P('plain','#d4d0be',-.72,.86,0,.4,.1,.46,{r:.05});P('plain','#a9a594',.3,.6,.33,1.0,.34,.02,{r:.01})}for(const u of[-.82,.82])for(const v of[-.27,.27]){const[a,b]=at(u,v);cyl('metal','#b5babc',a,.4,b,.018,.5);cyl('rubber','#1b1c1d',a,.075,b,.075,.03,'z')}P('metal','#b5babc',0,.28,0,1.7,.03,.5,{r:.01});for(const v of[-.33,.33]){const[a,b]=at(.1,v);tb('metal','#c4c9cb',a,.96,b,1.1,.025,.025,ry);for(const u of[-.4,0,.4,.6]){const[e,f]=at(u,v);cyl('metal','#c4c9cb',e,.83,f,.008,.26)}}solid.push([x-Math.abs(c)*1-.3*Math.abs(s),x+Math.abs(c)*1+.3*Math.abs(s),z-Math.abs(s)*1-.33*Math.abs(c),z+Math.abs(s)*1+.33*Math.abs(c),0,1])};
 gurney(3.6,.5,0);gurney(14.2,2.42,.1);
 // wheelchair
 const chair=(x,z,r)=>{const c=Math.cos(r),s=Math.sin(r),A=(u,v)=>[x+u*c+v*s,z-u*s+v*c];for(const v of[-.29,.29]){const[a,b]=A(0,v),m=new T.Matrix4().makeRotationY(r).setPosition(a,.3,b);push('rubber',new T.TorusGeometry(.29,.018,8,28),'#1c1d1e',70,m);push('metal',new T.TorusGeometry(.25,.008,6,28),'#c2c7c9',70,m.clone().setPosition(...(()=>{const[q,w]=A(0,v*1.12);return[q,.3,w]})()));for(let i=0;i<6;i++)push('metal',new T.CylinderGeometry(.003,.003,.56,5),'#aab0b2',70,new T.Matrix4().makeRotationZ(i*Math.PI/6).premultiply(m))}const[a,b]=A(.02,0);tb('rubber','#23343d',a,.5,b,.42,.05,.46,r,0,0,{r:.02});const[d,e]=A(-.22,0);tb('rubber','#23343d',d,.78,e,.04,.46,.44,r,0,.12,{r:.02});for(const v of[-.24,.24]){const[f,g]=A(-.25,v);cyl('metal','#c2c7c9',f,.75,g,.012,.7);const[h,i]=A(.05,v);tb('metal','#c2c7c9',h,.7,i,.4,.025,.03,r);const[j,k]=A(.32,v*.6);tb('metal','#9ba1a3',j,.12,k,.16,.02,.12,r);const[l,m]=A(.28,v);cyl('metal','#c2c7c9',l,.3,m,.011,.42)}solid.push([x-.35,x+.35,z-.35,z+.35,0,.9])};
 chair(12.1,.75,2.3);
 // waiting alcove: window, seats, vending machine
 box('gloss','#0b1116',9.9,12.1,1,2.3,-3.5,-3.45);frame(0,9.85,12.15,-3.6,.3,2.33);for(let i=0;i<16;i++)tb('plain','#b4b2a4',11+(i===4?.12:0),1.12+i*.075,-3.36,2.15,.003,.05,0,.6,i===4?.12:i===5?.05:0);
 for(let i=0;i<4;i++){const x=9.75+i*.56;if(i===2){tb('plain','#86502e',x+.1,.2,-2.2,.46,.04,.44,.6,1.3,0,{r:.015});continue}tb('plain',['#a3602f','#3d6b6c'][i%2],x,.45,-2.9,.46,.04,.44,0,-.06,0,{r:.018});tb('plain',['#a3602f','#3d6b6c'][i%2],x,.72,-3.1,.46,.42,.035,0,-.16,0,{r:.016})}box('metal',STEEL,9.5,11.8,.36,.4,-2.95,-2.85);for(const x of[9.7,11.5])box('metal',STEEL,x,x+.04,0,.38,-3.1,-2.7);solid.push([9.4,11.9,-3.3,-2.6,0,1]);
 box('paint','#7c2420',11.85,12.68,0,1.85,-2.35,-1.45,{r:.02,s:1});box('gloss','#10171b',11.82,11.86,.55,1.7,-2.3,-1.75);box('plain','#191b1d',11.82,11.855,.5,1.7,-1.7,-1.5);for(let r=0;r<4;r++){box('metal','#666',11.87,12.2,.7+r*.26,.71+r*.26,-2.28,-1.77,{bake:false});for(let c=0;c<4;c++)if((r*3+c*5)%4)box('plain',['#b8392b','#c7a02c','#3f7b4f','#3a5f9b'][(r+c)%4],11.83,11.845,.72+r*.26,.88+r*.26,-2.26+c*.125,-2.17+c*.125,{bake:false})}
 // bin, sanitizer, extinguisher, IV stand, wet floor sign, mop bucket
 cyl('plain','#5b6b68',13.15,.33,.32,.17,.66,'y',{r2:.2,s:1});cyl('plain','#2c3331',13.15,.67,.32,.21,.04);cyl('gloss',RED,7.3,1.0,.13,.075,.42);ball('gloss',RED,7.3,1.21,.13,.075);cyl('metal',DK,7.3,1.31,.13,.02,.08);tb('plain','#151515',7.34,1.32,.16,.14,.02,.02);box('metal',STEEL,7.2,7.4,.84,.86,.02,.2);
 cyl('metal','#c4c9cb',4.75,.95,.35,.012,1.8);tb('metal','#c4c9cb',4.75,1.85,.35,.3,.012,.012);for(const a of[0,1.05,2.1])tb('metal','#b5babc',4.75,.05,.35,.5,.025,.03,a);tb('plain','#c9d3d0',4.87,1.68,.35,.11,.2,.03,0,0,0,{r:.014});
 tb('plain',YEL,16.2,.3,1.1,.28,.6,.02,.5,.18);tb('plain',YEL,16.28,.3,1.23,.28,.6,.02,.5,-.18);tb('plain','#b58a1b',21.2,.22,.5,.5,.36,.34,.2,0,0,{r:.04,s:1});tb('plain','#c9ba8f',21.25,.75,.45,.03,1.2,.03,.2,.2,.1);
 for(const[x,z,r]of[[4.4,1.6,.3],[4.8,2.2,1.2],[9.9,1.1,.8],[15.5,1.9,.2],[10.8,-1.2,2],[11.2,.4,.5],[18.2,.6,1.4],[7.8,2.3,.9],[2.2,2.1,2.2]])tb('plain',x*7%2>1?'#c9c5b3':'#b8b29b',x,.004,z,.21,.003,.29,r);
 // chained exit at the east end
 for(const z of[1.05,1.95]){box('paint','#6b7d78',24.06,24.12,.01,2.24,z-.44,z+.44,{r:.01});box('gloss','#0f1416',24.04,24.13,1.25,1.95,z-.18,z+.18);box('metal',STEEL,24.03,24.07,.98,1.05,z-.36,z+.36)}frame(1,.55,2.45,24,.3,2.33);for(let i=0;i<9;i++)ring('metal','#83898b',24.0,1.02+Math.sin(i*.8)*.05-(4-Math.abs(i-4))*.012,1.28+i*.055,.032,.007,i%2?'x':'z',{n:10});box('metal','#b59a3a',23.96,24.01,.86,.95,1.47,1.54,{r:.01});solid.push([23.95,24.3,.5,2.5,0,2.4]);

 /* ===== maintenance shop ===== */
 for(const[z,g]of[[4.6,'a'],[7.6,'a']]){box('plain','#cfd2cc',2.2,4.6,2.86,2.92,z-.1,z+.1,{bake:false});lamp(g,2.25,4.55,2.84,z-.07,z+.07,'#fff3dc',17);for(const x of[2.6,4.2])cyl('metal','#777',x,3.16,z,.005,.48)}
 // bench along the west wall with pegboard
 box('wood','#c79c6d',.02,.82,.86,.92,4.1,8.0,{r:.008});solid.push([0,.84,4.1,8,0,.92]);box('paint','#43545c',.06,.78,.1,.16,4.15,7.95);for(const z of[4.2,6.05,7.9])box('paint','#43545c',.08,.76,0,.86,z-.03,z+.03);box('paint','#3f5058',.1,.74,.5,.84,4.3,5.1,{r:.01});for(const y of[.56,.7])box('metal',STEEL,.74,.76,y,y+.02,4.5,4.9,{bake:false});
 box('wood','#a88458',.0,.02,1.15,2.35,4.2,7.9,{bake:false});
 const hang=(z,y,f)=>f(z,y);for(let i=0;i<7;i++){const z=4.45+i*.16,l=.14+i*.03;tb('metal','#b7bcbe',.04,1.95-l/2,z,.012,l,.02);ring('metal','#b7bcbe',.04,1.96,z,.02,.006,'x',{n:12});tb('metal','#b7bcbe',.04,1.95-l,z,.012,.035,.035)}
 tb('gloss',RED,.05,1.85,5.85,.025,.4,.035);tb('metal','#b7bcbe',.05,2.06,5.88,.03,.07,.09);tb('gloss',RED,.05,1.8,6.1,.025,.5,.04);tb('metal','#b7bcbe',.05,2.07,6.14,.035,.09,.11);tb('wood','#9c6d3c',.05,1.75,6.4,.025,.32,.03);tb('metal','#8f9597',.05,1.93,6.4,.04,.05,.13);for(let i=0;i<6;i++){tb('plain',['#b8392b','#c7a02c','#2d4f86'][i%3],.045,1.9,6.65+i*.07,.028,.1,.028,0,0,0,{r:.01});cyl('metal','#b7bcbe',.045,1.78,6.65+i*.07,.005,.15)}for(const[z,r]of[[7.35,.13],[7.65,.1]])for(let k=0;k<3;k++)ring('rubber',['#1d1d1d','#8d2e22'][z>7.5?1:0],.04+k*.016,1.8,z,r-k*.012,.011,'x',{n:24});
 // bench clutter: vise, gauges set, parts bins, jar, rag, radio, thermos
 tb('paint','#2f4f63',.6,.98,4.5,.16,.12,.12,0,0,0,{r:.015});tb('metal','#9da3a5',.66,1.06,4.5,.06,.07,.16,0,0,0,{r:.008});cyl('metal','#9da3a5',.78,1.0,4.5,.012,.22,'z');for(let i=0;i<8;i++){const c=['#a63a2a','#2d5f86','#b98c22'][i%3],y=1.02+(i>3?.16:0),z=7.1+i%4*.17;box('plain',c,.06,.28,y-.08,y+.04,z-.075,z+.075,{r:.01})}
 tb('wood','#8d6b43',.35,1.0,6.9,.02,.14,.7);cyl('gloss','#5d7f76',.5,1.0,6.55,.04,.14);cyl('metal',STEEL,.3,1.03,6.45,.045,.22);cyl('gloss',RED,.3,1.16,6.45,.047,.05);tb('plain','#7a3027',.55,.93,5.5,.26,.02,.2,.4,0,0,{r:.01});
 // lockers on the south wall
 for(let i=0;i<4;i++){const x=1.1+i*.5;box('paint',['#6d8890','#6d8890','#738d94','#66818a'][i],x,x+.49,.08,1.98,9.02,9.48,{r:.012});for(let k=0;k<4;k++)box('plain','#1b2326',x+.14,x+.35,1.65+k*.045,1.665+k*.045,9.005,9.02,{bake:false});box('metal',STEEL,x+.39,x+.42,1.0,1.14,8.985,9.02,{bake:false});box('plain','#d9d2b5',x+.15,x+.34,1.5,1.56,9.008,9.02,{bake:false})}box('plain','#2b3032',1.1,3.1,0,.08,9.06,9.48);solid.push([1.08,3.12,9.0,9.5,0,2]);
 // shelving with filter cartons, belts, jugs
 for(const y of[.12,.72,1.32,1.92])box('metal','#8b9294',7.4,7.98,y,y+.03,4.2,7.4);for(const z of[4.22,5.8,7.36])for(const x of[7.42,7.95])box('metal','#757c7e',x,x+.03,0,2.1,z,z+.03,{bake:false});solid.push([7.38,8,4.2,7.42,0,2.1]);
 const ctn=(x0,x1,y,h,z0,z1)=>box('plain','#a47d4f',x0,x1,y,y+h,z0,z1,{r:.006});ctn(7.45,7.95,.16,.5,4.3,4.95);ctn(7.46,7.94,.16,.46,5.0,5.7);ctn(7.45,7.95,.76,.5,4.3,4.9);ctn(7.5,7.93,1.36,.32,4.35,4.9);ctn(7.46,7.95,1.36,.4,6.6,7.3);ctn(7.48,7.94,1.96,.34,5.9,6.5);for(let i=0;i<4;i++){cyl('gloss',['#2f6f9f','#c9b23a','#e1ddcf','#2f6f9f'][i],7.68,.9,6.0+i*.28,.085,.26);cyl('plain','#222',7.68,1.05,6.0+i*.28,.03,.05)}for(let i=0;i<5;i++)ring('rubber','#191a1b',7.7,1.42+i*.022,5.45,.2-i*.006,.012,'y',{n:30});cyl('paint','#4d8f86',7.68,.36,6.2,.12,.4);cyl('metal','#b9a24a',7.68,.6,6.2,.03,.07);cyl('paint','#c8cdd0',7.68,.36,6.55,.12,.4);cyl('metal','#b9a24a',7.68,.6,6.55,.03,.07);
 // desk with chair and lamp
 box('paint','#5c6a63',4.9,6.5,.72,.76,8.5,9.3,{r:.01});box('paint','#4d5a54',4.95,5.4,.04,.72,8.55,9.25,{r:.01});box('paint','#4d5a54',6.4,6.46,0,.72,8.55,9.25);for(const y of[.1,.34,.55])box('metal',STEEL,5.08,5.26,y+.08,y+.1,8.535,8.55,{bake:false});solid.push([4.88,6.52,8.45,9.35,0,.8]);
 cyl('metal','#2c5a4c',6.2,.775,9.05,.09,.02);tb('metal','#2c5a4c',6.17,.95,9.04,.015,.36,.015,0,0,.2);tb('metal','#2c5a4c',6.0,1.14,8.98,.3,.015,.015,0,0,-.15);cyl('gloss','#2c5a4c',5.87,1.13,8.96,.1,.1,'y',{r2:.04});lamp('a',5.81,5.93,1.075,8.9,9.02,'#ffcf87',60);
 tb('plain','#d6d1bd',5.5,.765,8.8,.21,.004,.29,.2);tb('plain','#d6d1bd',5.75,.766,8.75,.21,.004,.29,-.1);tb('plain','#31506e',5.15,.78,9.1,.24,.04,.3,.15,0,0,{r:.004});cyl('gloss','#e2ddcc',6.28,.81,8.72,.04,.095);tb('plain','#31393c',5.7,.45,7.95,.46,.07,.46,.5,0,0,{r:.03});tb('plain','#31393c',5.62,.78,8.17-.5,.42,.42,.06,.5,.12,0,{r:.03});cyl('metal','#555',5.7,.24,7.95,.025,.4);for(let i=0;i<5;i++)tb('metal','#444',5.7+Math.sin(i*1.257)*.14,.05,7.95+Math.cos(i*1.257)*.14,.03,.03,.28,i*1.257);solid.push([5.45,5.95,7.7,8.2,0,.9]);
 // cot where Toby slept
 box('metal','#6d7476',3.5,4.4,.3,.34,9.0-1.75,9.35,{r:.01});box('plain','#5b6650',3.52,4.38,.34,.46,7.3,9.33,{r:.05});box('plain','#39505f',3.5,4.4,.42,.5,7.28,8.6,{r:.04});box('plain','#cfcab6',3.65,4.25,.45,.58,8.9,9.28,{r:.06});for(const z of[7.35,9.25])for(const x of[3.54,4.36])cyl('metal','#6d7476',x,.15,z,.015,.3);solid.push([3.48,4.42,7.25,9.4,0,.6]);
 // shop wall bits
 box('plain','#6e4f32',7.965,7.995,1.2,2.1,7.75,9.15,{bake:false});pipe('metal','#8f9698',.02,[[.03,3.2,4.0],[.03,1.2,4.0]]);box('metal','#8f9698',.0,.06,1.1,1.25,3.95,4.05,{r:.01});

 /* ===== air handler room ===== */
 for(const[x,z,g]of[[13.4,6,'a'],[18,5.4,'a'],[22.4,6.6,'b'],[18.5,11.6,'a']]){box('metal','#7d8486',x-.75,x+.75,3.36,3.44,z-.16,z+.16,{bake:false});lamp(g,x-.7,x+.7,3.335,z-.12,z+.12,'#eef6ff',g==='b'?11:10);for(const k of[-.6,.6])cyl('metal','#666',x+k,4.0,z,.006,1.2)}
 // housekeeping pad and unit. air moves toward +x
 box('conc','#a9a69f',13.9,22.6,0,.14,7.9,10.3,{});solid.push([13.9,22.6,7.9,10.3,0,2.6]);
 const Z0=8.1,Z1=10.1,Y0=.24,Y1=2.5;box('metal','#4c5254',14.05,22.4,.14,.24,8.15,8.25);box('metal','#4c5254',14.05,22.4,.14,.24,9.95,10.05);
 const sec=(x0,x1)=>{box('paint',AHU,x0+.02,x1-.02,Y0,Y1,Z0+.02,Z1);for(const x of[x0,x1-.05])box('metal','#b3babb',x,x+.05,Y0,Y1+.01,Z0,Z0+.03,{bake:false});box('metal','#b3babb',x0,x1,Y1-.04,Y1+.02,Z0,Z0+.03,{bake:false});box('metal','#b3babb',x0,x1,Y0,Y0+.05,Z0,Z0+.03,{bake:false})};
 sec(14.1,15.7);sec(17.1,19.2);sec(19.2,22.35);
 // filter section: hollow so the racks show
 box('paint',AHU,15.7,17.1,Y0,Y0+.06,Z0+.02,Z1);box('paint',AHU,15.7,17.1,Y1-.2,Y1,Z0+.02,Z1);box('paint','#5d6c6b',15.7,17.1,Y0,Y1,Z1-.04,Z1);box('paint',AHU,15.7,15.86,Y0,Y1,Z0+.02,Z1-.02);box('paint',AHU,16.94,17.1,Y0,Y1,Z0+.02,Z1-.02);
 for(const y of[.3,.95,1.6,2.25])for(const x of[16.2,16.42])box('metal','#a5acae',x,x+.02,y,y+.05,Z0+.04,Z1-.05);for(const x of[15.7,17.05])box('metal','#b3babb',x,x+.05,Y0,Y1+.01,Z0,Z0+.03,{bake:false});box('metal','#b3babb',15.7,17.1,Y1-.04,Y1+.02,Z0,Z0+.03,{bake:false});
 // access doors on other sections
 const acc=(x0,x1)=>{box('paint','#879c9b',x0,x1,.42,2.3,Z0-.025,Z0+.03,{r:.012});box('gloss','#0e1517',(x0+x1)/2-.1,(x0+x1)/2+.1,1.5,1.75,Z0-.032,Z0);for(const y of[.75,2])box('metal','#3d4446',x1-.12,x1-.04,y-.05,y+.05,Z0-.06,Z0-.02,{r:.01})};acc(14.45,15.4);acc(17.4,18.3);acc(19.6,20.6);
 // coil piping with valves
 for(const[x,c,y,t]of[[18.55,'#3f78a8',.75,44],[18.9,'#3a6f9c',1.75,54]]){pipe('wrap','#d5d0c0',.085,[[x,y,Z0],[x,y,7.45],[x,3.7,7.45],[x,3.7,3.4]],{t,joint:'metal',jt:'#9fa5a7'});cyl('paint',c,x,2.2,7.45,.13,.16,'y',{t});ring('gloss',RED,x,2.2,7.2,.11,.012,'z');cyl('metal',STEEL,x,2.2,7.29,.015,.18,'z');box('plain',c,x-.1,x+.1,2.75,2.83,7.355,7.365,{bake:false})}
 // condensate trap
 pipe('metal','#b9774a',.022,[[17.5,.3,Z0],[17.5,.3,7.9-.1],[17.5,.12,7.8],[17.8,.12,7.8],[17.8,.26,7.8],[18.1,.26,7.8],[18.1,.05,7.8],[18.1,.05,7.1]]);cyl('metal','#b9774a',17.5,.36,7.8,.026,.09);cyl('metal','#4b5153',18.1,.006,7.05,.12,.012);
 // motor and belt drive at the fan end
 box('metal','#4c5254',20.9,22.3,.14,.2,7.1-.0,7.88);box('conc','#a9a69f',20.8,22.4,0,.14,7.0,7.9,{});solid.push([20.8,22.4,6.95,7.9,0,1.7]);cyl('paint','#36566b',21.35,.5,7.42,.23,.6,'x',{t:118});for(let i=0;i<10;i++)ring('paint','#36566b',21.12+i*.05,.5,7.42,.235,.008,'x',{t:118,n:24});cyl('paint','#2f4c5e',21.02,.5,7.42,.2,.08,'x',{t:112});box('paint','#36566b',21.2,21.5,.72,.84,7.34,7.5,{t:110,r:.01});box('metal','#4c5254',21.1,21.6,.2,.29,7.25,7.6);
 // electrical: disconnect is added by the game, conduit here
 pipe('metal','#9ca2a4',.018,[[19.0,4.3,3.34],[19.0+1.1,4.3,3.34],[20.1,2,3.34]]);pipe('metal','#9ca2a4',.014,[[20.9,1.1,Z0-.04],[20.9,3.2,Z0-.04],[20.9,3.2,3.36]]);
 // ducts
 const duct=(x0,x1,y0,y1,z0,z1)=>{box('metal','#b7bdbf',x0,x1,y0,y1,z0,z1,{t:62})};duct(21.0,22.1,2.5,4.2,8.5,9.7);duct(12.1,22.1,3.55,4.25,8.5,9.7);duct(14.3,15.3,2.5,3.5,8.3,9.9);duct(14.3,15.3,3.5,4.3,9.7,12.9);for(let x=12.6;x<21;x+=1.2)box('metal','#9ba2a4',x,x+.04,3.52,4.28,8.47,9.73,{bake:false,t:62});for(const y of[2.7,3.2])box('metal','#9ba2a4',20.97,22.13,y,y+.04,8.47,9.73,{bake:false});for(const y of[2.55,3.0])box('rubber','#33383a',14.28,15.32,y,y+.06,8.28,9.92,{bake:false});
 for(let x=12.8;x<21;x+=2.4)for(const z of[8.46,9.74])cyl('metal','#777',x,4.4,z,.006,.4);
 // overhead mains
 pipe('wrap','#d3cdbc',.12,[[12,4.0,4.1],[23.9,4.0,4.1]],{t:45,joint:'metal',jt:'#9fa5a7'});pipe('wrap','#cfc9b8',.12,[[12,4.0,4.5],[23.9,4.0,4.5]],{t:55,joint:'metal',jt:'#9fa5a7'});pipe('paint','#a3432c',.05,[[12,4.25,6.9],[23.9,4.25,6.9]]);for(let x=13.2;x<23;x+=2.1)cyl('metal','#b9a24a',x,4.16,6.9,.014,.09);
 // pumps on the east wall
 for(const z of[4.6,5.9]){box('conc','#a9a69f',22.5,23.9,0,.16,z-.42,z+.42,{s:1});cyl('paint','#2f6a78',23.3,.46,z,.2,.55,'x',{t:108});cyl('paint','#2f6a78',22.85,.46,z,.24,.2,'x',{t:60});for(let i=0;i<8;i++)ring('paint','#2f6a78',23.1+i*.055,.46,z,.205,.008,'x',{t:108,n:20});pipe('wrap','#d5d0c0',.075,[[22.85,.66,z],[22.85,3.9,z]],{t:46,joint:'metal',jt:'#9fa5a7'});cyl('metal','#c2c7c9',22.72,1.45,z,.055,.03,'x');solid.push([22.6,24,z-.45,z+.45,0,1.2])}
 // locker to hide in, workbench, drums, ladder, junk
 box('conc','#a9a69f',12.05,13.1,0,.06,11.6,12.9);for(const[x,z]of[[12.5,12.2],[12.55,11.5]]){cyl('paint',z>12?'#2c5f88':'#a5622a',x,.46,z,.28,.88,'y',{s:1});ring('paint',z>12?'#2c5f88':'#a5622a',x,.62,z,.285,.012);ring('paint',z>12?'#2c5f88':'#a5622a',x,.32,z,.285,.012);cyl('metal','#999',x+.1,.91,z,.04,.03)}
 for(const z of[9.2,9.6])tb('metal','#b9bfc1',12.25,1.35,z,.05,2.75,.05,0,0,.1);for(let i=0;i<8;i++)tb('metal','#b9bfc1',12.12+i*.034,.35+i*.32,9.4,.05,.03,.4);solid.push([12,12.6,9.1,9.7,0,2.5]);
 ctn(12.1,12.7,0,.5,7.2,7.8);ctn(12.14,12.66,.5,.42,7.24,7.76);solid.push([12.05,12.75,7.15,7.85,0,1]);ctn(19.9,20.5,0,.36,12.2,12.8);tb('plain','#8f6b42',21.6,.15,12.3,.6,.3,.5,.4,0,0,{r:.01,bk:1});solid.push([19.8,22,12,12.95,0,.6]);
 for(let i=0;i<5;i++)tb('plain','#8d8a80',15.1+i*.07,.32,12.75,.05,.6,.6,0,0,-.16);solid.push([14.9,15.6,12.4,13,0,.7]);
 for(const[x,z,r]of[[15.9,6.9,.4],[17.2,4.9,1.1],[20.3,5.2,.7],[14.4,5.1,.1]])tb('plain','#c3bda8',x,.004,z,.21,.003,.29,r);tb('plain','#6b2b22',16.6,.01,6.6,.34,.015,.26,.8,0,0,{r:.006});
 cyl('metal','#3c4244',16.4,.004,5.9,.13,.01);


 /* ===== pharmacy, north of the hall ===== */
 box('floor','#cdcfc4',13.3,20,-.2,0,-5.8,-.3,{});wall(1,-5.8,-.3,13.3,.3,3.4);wall(1,-5.8,-.3,19.7,.3,3.4);wall(0,13.3,20,-5.8,.3,3.4);
 box('conc','#8d8b86',13.3,20,3.4,3.6,-5.8,-.3,{});
 for(const[a,b,c,d]of[[13.6,19.7,-4.7,-.3],[13.6,14.75,-5.5,-4.7],[15.55,19.7,-5.5,-4.7]])box('ceil','#dcd8ca',a,b,2.98,3,c,d,{uv:.6});
 // hatch shaft and closed lid above the ladder
 for(const[a,b,c,d]of[[14.72,14.75,-5.5,-4.7],[15.55,15.58,-5.5,-4.7],[14.72,15.58,-4.73,-4.7]])box('paint','#6f7774',a,b,3,3.42,c,d,{bake:false});box('paint','#5e6764',14.75,15.55,3.36,3.42,-5.5,-4.73,{});box('metal','#aeb4b8',15.05,15.3,3.31,3.36,-5.2,-5.15,{bake:false});
 frame(0,14.45,15.55,-.3,.3,2.23);
 lamp('a',15.6,16.8,2.968,-2.3,-1.9,'#f4fbee',3.4);lamp('b',17.6,18.8,2.968,-1.3,-.9,'#f4fbee',3.0);
 // walk-in medicine cooler
 const WI='#e2e4df';box('paint',WI,17,19.62,0,2.6,-5.45,-2.9,{s:1,r:.02});box('paint','#d3d6d1',16.97,19.62,2.6,2.64,-5.47,-2.88);for(let z=-5.2;z<-2.95;z+=.6)box('paint','#c9ccc7',16.985,16.995,.05,2.55,z,z+.012,{bake:false});
 box('paint','#e8eae5',16.93,16.98,.04,2.08,-4.55,-3.55,{r:.012});box('metal','#c9ced0',16.88,16.93,.95,1.3,-3.7,-3.64,{r:.01});for(const y of[.35,1.75])box('metal','#b9bec0',16.9,16.95,y,y+.18,-4.56,-4.5);
 box('rubber','#2a2c2e',16.93,16.98,.02,.06,-4.55,-3.55,{bake:false});box('plain','#20262a',16.95,16.99,1.4,1.72,-3.4,-3.12,{r:.01,bake:false});
 pipe('wrap','#cfc9b8',.035,[[18.9,2.64,-5.25],[18.9,3.0,-5.25]]);pipe('metal','#b87333',.011,[[19.1,2.64,-5.25],[19.1,3.0,-5.25]]);
 // shelves of stock along the west wall and an island
 const shelf=(x0,x1,z0,z1,n)=>{box('metal','#9aa1a4',x0,x1,0,2.0,z0,z0+.03,{bake:false});for(let i=0;i<5;i++){const y=.15+i*.43;box('metal','#b4babd',x0,x1,y,y+.025,z0,z1,{});for(let k=0;k<n;k++){const z=z0+.08+((k*.37+i*.21)%1)*(z1-z0-.16),x=x0+.06+(k/n)*(x1-x0-.12),c=['#e7e3d8','#d9e3ea','#b8742a','#e9e6de','#2f5f8a','#cfd6c4'][(k+i*2)%6];if((k*7+i*3)%5)tb('plain',c,x,y+.09,z,.07+(k%3)*.03,.13+(k%2)*.05,.06,(k%4)*.2)}}box('metal','#9aa1a4',x0,x1,0,2.0,z1-.03,z1,{bake:false})};
 for(let z=-5.4;z<-2.7;z+=.9)shelf(13.62,14.02,z,z+.85,6);solid.push([13.6,14.05,-5.5,-2.6,0,2]);
 shelf(15.75,16.15,-3.9,-2.5,5);solid.push([15.7,16.2,-3.95,-2.45,0,2]);
 // counter with register
 box('paint','#5f6f6b',13.6,15.0,0,.95,-2.25,-1.75,{s:1});box('wood','#b98d5e',13.55,15.05,.95,1.0,-2.3,-1.7,{r:.01});box('plain','#202325',14.2,14.55,1.0,1.2,-2.15,-1.85,{r:.02});tb('plain','#d9d6cc',13.9,1.02,-2.0,.22,.01,.3,.3);
 // ladder to the roof hatch
 for(const x of[14.95,15.35])box('metal','#c8a42a',x-.02,x+.02,0,3.4,-5.47,-5.43,{bake:false});for(let y=.3;y<3.3;y+=.3)cyl('metal','#c9a52c',15.15,y,-5.45,.013,.4,'x');
 // spilled bottles
 for(const[x,z,r]of[[16.6,-1.4,.4],[16.9,-1.2,1.9],[14.6,-3.1,.8],[17.4,-2.3,2.5],[15.2,-1.0,1.2]])tb('plain',x>16?'#b8742a':'#e7e3d8',x,.035,z,.07,.07,.13,r,Math.PI/2);
 tb('plain','#3a5f9b',16.4,.3,-.9,.44,.04,.42,.6,1.2,0,{r:.015});

 /* ===== roof of the low wing, outside. ground of the roof is y 0, the street is 14 m below ===== */
 NB=true;const S0=solid.length;
 box('conc','#5f5e59',39.7,50.3,-.5,0,-10.3,-1.7,{uv:3});for(let i=0;i<14;i++)tb('plain','#4a4945',40.6+((i*3.7)%9),.004,-9.5+((i*2.3)%7),.9,.003,.6,i*.4);
 for(const[a,b,c,d]of[[39.7,50.3,-10.3,-10],[39.7,50.3,-2,-1.7],[39.7,40,-10,-2]])box('conc','#8a877f',a,b,0,.82,c,d,{s:1});for(const[a,b,c,d]of[[39.65,50.35,-10.35,-9.95],[39.65,50.35,-2.05,-1.65],[39.65,40.05,-10,-2]])box('metal','#9ba1a3',a,b,.82,.89,c,d);
 box('wall','#9c968a',50,58,-.5,24,-16,6,{s:1,uv:3});solid.push([39,51,-11,-10.3,0,2],[39,51,-1.7,-1,0,2],[39,39.7,-11,-1,0,2]);
 // facade down to the street
 for(const[a,b,c,d]of[[39.4,39.7,-10.6,-1.4],[39.4,50.6,-10.6,-10.3],[39.4,50.6,-1.7,-1.4]])box('wall','#9c968a',a,b,-14.2,0,c,d,{uv:3});
 const win=(x,y,z,dir,lit)=>{const w=.9,h=1.3;if(dir)push(lit?'glow':'gloss',new T.BoxGeometry(.04,h,w),lit?['#d9a85a','#9fb6c9','#e0c68f'][lit%3]:'#0c1216',70,M4.makeTranslation(x,y,z).clone());else push(lit?'glow':'gloss',new T.BoxGeometry(w,h,.04),lit?['#d9a85a','#9fb6c9','#e0c68f'][lit%3]:'#0c1216',70,M4.makeTranslation(x,y,z).clone())};
 for(let f=0;f<3;f++){const y=-12+f*3.9;for(let k=0;k<6;k++){win(39.38,y,-9.4+k*1.4,1,(f*5+k*3)%11===0?f+k:0);win(40.8+k*1.6,y,-10.62,0,(f*7+k)%13===0?2:0);win(40.8+k*1.6,y,-1.38,0,(f+k*5)%9===0?1:0)}}
 for(let f=0;f<7;f++)for(let k=0;k<12;k++){const lit=(f*11+k*7)%17===0?f+k+1:0;push(lit?'glow':'gloss',new T.BoxGeometry(.04,1.3,.9),lit?['#d9a85a','#9fb6c9','#e0c68f'][lit%3]:'#0c1216',70,M4.makeTranslation(49.98,2+f*3,-15+k*1.7).clone())}
 // street, curb, wrecks and fires
 box('conc','#2a2a2b',-60,160,-15,-14,-120,120,{uv:6});box('conc','#4a4945',20,39.4,-14.2,-14,-14,2,{uv:3});
 for(const[x,z,r]of[[33,-6,.3],[31.5,-12.5,1.2],[35.5,1.5,-.4]]){tb('paint',['#7a1c18','#c9c6bd','#2e3a44'][Math.abs(Math.round(x))%3],x,-13.35,z,4.4,1.1,1.9,r,0,0,{r:.2});tb('gloss','#0b0f12',x,-12.55,z,2.2,.6,1.7,r,0,0,{r:.15})}
 tb('paint','#e8e6dc',28.5,-12.9,-3.5,6,2.2,2.4,.1,0,0,{r:.15});tb('plain','#a8201c',28.5,-12.2,-3.5,6.05,.25,2.45,.1);
 for(const[x,z]of[[37,-12],[36.5,-4],[37.2,.5]])for(let i=0;i<3;i++)tb('plain','#9b8b6a',x+i*.1,-13.6,z+i*.55,.5,.8,.5,i*.3);
 // city across the street
 for(let i=0;i<9;i++){const x=-10+i*9,h=8+((i*37)%22),z=-48-((i*13)%10);box('wall','#3b3d40',x,x+7,-14,h,z,z+6,{uv:4});for(let f=0;f<h/3.2+3;f++)for(let k=0;k<4;k++){const lit=(i*5+f*3+k*7)%9===0;if((f+k+i)%3)push(lit?'glow':'gloss',new T.BoxGeometry(.9,1.2,.04),lit?'#c9a165':'#090c0e',70,M4.makeTranslation(x+1+k*1.6,-12+f*3.2,z+6.03).clone())}}
 for(let i=0;i<7;i++){const z=i<3?-36+i*10:-4+i*14,h=6+((i*29)%18),x=i<3?8+((i*7)%6):-14-((i*7)%6);box('wall','#35373a',x-6,x,-14,h,z,z+7,{uv:4});for(let f=0;f<h/3.2+3;f++)for(let k=0;k<4;k++){const lit=(i*3+f*5+k)%11===0;if((f+k)%3)push(lit?'glow':'gloss',new T.BoxGeometry(.04,1.2,.9),lit?'#b9c4cf':'#090c0e',70,M4.makeTranslation(x+.03,-12+f*3.2,z+1+k*1.6).clone())}}
 // hatch, condensing unit, disconnect, exhaust fan, vents
 for(const[a,b,c,d]of[[40.85,41.75,-3.75,-3.65],[40.85,41.75,-2.95,-2.85],[40.85,40.95,-3.65,-2.95],[41.65,41.75,-3.65,-2.95]])box('paint','#6f7774',a,b,0,.42,c,d,{});box('plain','#050607',40.95,41.65,.3,.31,-3.65,-2.95);tb('paint','#5e6764',41.3,.82,-3.8,.86,.06,.86,0,-1.45,0,{r:.01});solid.push([40.85,41.75,-3.75,-2.85,0,.5]);
 box('metal','#7f8689',44.7,46.5,0,.12,-8.4,-7.3);box('paint','#b8bcb9',44.85,46.35,.12,1.12,-8.3,-7.4,{s:1,r:.02});box('metal','#6d7476',44.87,45.55,.18,1.06,-7.42,-7.38);for(let i=0;i<20;i++)box('metal','#4f5658',44.9+i*.032,44.905+i*.032,.2,1.04,-7.43,-7.4,{});
 cyl('metal','#2b2f31',45.6,1.14,-7.85,.33,.04);for(let i=0;i<6;i++)ring('metal','#2b2f31',45.6,1.17,-7.85,.06+i*.055,.004,'y',{n:24});
 box('paint','#a9adaa',45.6,46.3,.25,.95,-7.42,-7.38,{r:.01});box('plain','#d8d4c4',45.68,45.95,.75,.9,-7.38,-7.375);
 pipe('wrap','#2c2f30',.035,[[46.35,.45,-7.6],[46.9,.45,-7.6],[46.9,.06,-7.6]]);pipe('metal','#b87333',.011,[[46.35,.3,-7.95],[47.0,.3,-7.95],[47.0,.06,-7.95]]);box('metal','#8e9496',46.75,47.15,0,.12,-8.1,-7.45);
 for(const x of[47.35,47.85])box('metal','#9aa0a2',x-.02,x+.02,0,1.4,-7.32,-7.28);box('metal','#9aa0a2',47.3,47.9,1.35,1.39,-7.34,-7.26);box('paint','#7a7f7c',47.45,47.75,.95,1.32,-7.28,-7.12,{r:.01});box('plain','#a8201c',47.71,47.75,1.0,1.2,-7.12,-7.05);solid.push([47.3,47.9,-7.35,-7.1,0,1.5]);
 cyl('metal','#8f9597',48.4,.35,-4.2,.45,.7);ball('metal','#8f9597',48.4,.75,-4.2,.55,{sy:.55});solid.push([47.9,48.9,-4.7,-3.7,0,1]);for(const[x,z]of[[43.2,-9.3],[49.3,-2.8],[42.1,-6.2]])cyl('metal','#8a9092',x,.4,z,.05,.8);
 // red beacon on the tower wall
 box('plain','#20262a',49.9,50,9.8,10.1,-6.2,-5.9);push('lamp_c',new T.BoxGeometry(.08,.14,.14),'#ff2a12',86,M4.makeTranslation(49.9,10.2,-6.05).clone());
 NB=false;const ROOF=solid.length-S0;
 /* ===== stop 4: kitchen. its own spot far east, lit in the shader, not baked ===== */
 NB=true;{const C=36,KW='#b3ae9f',KL='#8e8877';
 box('floor','#7d4c3c',61.7,74.3,-.2,0,-3.8,3.8,{uv:1.2});box('ceil','#b9b6ac',61.7,74.3,3,3.1,-3.8,3.8,{uv:.6});
 wall(0,61.7,74.3,-3.8,.3,3,[],KW,KL);wall(0,61.7,74.3,3.5,.3,3,[],KW,KL);wall(1,-3.5,3.5,61.7,.3,3,[],KW,KL);wall(1,-3.5,3.5,74,.3,3,[],KW,KL);
 // stair door on the west wall
 box('paint','#4a5552',61.98,62.06,0,2.2,-.62,-.56);box('paint','#4a5552',61.98,62.06,0,2.2,.56,.62);box('paint','#4a5552',61.98,62.06,2.14,2.2,-.62,.62);box('paint','#55605e',61.99,62.03,0,2.14,-.56,.56);box('metal','#aeb4b8',62.03,62.08,.95,1.0,.3,.48);box('gloss','#10161a',62.03,62.04,1.35,1.75,-.2,.2);
 // range and hood on the north wall
 box('metal','#9aa0a2',62.6,66.4,0,.9,-3.5,-2.75,{s:1});for(let i=0;i<4;i++){const x=63.1+i*.95;for(const z of[-3.25,-2.98])ring('metal','#1c1f21',x,.915,z,.1,.012,'y',{n:16})}box('metal','#3a3d40',62.6,66.4,.3,.75,-2.76,-2.74);
 box('metal','#a7adaf',62.5,66.5,2.05,2.6,-3.5,-2.6);box('metal','#8d9395',62.5,66.5,2.6,3,-3.5,-3.2);
 // prep table and sink
 box('metal','#b7bdbf',63.6,66.4,.86,.9,-.6,.6,{s:1});for(const[x,z]of[[63.7,-.5],[66.3,-.5],[63.7,.5],[66.3,.5]])box('metal','#9aa0a2',x-.03,x+.03,0,.86,z-.03,z+.03,{bake:false});box('metal','#9aa0a2',63.6,66.4,.2,.23,-.6,.6);
 for(const[x,z,w,h]of[[64.2,-.2,.35,.12],[65.6,.25,.5,.06],[65.1,-.35,.3,.2]])box('plain',['#e9e6dc','#c9c6bd','#7a7f7c'][Math.round(x)%3],x-w/2,x+w/2,.9,.9+h,z-.15,z+.15);
 box('metal','#b7bdbf',63,66,0,.9,2.9,3.5,{s:1});box('metal','#6f7578',63.3,64.4,.75,.9,3,3.4);box('metal','#6f7578',64.6,65.7,.75,.9,3,3.4);cyl('metal','#c9cdcf',64.5,1.15,3.4,.015,.5,'y');
 box('metal','#a1a7a9',66.6,68.1,0,1.9,2.9,3.5,{s:1});box('plain','#c9c6bd',66.7,68,1.0,1.04,2.95,3.45);
 // walk-in cooler box against the north east corner
 const WI=[68.5,72.5,-3.5,.6],BX='#80837d',IN='#a9aca6';
 box('paint',BX,68.5,68.6,0,2.5,-3.5,-1.95,{s:1,t:C});box('paint',BX,68.5,68.6,0,2.5,-.85,.6,{s:1,t:C});box('paint',BX,68.5,68.6,2.1,2.5,-1.95,-.85,{t:C});
 box('paint',BX,68.5,72.5,0,2.5,.5,.6,{s:1,t:C});box('paint',BX,72.4,72.5,0,2.5,-3.5,.6,{s:1,t:C});box('paint',BX,68.5,72.5,2.5,2.6,-3.5,.6,{t:C});box('paint',IN,68.6,72.4,2.4,2.5,-3.5,.5,{t:C});
 box('paint',IN,68.6,72.4,.01,.04,-3.5,.5,{t:C});box('metal','#d8d9d4',68.48,68.5,2.08,2.12,-1.98,-.82);
 // vapor proof light inside the box
 box('plain','#e8e6dc',70.2,70.8,2.32,2.4,-1.6,-1.2,{r:.01});
 // evaporator coil on the east wall, two fans facing in
 box('metal','#aeb2b2',71.8,72.4,1.85,2.38,-2.3,-.5,{t:28});for(let i=0;i<22;i++)box('metal','#8d9393',71.77,71.79,1.9,2.33,-2.25+i*.08,-2.24+i*.08,{t:24});box('metal','#9aa0a0',71.6,72.4,1.8,1.86,-2.35,-.45,{t:30});
 for(const z of[-1.85,-.95]){ring('metal','#2b2f31',71.76,2.11,z,.17,.012,'x',{n:24});cyl('metal','#2b2f31',71.76,2.11,z,.04,.03,'x',{t:30})}
 // drain line with heat tape, out through the south wall to a floor drain
 pipe('metal','#d5d6d0',.016,[[72.05,1.8,-.6],[72.05,1.8,.25],[72.05,.35,.25],[72.05,.35,.95],[72.05,.06,.95]],{t:40});
 for(let y=.42;y<1.75;y+=.085)ring('wrap','#3c2a22',72.05,y,.25,.019,.006,'y',{t:84,n:10});for(let z=.29;z<.9;z+=.085)ring('wrap','#3c2a22',72.05,.35,z,.019,.006,'z',{t:84,n:10});
 box('metal','#55595b',71.85,72.25,0,.012,.8,1.1);
 // wire shelving, nearly bare
 const shelf=(x0,x1,z0,z1)=>{for(const x of[x0,x1])for(const z of[z0,z1])box('metal','#b9bdbd',x-.015,x+.015,0,1.9,z-.015,z+.015,{bake:false,t:C});for(let y=.25;y<2;y+=.45){box('metal','#c3c6c6',x0,x1,y,y+.02,z0,z1,{bake:false,t:C});box('metal','#c3c6c6',x0,x1,y+.02,y+.05,z0,z0+.02,{bake:false,t:C})}solid.push([x0,x1,z0,z1,0,2])};
 shelf(68.75,71.55,-3.4,-2.9);shelf(68.75,70.9,.0,.45);
 for(const[x,y,z,w,c]of[[69.1,.27,-3.15,.4,'#6e1e1a'],[71.2,1.17,-3.2,.35,'#c9c6bd'],[69.4,1.62,.22,.45,'#c9c6bd'],[70.3,.27,.25,.35,'#6e1e1a'],[69.9,1.17,-3.12,.3,'#7a2620']])box('plain',c,x-w/2,x+w/2,y,y+.16,z-.17,z+.17,{t:C});
 for(const[x,z,r]of[[69.6,-2.6,.4],[70.4,-2.2,1.6],[69.2,-1.3,2.4]])tb('plain','#e9e8e2',x,.045,z,.5,.004,.32,r,0,0,{t:C});
 for(let i=0;i<14;i++){const x=70.6-i*.3+Math.sin(i*1.7)*.08,z=-2.5+i*.12+Math.cos(i*2.3)*.07;cyl('plain','#5a0f0c',x,.042,z,.025+(i%3)*.012,.003,'y',{bk:false,t:C,n:10})}
 // hood light, fluorescent over the prep table, red emergency by the stairs
 push('lamp_b',new T.BoxGeometry(1.2,.03,.3),'#f4fbee',86,M4.makeTranslation(65,2.98,0).clone());box('plain','#d8d8d0',64.35,65.65,2.99,3,-.2,.2,{bake:false});
 push('lamp_a',new T.BoxGeometry(.5,.02,.3),'#eef6ff',86,M4.makeTranslation(70.5,2.31,-1.4).clone());
 box('plain','#d8d5c8',62.06,62.16,2.44,2.56,-.13,.13,{r:.01});push('lamp_c',new T.BoxGeometry(.04,.1,.2),'#ff2a12',86,M4.makeTranslation(62.17,2.5,0).clone());
  /* ===== service stairwell: hall door at the top (x 78), one flight down, kitchen door at the bottom (x 86.4) ===== */
 {const SW='#a29d8f',SL='#7d786a',ST='#5f5c55';
 box('floor','#5a5550',78,80,-.25,0,-1.25,1.25,{uv:1});box('floor','#5a5550',84,86.4,-3.05,-2.8,-1.25,1.25,{uv:1});
 for(let i=0;i<16;i++){const x0=80+i*.25,top=-(i+1)*.175;box('conc',ST,x0,x0+.25,-3.05,top,-1.25,1.25,{uv:.6});box('metal','#3b3d3e',x0-.005,x0+.03,top-.006,top+.004,-1.2,1.2,{bake:false})}
 box('wall',SW,77.8,86.6,-3.05,3.2,1.25,1.4,{uv:.8});box('wall',SW,77.8,86.6,-3.05,3.2,-1.4,-1.25,{uv:.8});box('wall',SW,77.6,77.8,-3.05,3.2,-1.4,1.4);box('wall',SW,86.4,86.6,-3.05,3.2,-1.4,1.4);
 for(const z of[1.245,-1.245])tb('paint','#3e5a50',82.2,-1.0,z,9.2,.05,.012,0,0,-.0);
 box('ceil','#8f8b80',77.8,86.6,3.0,3.1,-1.4,1.4,{uv:.6});
 // doors: hall side at the top, kitchen side at the bottom
 box('paint','#4a5552',77.8,77.86,0,2.2,-.56,.56);box('metal','#aeb4b8',77.86,77.92,.95,1.0,-.3,.3);
 box('paint','#4a5552',86.34,86.4,-2.8,-.6,-.56,.56);box('metal','#aeb4b8',86.28,86.34,-1.85,-1.8,-.3,.3);box('gloss','#10161a',86.33,86.34,-1.45,-1.05,-.2,.2);
 // handrail down the south wall, brackets
 tb('metal','#8d9496',82,-.45,-1.12,4.88,.045,.045,0,0,-.6107,{r:.02});for(const x of[80.4,82,83.6]){const y=.95-(x-80)*.7;box('metal','#8d9496',x-.02,x+.02,y-.12,y-.02,-1.25,-1.12,{bake:false})}
 tb('metal','#8d9496',79,.95,-1.12,2,.045,.045,0,0,0,{r:.02});tb('metal','#8d9496',85.2,-1.85,-1.12,2.4,.045,.045,0,0,0,{r:.02});
 // pipes along the ceiling and down the wall
 pipe('metal','#6f7677',.05,[[77.9,2.75,1.05],[86.3,2.75,1.05]],{t:30});pipe('wrap','#c9c3b0',.07,[[77.9,2.55,.8],[86.3,2.55,.8]],{t:30});pipe('metal','#6f7677',.04,[[85.9,2.75,1.05],[85.9,-2.8,1.05]],{t:30});
 // what was left behind: a tipped bus cart, trays, a dropped stock pot, dark smears
 tb('metal','#9aa0a2',85.3,-2.55,-.7,.9,.5,.5,0,0,1.35,{r:.02});for(const[x,z,r]of[[84.6,.4,.4],[85.6,.1,1.9],[83.9,-.3,.8]])tb('plain','#8c8a82',x,-2.79,z,.45,.012,.33,r);cyl('metal','#b9bdbf',84.9,-2.66,.75,.17,.28,'x',{t:30});
 for(let i=0;i<9;i++)cyl('plain','#3f0d0a',79.2+i*.09+Math.sin(i)*.03,.004,.75-i*.05,.05+(i%3)*.02,.003,'y',{bk:false,n:10});
 tb('plain','#3f0d0a',78.05,.6,.95,.012,.9,.25,0,0,0);
 // lights: a dying tube at the top, red emergency light over the kitchen door
 push('lamp_b',new T.BoxGeometry(.9,.03,.18),'#f4fbee',86,M4.makeTranslation(79.2,2.97,0).clone());box('plain','#d8d8d0',78.7,79.7,2.99,3,-.12,.12,{bake:false});
 box('plain','#d8d5c8',86.3,86.4,-.42,-.3,-.13,.13,{r:.01});push('lamp_c',new T.BoxGeometry(.04,.1,.2),'#ff2a12',86,M4.makeTranslation(86.29,-.36,0).clone());
 solid.push([77.6,86.6,1.25,1.6,-3,3.2],[77.6,86.6,-1.6,-1.25,-3,3.2],[77.4,77.8,-1.4,1.4,-3,3.2],[86.4,86.8,-1.4,1.4,-3,3.2],[84.8,85.8,-.95,-.45,-3,1])}
 }NB=false;
 /* ===== stop 5: third floor isolation wing. far east again, lit in the shader, not baked. NR keeps a list of boxes so the flashlight knows where the walls are ===== */
 NB=true;NR=true;{const TP='#b9bfb8',LW='#5f7a86',H=2.9,W=.15;
 // floor and ceilings
 box('floor','#a9b0ac',99.6,122.3,-.2,0,-1.45,1.45,{});box('floor','#a3a99f',104.9,115.3,-.2,0,-5.4,-1.45,{});box('floor','#a3a99f',104.9,115.3,-.2,0,1.45,5.4,{});box('conc','#8f8d87',115.3,121.8,-.2,0,-6,-1.45,{});
 box('ceil','#a9aca2',99.6,122.3,H,H+.1,-1.45,1.45,{uv:.6});box('ceil','#a9aca2',104.9,115.3,H,H+.1,-5.4,-1.45,{uv:.6});box('ceil','#a9aca2',104.9,115.3,H,H+.1,1.45,5.4,{uv:.6});box('conc','#6f6d68',115.3,121.8,H,H+.1,-6,-1.45,{});
 // corridor walls with doorways, room walls, room to room openings
 wall(0,99.8,122,-1.45,W,H,[[106.4,107.6,2.2],[111.4,112.6,2.2],[117,119.6,2.5]],TP,LW);wall(0,99.8,122,1.3,W,H,[[106.9,108.1,2.2],[112,113.2,2.2]],TP,LW);
 wall(1,-1.45,1.45,99.7,W,H,[],TP,LW);wall(1,-1.45,1.45,122,W,H,[],TP,LW);
 wall(0,104.9,115.3,-5.4,W,H,[],TP,LW);wall(0,104.9,115.3,5.25,W,H,[[106.6,108.4,2.1,1],[111.7,113.5,2.1,1]],TP,LW);
 for(const[a,b]of[[-5.25,-1.45],[1.45,5.25]]){const op=a<0?[[-4.7,-3.6,2.2]]:[[3.6,4.7,2.2]];wall(1,a,b,104.9,W,H,[],TP,LW);wall(1,a,b,110,W,H,op,TP,LW);wall(1,a,b,115.15,W,H,[],TP,LW)}
 wall(0,115.3,121.7,-6,W,H,[],'#a19f94','#6c7274');wall(1,-6,-1.45,121.6,W,H,[],'#a19f94','#6c7274');wall(1,-6,-5.4,115.15,W,H,[],'#a19f94','#6c7274');
 for(const[a,b]of[[106.4,107.6],[111.4,112.6]])frame(0,a-.02,b+.02,-1.45,W,2.22);for(const[a,b]of[[106.9,108.1],[112,113.2]])frame(0,a-.02,b+.02,1.3,W,2.22);
 // open room doors, folded back against the walls inside
 for(const[x,z]of[[106.35,-1.52],[111.35,-1.52],[108.15,1.52],[113.25,1.52]]){const s=z<0?-1:1,l=x===106.35||x===111.35?-1:1;box('wood','#8f7352',Math.min(x,x+l*1.05),Math.max(x,x+l*1.05),.012,2.13,Math.min(z,z+s*.045),Math.max(z,z+s*.045),{r:.008});box('metal',STEEL,Math.min(x+l*.05,x+l*1),Math.max(x+l*.05,x+l*1),.03,.25,Math.min(z,z+s*.05),Math.max(z,z+s*.05),{bake:false})}
 // handrails and bumper strips
 for(const[z,runs]of[[-1.27,[[100.2,103.8],[104.5,106.3],[107.7,111.3],[112.7,116.9],[119.7,121.8]]],[1.27,[[100.2,102.9],[104.5,106.8],[108.2,109.2],[110.4,111.9],[113.3,121.8]]]])for(const[a,b]of runs){tb('wood','#8d7455',(a+b)/2,.92,z,b-a,.13,.04,0,0,0,{r:.015});}
 // ceiling grid, light fittings, missing tiles hanging down
 for(let x=100;x<122;x+=1.2)box('plain','#8e9088',x-.012,x+.012,H-.012,H,-1.3,1.3,{bake:false});for(const z of[-.65,0,.65])box('plain','#8e9088',99.8,122,H-.012,H,z-.012,z+.012,{bake:false});
 push('lamp_b',new T.BoxGeometry(1.15,.03,.55),'#eef8ee',86,M4.makeTranslation(108.6,H-.03,0).clone());box('plain','#c9ccc4',107.98,109.22,H-.02,H-.002,-.32,.32,{bake:false});
 for(const x of[101.4,114.6])box('plain','#5c605c',x-.6,x+.6,H-.03,H-.005,-.3,.3,{bake:false});tb('plain','#8b8f88',114.9,2.55,.12,1.15,.03,.55,.1,0,.5);
 for(const[x,z,r]of[[105.6,.6,.4],[113.6,-.7,1.1],[120.6,.4,.2]])tb('ceil','#a7a698',x,.02,z,.58,.02,.55,r,0,0,{uv:.6});tb('ceil','#a7a698',110.9,2.6,-.3,.58,.02,.58,.2,.8,.2,{uv:.6});
 pipe('wrap','#bdb8a8',.06,[[99.9,2.72,-1.12],[121.9,2.72,-1.12]],{joint:'metal'});
 // stair door at the west end, exit sign, wing door frame, red lights
 box('paint','#4a5552',99.85,99.9,0,2.2,-.62,-.56);box('paint','#4a5552',99.85,99.9,0,2.2,.56,.62);box('paint','#4a5552',99.85,99.9,2.14,2.2,-.62,.62);box('paint','#55605e',99.85,99.88,0,2.14,-.56,.56);box('metal',STEEL,99.88,99.94,.95,1.0,-.48,.3);box('gloss','#10161a',99.88,99.89,1.35,1.75,-.2,.2);
 box('paint','#4a5552',104,104.2,0,2.3,-1.3,-1.18);box('paint','#4a5552',104,104.2,0,2.3,1.18,1.3);box('wall',TP,104,104.2,2.24,H,-1.3,1.3,{});solid.push([104,104.2,-1.3,-1.2,0,H],[104,104.2,1.2,1.3,0,H]);
 for(const[x,z]of[[104.26,0],[121.94,0]]){box('plain','#cfccc0',x-.05,x+.05,2.38,2.5,-.13,.13,{r:.01});push('glow',new T.BoxGeometry(.05,.09,.2),'#ff2a12',86,M4.makeTranslation(x+(x<110?.05:-.05),2.44,0).clone())}
 // what is left of the seal: chain and padlock on the floor, strips of tape on the frame
 for(let i=0;i<15;i++)ring('metal','#8d9395',103.2+i*.052,.014+(i%3)*.004,-.35+Math.sin(i*.7)*.13,.036,.009,i%2?'x':'y',{n:10});tb('metal','#b59a3a',103.06,.03,-.2,.1,.05,.09,.5,0,0,{r:.012});
 for(let k=0;k<2;k++)for(let i=0;i<9;i++){const z=k?1.16:-1.16;tb('plain',i%2?'#a8201c':'#d8d4c4',103.97-(i%3)*.012,.35+i*.21,z+(i%2)*.02*(k?-1:1),.006,.215,.06,.15*(i%3-1),0,.12*Math.sin(i*2))}
 for(let i=0;i<7;i++)tb('plain',i%2?'#a8201c':'#d8d4c4',103.7-i*.11,.006,.85+Math.sin(i)*.08,.12,.004,.055,.2*i);
 // vestibule: gown cart, bin, boxes of gloves
 box('plain','#7f9298',100.5,101.4,.12,1.05,.78,1.24,{r:.02,s:1});for(let i=0;i<4;i++)box('plain','#64777d',100.54,101.36,.17+i*.22,.35+i*.22,.765,.785,{r:.008});box('plain','#d5d2c6',100.6,100.86,1.05,1.17,.9,1.1,{r:.006});box('plain','#5d86a0',100.95,101.2,1.05,1.14,.92,1.12,{r:.006});tb('plain','#aebfb2',101.9,.03,.9,.6,.05,.4,.6,0,0,{r:.02});cyl('plain','#a8201c',102.25,.3,-1.02,.17,.6,'y',{r2:.2,s:1});
 box('plain','#262b2d',103.3,103.62,1.36,1.62,1.255,1.3,{r:.008,bake:false});
 // corridor dressing
 gurney(105.32,-.92,.03);chair(120.9,.75,-2.2);
 cyl('metal','#c4c9cb',113.7,.95,1.02,.012,1.8);tb('metal','#c4c9cb',113.7,1.85,1.02,.3,.012,.012);for(const a of[0,1.05,2.1])tb('metal','#b5babc',113.7,.05,1.02,.5,.025,.03,a);tb('plain','#8d2420',113.82,1.66,1.02,.11,.2,.03,0,0,0,{r:.014});
 for(const[x,z,r]of[[106.4,.5,.3],[109.3,-.6,1.2],[112.2,.4,.8],[116,-.3,.2],[118.2,.7,2],[120.2,-.8,.5]])tb('plain','#b9b5a5',x,.004,z,.21,.003,.29,r);
 // stacked beds across the far end
 tb('metal','#9ea4a6',121.55,.5,-.1,.7,.06,2.1,.12,0,.5,{r:.02});tb('rubber','#38505a',121.35,.75,.1,.6,.13,1.9,.12,0,1.1,{r:.05});tb('metal','#8f9597',121.6,1.3,-.2,.08,1.6,.06,.1,.3,0);solid.push([121.1,122,-1.3,1.3,0,1.6]);
 // hide lockers: hall, and by the mechanical alcove
 const lk=(x0,x1,z0,z1,dir)=>{box('paint','#6d8079',x0,x1,.06,2.05,z0,z1,{r:.012});solid.push([x0-.02,x1+.02,z0-.02,z1+.02,0,2.1]);for(let k=0;k<7;k++)dir?box('plain','#15191a',x1-.005,x1+.008,1.45+k*.055,1.472+k*.055,z0+.12,z1-.12,{bake:false}):box('plain','#15191a',x0+.12,x1-.12,1.45+k*.055,1.472+k*.055,z0-.008,z0+.005,{bake:false});dir?box('metal',STEEL,x1,x1+.04,1,1.18,z1-.14,z1-.1,{bake:false}):box('metal',STEEL,x1-.14,x1-.1,1,1.18,z0-.04,z0,{bake:false})};
 lk(109.3,110.2,.66,1.3,0);lk(115.32,115.96,-3.3,-2.4,1);
 // patient rooms
 const bed=(x,z,s)=>{gurney(x,z,Math.PI/2,s);box('metal','#8d9496',x-.36,x+.36,.6,1.15,z<0?-5.24:5.2,z<0?-5.2:5.24,{bake:false})};bed(108.6,-4.1,1);bed(113.6,-4.1,0);bed(106.1,3.9,0);bed(114.3,3.95,1);
 for(const[x,z]of[[107.6,-4.9],[112.6,-4.9],[107,4.95],[113.35,4.9]]){box('plain','#a9a493',x-.22,x+.22,0,.72,z-.2,z+.2,{r:.02,s:1});for(const y of[.2,.45])box('metal',STEEL,x-.06,x+.06,y,y+.02,z<0?z+.2:z-.22,z<0?z+.22:z-.2,{bake:false})}
 for(const[x,z]of[[109.4,-4.6],[105.3,4.7],[111,-2.6]]){cyl('metal','#c4c9cb',x,.95,z,.012,1.8);tb('metal','#c4c9cb',x,1.85,z,.3,.012,.012);for(const a of[0,1.05,2.1])tb('metal','#b5babc',x,.05,z,.5,.025,.03,a);tb('plain','#c9d3d0',x+.12,1.68,z,.11,.2,.03,0,0,0,{r:.014})}
 for(const[x,z]of[[108.6,-5.2],[113.6,-5.2]]){box('plain','#1d2325',x-.95,x-.6,1.45,1.75,z,z+.12,{r:.012});box('gloss','#0a1012',x-.92,x-.63,1.49,1.72,z+.12,z+.125)}
 // privacy curtains, folded
 const curt=(x0,x1,z,c)=>{for(let x=x0,i=0;x<x1;x+=.09,i++)tb('plain',c,x,1.35,z+(i%2?.025:-.025),.1,2.0,.012,i%2?.5:-.5);box('metal','#8f9698',x0-.1,x1+.6,2.4,2.42,z-.01,z+.01,{bake:false})};curt(109.0,109.65,-3.0,'#7f9690');curt(114.0,114.65,-3.0,'#8b8a78');curt(110.35,110.9,2.9,'#7f9690');curt(105.3,105.75,2.9,'#8b8a78');for(const[x0,x1,z]of[[108.95,109.7,-3],[113.95,114.7,-3],[110.3,110.95,2.9],[105.25,105.8,2.9]]){nray.push([x0,x1,.35,2.35,z-.04,z+.04]);solid.push([x0,x1,z-.04,z+.04,0,2.3])}
 // windows on the south side, night outside
 for(const[a,b]of[[106.6,108.4],[111.7,113.5]]){box('gloss','#131c2a',a,b,1,2.1,5.33,5.36);box('paint','#5d6663',a,b,.98,1.03,5.22,5.3);box('paint','#5d6663',(a+b)/2-.02,(a+b)/2+.02,1,2.1,5.29,5.33);for(let i=0;i<9;i++)tb('plain','#8e8d80',(a+b)/2,2.05-i*.06,5.24,1.75,.003,.05,0,.6,i>6?.1:0)}solid.push([106.6,108.4,5.25,5.4,0,2.9],[111.7,113.5,5.25,5.4,0,2.9]);
 tb('plain','#23343d',109.2,.2,3,.46,.04,.44,.6,1.3,0,{r:.015});for(const[x,z,r]of[[107.4,-2.6,.2],[108.1,3.1,1.4],[112.7,-3.6,.7],[111.2,3.4,2.1]])tb('plain','#c2beb0',x,.012,z,.7,.02,.45,r,0,0,{r:.008});
 // mechanical alcove. air comes down from the wing, through the damper, into the fan, and up to the roof
 box('conc','#a5a29b',118.2,121,0,.12,-5.75,-4.05,{});solid.push([118.2,121,-5.8,-4.05,0,2]);
 const D='#8f9899';box('paint',D,115.6,116.35,1.0,H,-5.3,-4.55,{t:66});box('paint',D,115.6,118.55,1.0,1.75,-5.3,-4.55,{t:66});for(const x of[116.4,117.6,118.1])box('metal','#90979a',x,x+.05,.97,1.78,-5.33,-4.52,{bake:false});for(const y of[2.0,2.5])box('metal','#90979a',115.57,116.38,y,y+.05,-5.33,-4.52,{bake:false});
 for(const x of[116,117.9])box('metal','#6d7476',x-.03,x+.03,0,1,-4.95,-4.89);box('rubber','#2c3133',118.3,118.45,.95,1.8,-5.35,-4.5,{bake:false});
 // fan housing, discharge, motor and guard
 cyl('paint','#5b7f80',119.05,1.32,-4.92,.72,.9,'x',{n:36,t:78});for(const x of[118.6,119.5])ring('paint','#476566',x,1.32,-4.92,.72,.018,'x',{n:36});box('paint','#5b7f80',118.6,119.5,1.32,2.2,-5.64,-5.0,{t:76});box('paint',D,118.65,119.45,2.2,H,-5.6,-5.04,{t:70});box('metal','#4c5254',118.45,120.8,.12,.3,-5.5,-4.35);tb('paint','#4a6768',118.8,.5,-4.92,.5,.5,1.0);
 cyl('paint','#3b6172',120.35,.62,-4.92,.21,.55,'x',{t:104});for(let i=0;i<9;i++)ring('paint','#3b6172',120.13+i*.055,.62,-4.92,.215,.008,'x',{t:104,n:22});box('paint','#c79a1c',119.6,119.8,.42,1.55,-5.2,-4.62,{r:.03});box('metal','#4c5254',120.1,120.6,.3,.42,-5.1,-4.74);
 // damper section on the side facing the tech: frame, shaft hub, end switch, actuator shelf
 box('paint','#a3abab',116.6,117.45,.98,1.77,-4.56,-4.5);box('metal','#5b6164',116.55,116.6,.95,1.8,-4.6,-4.47);box('metal','#5b6164',117.45,117.5,.95,1.8,-4.6,-4.47);cyl('metal','#c2c7c9',117.18,1.42,-4.46,.022,.12,'z');box('plain','#20262a',117.24,117.36,1.52,1.66,-4.5,-4.42,{r:.008});pipe('metal','#9ca2a4',.012,[[117.3,1.66,-4.46],[117.3,2.7,-4.46],[121.5,2.7,-4.46],[121.5,2.7,-3.5]]);
 box('metal','#777d7f',116.62,116.98,1.02,1.06,-4.5,-4.34,{bake:false});
 // east wall: conduit down to the drive and the disconnect
 pipe('metal','#9ca2a4',.018,[[121.52,2.7,-3.2],[121.52,1.95,-3.2]]);pipe('metal','#9ca2a4',.018,[[121.52,2.7,-2.45],[121.52,1.95,-2.45]]);pipe('metal','#9ca2a4',.018,[[121.52,2.75,-2.45],[121.52,2.75,-4.9]]);
 box('paint','#8d9596',121.42,121.6,1.35,1.92,-2.65,-2.25,{r:.012});box('plain','#c9a227',121.415,121.42,1.76,1.86,-2.6,-2.32);
 box('paint','#3b4144',121.36,121.6,1.12,1.95,-3.42,-2.98,{r:.012});box('plain','#d3d5d0',121.35,121.362,1.15,1.92,-3.4,-3.0,{r:.004});for(let i=0;i<6;i++)box('plain','#9b9e99',121.345,121.352,1.17+i*.022,1.178+i*.022,-3.36,-3.04);
 box('plain','#262b2d',121.56,121.6,1.45,1.71,-2.0,-1.68,{r:.008});
 // alcove light, hoses, junk
 box('plain','#c6c9c2',118,119.2,H-.06,H-.03,-3.4,-3.2,{bake:false});push('lamp_a',new T.BoxGeometry(1.1,.03,.14),'#ffe9c4',86,M4.makeTranslation(118.6,H-.075,-3.3).clone());
 for(let i=0;i<4;i++)ring('rubber','#22282a',116.0,.03+i*.022,-1.95,.2-i*.005,.012,'y',{n:28});ctn(120.7,121.35,0,.42,-1.95,-1.5);solid.push([120.65,121.4,-2,-1.45,0,.6]);cyl('metal','#3c4244',117.4,.004,-3.1,.12,.01);
 for(const[x,z]of[[118.15,-3.75],[118.3,-3.68],[118.42,-3.78],[118.6,-3.7]])cyl('plain','#4a0d0a',x,.004,z,.05,.003,'y',{bk:false,n:10});
 }NR=false;NB=false;
 /* ===== the lobby: where the survivors live. far east, lit in the shader, not baked. x 130 to 146, z -6 to 6 ===== */
 NB=true;NR=true;{const H=3.4,W=.15,TP='#b8ad97',LW='#6e6a5c',X0=130,X1=146,Z0=-6,Z1=6;
 box('floor','#8f8a7c',X0,X1,-.2,0,Z0,Z1,{});box('ceil','#5c5a54',X0,X1,H,H+.1,Z0,Z1,{uv:.6});
 wall(1,Z0,Z1,X0-W,W,H,[[2.4,3.6,2.2]],TP,LW);wall(1,Z0,Z1,X1,W,H,[[-3.6,-2.4,2.2]],TP,LW);
 wall(0,X0,X1,Z0-W,W,H,[[136.4,139.6,2.6]],TP,LW);wall(0,X0,X1,Z1,W,H,[],TP,LW);
 frame(1,2.38,3.62,X0-W,W,2.22);frame(1,-3.62,-2.38,X1,W,2.22);
 // west door, closed behind you. east door to the stairs, ajar
 box('wood','#7d6347',X0-.06,X0-.01,.01,2.18,2.42,3.58,{r:.01});box('metal','#9aa0a2',X0-.01,X0+.04,.95,1.05,3.3,3.42,{bake:false});
 tb('wood','#7d6347',X1-.5,1.095,-2.35,.05,2.17,1.15,-1.1,0,0,{r:.01});
 // front doors: glass, boarded over, then everything they could drag in front of them
 box('gloss','#0b1012',136.4,139.6,0,2.6,Z0-.1,Z0-.06);for(let i=0;i<5;i++)tb('wood',['#a98a62','#8e7250','#b39470'][i%3],138,.45+i*.48,Z0+.03,3.4,.3,.04,0,0,(i%2?.06:-.05));
 box('paint','#7c2420',135.2,136.1,0,1.85,-5.75,-5.05,{r:.02,s:1});box('gloss','#10171b',135.25,136.05,.55,1.7,-5.06,-5.02);
 tb('metal','#c4c9cb',137.6,.55,-5.4,1.95,.08,.7,.15,0,.9,{r:.02});tb('metal','#c4c9cb',139.5,.42,-5.35,1.95,.08,.7,-.1,0,-1.2,{r:.02});solid.push([136.6,140.6,-5.85,-4.95,0,1.2]);
 tb('paint','#6f7a7c',141.3,.6,-5.45,1.1,1.2,.6,.05,0,0,{r:.02,s:1});tb('wood','#8a6c4b',138.3,1.3,-5.25,1.2,.08,.9,.4,1.2,0,{r:.01});
 for(let i=0;i<6;i++)tb('plain',['#9c9384','#7f776a'][i%2],134.2+(i%3)*.5,.2+Math.floor(i/3)*.4,-5.6,.45,.38,.4,i*.4,0,0,{r:.02});
 // reception desk: Claire's radio
 box('wood','#5e4631',133,136.3,0,1.02,-2.55,-1.95,{s:1,r:.01});box('wood','#3f2f21',132.95,136.35,1.02,1.07,-2.6,-1.9,{r:.01});box('wood','#5e4631',133,133.6,0,1.02,-3.5,-2.55,{s:1});
 box('paint','#2f3430',134.1,134.6,1.07,1.29,-2.45,-2.15,{r:.015});box('plain','#8fd17a',134.15,134.33,1.18,1.24,-2.152,-2.148);cyl('metal','#6d7274',134.5,1.45,-2.35,.006,.36);
 cyl('metal','#3a3a38',135.4,1.12,-2.25,.07,.1);cyl('glow','#ffb45c',135.4,1.24,-2.25,.05,.15);cyl('metal','#3a3a38',135.4,1.33,-2.25,.07,.03);
 for(let i=0;i<5;i++)tb('plain','#e3dccb',133.4+i*.18,1.075,-2.2+(i%2)*.06,.21,.004,.29,i*.3);
 tb('plain','#4b4f52',134.9,.45,-3.05,.45,.05,.45,0,0,0,{r:.02});cyl('metal','#2b2e30',134.9,.22,-3.05,.03,.44);
 // the missing board on the west wall
 box('wood','#a0855f',X0,X0+.03,1.0,2.25,-4.2,-.6);
 // cots along the south wall, some with someone asleep under the blanket
 for(let i=0;i<6;i++){const x=134.6+i*1.25,z=4.95;box('metal','#6d7174',x-.37,x+.37,.36,.42,z-.95,z+.95,{s:1});for(const[u,v]of[[-.33,-.9],[.33,-.9],[-.33,.9],[.33,.9]])box('metal','#55595b',x+u-.02,x+u+.02,0,.38,z+v-.02,z+v+.02,{bake:false});
  box('plain',['#4a5a48','#6b5a48','#3e4b5c','#7a6a52'][i%4],x-.36,x+.36,.42,.48,z-.9,z+.9,{r:.03});box('plain','#d8d3c4',x-.26,x+.26,.48,.56,z-.88,z-.55,{r:.04});
  if(i%3!==1)ball('plain',['#4a5a48','#6b5a48','#3e4b5c','#7a6a52'][i%4],x,.52,z+.1,.3,{sy:.45})}
 // lantern on a crate by the cots
 box('wood','#7a5c3c',137.1,137.55,0,.45,3.55,3.95,{s:1});cyl('metal','#3a3a38',137.32,.5,3.75,.07,.08);cyl('glow','#ffb45c',137.32,.62,3.75,.05,.15);cyl('metal','#3a3a38',137.32,.71,3.75,.07,.03);
 box('plain','#c2b89a',136.6,137.0,.002,.004,3.1,3.45);box('plain','#e8e3d3',136.9,137.2,.002,.005,2.9,3.2);
 // med cart, nursery corner, the heater
 box('paint','#b9bdb9',142.0,142.7,0,.95,2.95,3.5,{r:.02,s:1});for(let i=0;i<4;i++)box('plain',['#d8d4c8','#c24a3c','#e9e3cf','#6f8fa6'][i],142.08+i*.15,142.2+i*.15,.95,1.05+(i%2)*.06,3.05,3.15);
 for(const x of[143.7,145.05]){box('metal','#c9ccc9',x-.45,x+.45,.55,.6,.1,.95,{s:1});box('gloss','#cfe0e6',x-.42,x+.42,.6,.95,.13,.92,{r:.04});box('metal','#9aa0a2',x-.4,x+.4,0,.55,.2,.85,{bake:false});box('plain','#e9e4d8',x-.25,x+.25,.6,.66,.3,.72,{r:.03})}
 box('paint','#3a3e40',143.95,144.45,0,.7,-.75,-.4,{r:.02,s:1});box('glow','#ff6a2a',144.0,144.4,.25,.55,-.405,-.39);
 // chairs
 for(const[x,z,r]of[[139.1,-1.6,.4],[140.2,-1.9,-.6],[132.4,1.2,1.4]]){tb('plain','#3f4a4d',x,.45,z,.46,.05,.44,r,0,0,{r:.02});tb('plain','#3f4a4d',x-Math.sin(r)*.21,.72,z-Math.cos(r)*.21,.46,.45,.04,r,0,0,{r:.02});solid.push([x-.25,x+.25,z-.25,z+.25,0,.8])}
 // ceiling lights: one dead, one barely
 for(const x of[134,138,142]){box('plain','#cfcfc6',x-.6,x+.6,H-.05,H-.01,-.25,.25,{bake:false})}
 }NR=false;NB=false;
 // emergency beacons
 for(const[x,y,z,dz]of[[8,2.5,.06,1],[16.3,2.5,.06,1],[21.8,2.6,3.36,1],[13.2,2.6,3.36,1]]){box('plain','#d8d5c8',x-.13,x+.13,y-.06,y+.06,z-.05,z+.03,{r:.01});lamp('c',x-.09,x+.09,y-.1,z-.02,z+.1,'#ff2a12',46)}
 lamp('c',3.9,4.1,2.6,3.42,3.6,'#ff2a12',40);box('plain','#d8d5c8',3.85,4.15,2.63,2.75,3.3,3.5,{r:.01});
 const make=fn=>{const keep={...parts},b=bake.length,q=solid.length;for(const k in parts)delete parts[k];fn();const o={};for(const k in parts)o[k]=merge(parts[k]);for(const k in parts)delete parts[k];Object.assign(parts,keep);bake.length=b;solid.length=q;return o};
 return{make,kit:{box,tb,cyl,ball,ring,pipe,push,gurney},parts,bake,nray,solid,lamps,merged:()=>{const o={};for(const k in parts)o[k]=merge(parts[k]);return o}}
}
