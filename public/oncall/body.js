// Human bodies: a rigged model posed by motion capture, plus helpers to bend it by hand.
export async function bodies(T,GLTFLoader,SkelU,patch){
 const tl=new T.TextureLoader(),tex=n=>tl.loadAsync(n).then(t=>{t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t});
 const[MO,raw,top,shoes]=await Promise.all([fetch('motion.json').then(r=>r.json()),fetch('man.json').then(r=>r.json()),tex('man-top.webp'),tex('man-shoes.webp')]);
 // the model is a glTF description plus geometry as text; pack them into one binary and parse it
 const s=atob(raw.bin),pad=(4-s.length%4)%4,te=new TextEncoder().encode(JSON.stringify(raw.gltf)),tp=(4-te.length%4)%4,len=28+te.length+tp+s.length+pad,u=new Uint8Array(len),dv=new DataView(u.buffer);[0x46546C67,2,len,te.length+tp,0x4E4F534A].forEach((v,i)=>dv.setUint32(i*4,v,true));u.fill(32,20,20+te.length+tp);u.set(te,20);let o=20+te.length+tp;dv.setUint32(o,s.length+pad,true);dv.setUint32(o+4,0x004E4942,true);o+=8;for(let i=0;i<s.length;i++)u[o+i]=s.charCodeAt(i);
 const src=await new GLTFLoader().parseAsync(u.buffer,'');
 const J=MO.joints,JI=Object.fromEntries(J.map((n,i)=>[n,i])),Q=()=>new T.Quaternion(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),q1=Q(),q2=Q(),v=V(),E=new T.Euler(),lerp=(a,b,t)=>a+(b-a)*t;
 const TOP=['spine_01','spine_02','spine_03','neck_01','Head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r'];
 const make=opt=>{const inner=SkelU.clone(src.scene),g=new T.Group();g.add(inner);inner.scale.setScalar(opt.scale||1);g.updateMatrixWorld(true);const meshes=[];
  inner.traverse(m=>{if(!m.isMesh)return;const n=m.name+m.parent.name+m.material.name,k=/hair|brows/.test(n)?'hair':/shoes/.test(n)?'shoes':/garment/.test(n)?'cloth':/eyes/.test(n)?'eyes':'skin';m.material=opt.mat(k,{top,shoes});m.userData.kind=k;m.frustumCulled=false;m.castShadow=opt.shadow!==false;m.receiveShadow=true;if(opt.keep||opt.dye)m.geometry=shape(m,k,opt);meshes.push(m)});
  const bones=J.map(n=>inner.getObjectByName(n)),rest=bones.map(b=>b.getWorldQuaternion(Q())),par=bones.map(b=>{let p=b.parent;while(p&&J.indexOf(p.name)<0&&p!==g)p=p.parent;return p===g?-1:J.indexOf(p.name)}),rootQ=bones[0].parent.getWorldQuaternion(Q());
  for(const sd of['l','r'])for(const f of['index','middle','ring','pinky'])for(const kk of['01','02','03']){const b=inner.getObjectByName(`${f}_${kk}_${sd}`);if(b){const w=b.getWorldQuaternion(Q()),pw=b.parent.getWorldQuaternion(Q()),c=(opt.curl??.4)*(f==='index'&&opt.point?.35:1);b.quaternion.copy(pw.invert().multiply(Q().setFromAxisAngle(V(0,0,1),(sd==='l'?-1:1)*c).multiply(w)))}}
  const P={g,inner,meshes,bones,D:J.map(()=>Q()),W:J.map(()=>Q()),off:V(),t:0,mix:{idle:1,walk:0,jog:0,crouch:0}};
  const hip=bones[0].position.clone(),hipW=bones[0].getWorldPosition(V()).y;
  P.clips=(dt,want,rate)=>{let sum=0;for(const k in P.mix){P.mix[k]+=((want[k]||0)-P.mix[k])*Math.min(1,dt*6);sum+=P.mix[k]}P.t+=dt*rate;let acc=0;P.off.set(0,0,0);for(const k in P.mix){const w=P.mix[k]/sum;if(w<.01)continue;const c=MO.clips[k],ph=(k==='idle'?P.t/2.5:P.t)%1*c.n,f=Math.floor(ph),a=ph-f,n=(f+1)%c.n,first=acc===0;acc+=w;for(let i=0;i<J.length;i++){const a0=(f*J.length+i)*4,b0=(n*J.length+i)*4,q=c.q;q1.set(q[a0],q[a0+1],q[a0+2],q[a0+3]).normalize();q2.set(q[b0],q[b0+1],q[b0+2],q[b0+3]).normalize();q1.slerp(q2,a);if(first)P.D[i].copy(q1);else P.D[i].slerp(q1,w/acc)}v.set(lerp(c.p[f*3],c.p[n*3],a),lerp(c.p[f*3+1],c.p[n*3+1],a),lerp(c.p[f*3+2],c.p[n*3+2],a)).divideScalar(10000);P.off.addScaledVector(v,w)}};
  P.lean=(from,x,y,z)=>{q1.setFromEuler(E.set(x,y,z));for(const n of TOP.slice(TOP.indexOf(from)))P.D[JI[n]].premultiply(q1)};
  P.bend=(n,x,y,z)=>P.D[JI[n]].premultiply(q1.setFromEuler(E.set(x,y,z)));
  P.dir=(n,x,y,z,w=1,roll=0)=>{const sd=n.endsWith('_l')?1:-1,leg=/thigh|calf/.test(n),base=leg?V(0,-1,0):V(sd,0,0);v.set(x,y,z).normalize();q2.setFromUnitVectors(base,v);if(roll)q2.premultiply(q1.setFromAxisAngle(v,roll));P.D[JI[n]].slerp(q2,w)};
  P.apply=()=>{for(let i=0;i<J.length;i++){P.W[i].copy(P.D[i]).multiply(rest[i]);const pa=par[i]<0?rootQ:P.W[par[i]];bones[i].quaternion.copy(q1.copy(pa).invert().multiply(P.W[i]))}v.copy(P.off).multiplyScalar(hipW).applyQuaternion(q1.copy(rootQ).invert());bones[0].position.copy(hip).add(v)};
  P.bone=n=>bones[JI[n]];P.JI=JI;
  P.put=(n,o,x,y,z)=>{for(let i=0;i<J.length;i++)P.D[i].identity();P.off.set(0,0,0);P.apply();g.updateMatrixWorld(true);const b=inner.getObjectByName(n),h=new T.Group();h.quaternion.copy(b.getWorldQuaternion(Q()).invert());h.scale.setScalar(1/(opt.scale||1));b.add(h);o.position.set(x,y,z);h.add(o);return o};
  return P};
 // trims a body to chosen bones, and tints cloth by body part
 function shape(m,k,opt){const g=m.geometry.clone(),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,nm=m.skeleton.bones.map(b=>b.name),n=g.attributes.position.count;
  if(opt.keep){const ok=new Uint8Array(n);for(let i=0;i<n;i++){let b=0,w=-1;for(let q=0;q<4;q++)if(sw.getComponent(i,q)>w){w=sw.getComponent(i,q);b=si.getComponent(i,q)}ok[i]=opt.keep.test(nm[b])?1:0}const I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(ok[I[i]]&&ok[I[i+1]]&&ok[I[i+2]])o.push(I[i],I[i+1],I[i+2]);g.setIndex(o)}
  if(opt.dye){const rp=new Float32Array(n*3),c=new Float32Array(n*3),a=new T.Color(),p=V();m.skeleton.bones[0].updateWorldMatrix(true,true);for(let i=0;i<n;i++){let l=0;for(let q=0;q<4;q++)if(/thigh|calf|foot|ball/.test(nm[si.getComponent(i,q)]))l+=sw.getComponent(i,q);p.fromBufferAttribute(g.attributes.position,i);m.localToWorld(m.applyBoneTransform(i,p));opt.dye(a.set('#fff'),k,p,l);a.toArray(c,i*3);rp[i*3]=p.x;rp[i*3+1]=p.y;rp[i*3+2]=p.z}g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('rp',new T.BufferAttribute(rp,3))}
  return g}
 return{make,JI}}
