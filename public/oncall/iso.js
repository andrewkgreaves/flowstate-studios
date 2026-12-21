// Stop 5 close-up screens: the exhaust fan's drive, and the isolation damper. Nothing can grab Cal while one is open.
export function makeIso(api){
const{say,clunk,hiss,tone,G}=api,$=i=>document.getElementById(i),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const TL={drive:[['hand','Hands','<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-5 5h-2.5a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L8 15"/>'],['volts','Meter','<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M8.5 6h7v4h-7z"/><circle cx="12" cy="15" r="2.6"/><path d="M12 15l1.6-1.6"/>'],['jump','Jumper wire','<path d="M4 18c0-10 16-2 16-12"/><circle cx="4" cy="19" r="1.6"/><circle cx="20" cy="5" r="1.6"/>']],
 damper:[['hand','Hands','<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-5 5h-2.5a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L8 15"/>'],['bolt','New bolt','<path d="M4 8.5l3-3 4 0 0 6-4 0zM11 7h9v3h-9M14 7v3M17 7v3"/>'],['wrench','Wrench','<path d="M5 20.5l8.5-8.5"/><path d="M11.5 7.5l4-4 4.5 4.5-2 2-2.5-1-1.5 1.5z"/>']]};
const root=document.createElement('div');root.id='iso';root.hidden=true;
root.innerHTML=`<style>
#iso{position:fixed;inset:0;z-index:20;background:#0b0e0f;color:#ece7da;display:flex;flex-direction:column;font:500 16px/1.3 Barlow,sans-serif;touch-action:none}
#iso[hidden]{display:none}#iso .top{display:flex;align-items:center;gap:12px;padding:8px 14px;background:#121617}#iso .top b{font:700 20px Oswald,sans-serif}#iso .top span{flex:1;color:#c9c4b4;font-size:15px}
#iso button{min-height:44px}#iso .mid{flex:1;min-height:0;display:flex}#iso svg.big{flex:1;min-width:0;height:calc(100% - 58px);touch-action:none}
#iso .tray{width:112px;display:flex;flex-direction:column;gap:8px;padding:8px;background:#121617;justify-content:center}
#iso .tray button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font:600 13px Barlow,sans-serif;padding:6px 2px;border-radius:10px;background:#1c2122;border:2px solid transparent;min-height:66px}
#iso .tray button.on{border-color:#e0483a;background:rgba(224,72,58,.2)}#iso .tray svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
#iso text{font-family:Barlow,sans-serif;font-weight:600;pointer-events:none}#iso .hit{cursor:pointer}#iso .hit:active{opacity:.7}#iso .lcd text{font-family:"Courier New",monospace;font-weight:700}
#iso .ring{fill:none;stroke:#fff;stroke-width:2.5;pointer-events:none;animation:isor 1.5s infinite}@keyframes isor{0%,100%{opacity:.25}50%{opacity:.95}}
body.inpanel #fsTab,body.working #fsTab{display:none!important}body.inpanel #touch,body.inpanel #hud{visibility:hidden}body.inpanel #sub{z-index:25}
body.inpanel.touch #sub{left:10px!important;right:130px!important}
@media(max-height:480px){#iso .top{padding:4px 10px}#iso .top b{font-size:16px}#iso .top span{font-size:13px}#iso .top button{min-height:36px;padding:4px 14px}#iso .tray{width:92px;gap:5px;padding:5px}#iso .tray button{min-height:58px;font-size:12px}}
</style><div class="top"><b></b><span></span><button id="isoX">Step back</button></div><div class="mid"><svg class="big" viewBox="0 0 760 400" preserveAspectRatio="xMidYMid meet"></svg><div class="tray"></div></div>`;
document.body.append(root);
const sv=root.querySelector('svg.big'),tray=root.querySelector('.tray'),ttl=root.querySelector('.top b'),hintEl=root.querySelector('.top span');
let U,kind='',tool='hand',drag=0;
const fresh=()=>({resets:0,latched:1,clr:0,page:0,sawIn:0,met:{},probe:'',jumped:0,locked:0,b:.15,a:1,rod:0,bolt:0,turns:0,tight:0,cyc:0,seen:{},run:0,hz:0,ranT:0,t:0});U=fresh();
const proof=()=>U.b>.95;
const once=(k,f)=>{if(!U.seen[k]){U.seen[k]=1;f();return true}};
const hint=t=>{if(hintEl.textContent!==t)hintEl.textContent=t};
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.z||14}" fill="${o.c||'#c9c4b4'}" text-anchor="${o.a||'middle'}">${s}</text>`;
const PAIR=[['run','RUN COMMAND',118],['damp','DAMPER PROOF',208],['smoke','SMOKE OK',298]];
function lcd(){if(U.locked)return['','','',''];if(U.clr>0)return['EF-3','FAULT CLEARED','','READY'];if(U.latched)return U.page?['INPUTS','RUN CMD      ON','DAMPER PROOF '+(proof()?'ON':'OFF'),'SMOKE OK     ON']:['EF-3','** FAULT **','EXTERNAL','INTERLOCK'];return U.page?['INPUTS','RUN CMD      ON','DAMPER PROOF ON','SMOKE OK     ON']:['EF-3  RUN',U.hz.toFixed(1)+' Hz','',U.hz>51.5?'AT SPEED':'RAMPING UP']}
function drawDrive(){const L=lcd(),bad=U.latched&&!U.clr,dark=U.locked;
 const term=PAIR.map(([k,n,y])=>{const open=k==='damp'&&!proof(),v=dark?'0.0':open?'24.1':'0.0',on=U.probe===k;
  return`<g class="hit" data-t="t_${k}"><rect x="438" y="${y-36}" width="290" height="74" rx="8" fill="#1b2122" stroke="#3a4344"/><path d="M700 ${y-14}H640M700 ${y+14}H640" stroke="${{run:'#3f86c4',damp:'#d9a21b',smoke:'#b8b8b0'}[k]}" stroke-width="5" fill="none"/>${[-14,14].map(d=>`<rect x="606" y="${y+d-11}" width="36" height="22" rx="3" fill="#4d8a5c"/><circle cx="624" cy="${y+d}" r="7.5" fill="#c9cdcf"/><path d="M619 ${y+d}h10" stroke="#555" stroke-width="2.4"/>`).join('')}${T(452,y+5,n,{a:'start',z:15,c:'#ece7da'})}
</g>`}).join('');
 sv.innerHTML=`<rect x="30" y="14" width="380" height="374" rx="16" fill="#cfd2cc"/><rect x="30" y="14" width="380" height="374" rx="16" fill="none" stroke="#7d827d" stroke-width="3"/>${T(66,44,'EF-3  ISOLATION WING EXHAUST',{c:'#2a2e2c',z:16,a:'start'})}
 <g class="lcd"><rect x="66" y="58" width="308" height="162" rx="8" fill="${dark?'#141a16':bad?'#3a1512':'#16301f'}" stroke="#222" stroke-width="5"/>${L.map((s,i)=>T(86,94+i*34,s,{a:'start',z:i===1&&!U.page?28:22,c:bad?'#ff8a78':'#9df0b5'})).join('')}</g>
 <circle cx="364" cy="39" r="7" fill="${dark?'#444':bad?'#ff3b2a':'#48d06a'}"/>
 <g class="hit" data-t="status"><rect x="66" y="242" width="146" height="62" rx="10" fill="#39444a"/>${T(139,280,'STATUS',{c:'#fff',z:20})}</g><g class="hit" data-t="reset"><rect x="228" y="242" width="146" height="62" rx="10" fill="#8e2a20"/>${T(301,280,'RESET',{c:'#fff',z:20})}</g>
 ${T(220,340,dark?'No power. Locked out at the disconnect.':'Power on. Speed set by the building controls.',{c:'#3a3f3c',z:14})}
 ${T(583,60,'',{})}${T(583,72,'CONTROL TERMINALS, 24 VOLT DC',{z:14})}${term}
 ${U.probe?(y=>`<path d="M624 ${y-14}C575 ${y-10} 566 ${y+30} 566 344" stroke="#d8362a" stroke-width="5" fill="none"/><path d="M624 ${y+14}C600 ${y+16} 586 ${y+40} 586 344" stroke="#050505" stroke-width="5" fill="none"/>`)(PAIR.find(q=>q[0]===U.probe)[2]):''}${tool==='volts'||U.probe?`<rect x="438" y="342" width="290" height="50" rx="8" fill="#e0b020"/><rect x="566" y="348" width="150" height="38" rx="4" fill="#c3cfb4"/>${T(500,373,'VOLTS DC',{c:'#222',z:15})}${T(706,376,U.probe?(dark?'0.0':U.probe==='damp'&&!proof()?'24.1':'0.0'):'---',{a:'end',c:'#111',z:28})}`:''}`;
 hint(U.locked?'It’s locked out. Nothing to read.':U.run?'Running.':U.latched&&proof()&&U.tight?'The damper is proven open. Reset the drive.':!U.resets?'It’s showing a fault. Reset it, or look at its inputs.':!U.sawIn&&!U.met.damp?'It came right back. Press Status, or put the meter on the terminals.':'The drive wants proof the damper is open. Step back and find the damper.')}
const C=[520,118],A=[640,286],R0=62,ph=b=>(20+80*b)*Math.PI/180,tip=(o,b)=>[o[0]+R0*Math.cos(ph(b)),o[1]+R0*Math.sin(ph(b))];
function drawDamper(){const ct=tip(C,U.b),at=tip(A,U.a),k=U.rod,full=[at[0]-120,at[1]-168],down=[at[0]-203,at[1]+4],ang0=Math.atan2(full[1]-at[1],full[0]-at[0]),ang1=Math.atan2(down[1]-at[1],down[0]-at[0]),an=lerp(ang1<0?ang1+6.283:ang1,ang0<0?ang0+6.283:ang0,k),rl=206.5,re=[at[0]+rl*Math.cos(an),at[1]+rl*Math.sin(an)],mk=proof();
 const bl=[92,156,220,284].map(y=>{const g=(90-86*U.b)*Math.PI/180,c=Math.cos(g)*31,s=Math.sin(g)*31;return`<path d="M${200-c} ${y-s}L${200+c} ${y+s}" stroke="#aab2b4" stroke-width="9" stroke-linecap="round"/><circle cx="200" cy="${y}" r="6" fill="#3c4345"/>`}).join('');
 const next=!U.seen.rod?null:U.locked&&!U.tight?(U.b<.95&&!U.bolt?ct:[ct[0],ct[1]]):null;
 sv.innerHTML=`<defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9799"/><stop offset="1" stop-color="#6d7577"/></linearGradient></defs>
 <rect x="0" y="34" width="760" height="312" fill="url(#gd)"/><path d="M0 34H760M0 346H760" stroke="#4b5355" stroke-width="6"/><path d="M392 34V346M20 34V346" stroke="#565f61" stroke-width="10"/>
 <g class="hit" data-t="blades"><rect x="56" y="54" width="290" height="272" rx="6" fill="#0c1112" stroke="#3a4244" stroke-width="6"/>${bl}<g opacity="${.25+.6*U.b}">${[124,188,252].map(y=>`<path d="M78 ${y}h54m-10-7l10 7-10 7" stroke="#7fb4d8" stroke-width="3" fill="none"/>`).join('')}</g>${T(201,341,'DAMPER BLADES',{c:'#111',z:13})}</g>${T(110,26,'FROM THE WING \u2192')}${T(668,26,'TO THE FAN \u2192')}
 <g class="hit" data-t="switch"><rect x="414" y="50" width="62" height="52" rx="5" fill="#23292b" stroke="#111" stroke-width="2"/><path d="M476 ${mk?78:92}L${C[0]-14} ${C[1]-8}" stroke="#d9dcdc" stroke-width="5" stroke-linecap="round"/><circle cx="431" cy="66" r="7" fill="${mk?'#48d06a':'#5a1a14'}"/>${T(445,94,mk?'MADE':'NOT MADE',{c:mk?'#9df0b5':'#ff9a8a',z:10})}${T(445,122,'END SWITCH',{c:'#111',z:13})}</g>
 <g class="hit" data-t="act"><rect x="572" y="248" width="150" height="84" rx="8" fill="#b9543a" stroke="#6b2b1c" stroke-width="3"/>${T(672,240,'ACTUATOR',{c:'#111',z:13})}<path d="M${A[0]+30} ${A[1]+30}a42 42 0 0 1 -72 -8" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>${T(690,270,U.a>.95?'OPEN':U.a<.05?'SHUT':'MOVING',{c:'#ffe2b0',z:14})}</g>
 <path d="M${A}L${at}" stroke="#d6dadb" stroke-width="15" stroke-linecap="round"/><circle cx="${A[0]}" cy="${A[1]}" r="13" fill="#4b5355"/>
 <g class="hit" data-t="rod"><path d="M${at}L${re}" stroke="transparent" stroke-width="34"/><path d="M${at}L${re}" stroke="#2f3638" stroke-width="11" stroke-linecap="round"/><path d="M${at}L${re}" stroke="#c4c9ca" stroke-width="6" stroke-linecap="round"/><circle cx="${at[0]}" cy="${at[1]}" r="8" fill="#c9a646"/><circle cx="${re[0]}" cy="${re[1]}" r="10" fill="none" stroke="#c4c9ca" stroke-width="5"/>${k<.1?`<path d="M${re[0]-5} ${re[1]-3}l9 5" stroke="#8a3a22" stroke-width="5"/>`:''}</g>
 <g class="hit" data-t="crank"><circle cx="${ct[0]}" cy="${ct[1]}" r="30" fill="transparent"/><path d="M${C}L${ct}" stroke="transparent" stroke-width="40"/><path d="M${C}L${ct}" stroke="#e4e7e7" stroke-width="16" stroke-linecap="round"/><circle cx="${C[0]}" cy="${C[1]}" r="15" fill="#4b5355"/><circle cx="${ct[0]}" cy="${ct[1]}" r="6" fill="${U.bolt?'none':'#111'}"/>${U.bolt?`<g transform="translate(${ct}) rotate(${U.turns*50})"><path d="M-11 0L-5.5 -9.5H5.5L11 0L5.5 9.5H-5.5Z" fill="#d9b24a" stroke="#6d5518" stroke-width="2"/></g>`:''}</g>
 ${T(572,72,'BLADE SHAFT',{c:'#111',z:13})}${next?`<circle class="ring" cx="${next[0]}" cy="${next[1]}" r="24"/>`:''}`;
 hint(U.tight?'Fixed. Step back and pull your lock.':!U.seen.rod?'Tap each part. Which one isn’t doing its job?':!U.locked?'Step back. Lock out the fan’s disconnect before your hands go in there.':U.b<.95?'Hands: drag the shaft arm down until the blades are open.':!U.bolt?'New bolt: put it in the joint.':'Wrench: tighten it. '+U.turns+' of 4')}
const draw=()=>{if(kind==='drive')drawDrive();else drawDamper()};
function setTool(t){tool=t;for(const b of tray.children)b.classList.toggle('on',b.dataset.k===t);if(t!=='volts')U.probe='';draw()}
const need=()=>{if(!U.locked){say('Cal','If I swing these open, that switch makes and the fan starts. Lock it out first.');clunk(.2);if(U.seen.rod)api.step('ilock');return true}return false};
function tap(t){U.idle=0;
 if(kind==='drive'){
  if(t==='status'&&!U.locked){tone(1500,1500,.04,.08,'square');U.page^=1;if(U.page&&U.latched&&!proof()){U.sawIn=1;once('in',()=>say('Cal','Run command\u2019s on. Damper proof is off. The drive\u2019s fine. It\u2019s waiting on the damper.'))}found()}
  else if(t==='reset'&&!U.locked){tone(1200,1200,.05,.1,'square');if(!U.latched||U.clr)return;U.resets++;U.page=0;if(proof()&&U.tight){U.latched=0;U.run=1;clunk(.8);say('Cal','Come on. There you go.');api.started()}else{U.clr=1.6;U.bounce=1}}
  else if(t.startsWith('t_')){const k=t.slice(2);if(tool==='volts'){U.probe=k;hiss(3000,5,.04,.2);if(!U.locked&&k==='damp'&&!proof()){U.met.damp=1;once('v24',()=>say('Cal','Twenty-four volts across the switch. That means it\u2019s open.'))}found()}else if(tool==='jump'){if(k==='damp'){clunk(.2);say('Cal','I\u2019m not jumping out a safety. Fan starts on a shut damper, it\u2019ll suck that duct flat.')}else hint('That one’s already closed. Nothing to jump.')}else hint('Pick the meter to read across a pair of terminals.')}
 }else{
  if(tool==='hand'){
   if(t==='act')once('act',()=>say('Cal','Actuator\u2019s wide open. It did its job.'));
   else if(t==='blades'&&U.b<.5)once('bl',()=>say('Cal','Blades are barely cracked.'));
   else if(t==='switch')once('sw',()=>say('Cal','The switch rides on the blade shaft. It proves the blades, not the actuator.'));
   else if((t==='rod'||t==='crank')&&!U.tight){if(once('rod',()=>{clunk(.4);say('Cal','There it is. Bolt sheared off. The actuator turns, and the blades just sit there.');api.step(U.locked?'ifix':'ilock')})){if(!U.locked)say('Cal','If I swing these open, that switch makes and the fan starts. Lock it out first.')}else if(t==='crank'&&!U.locked)need()}}
  else if(tool==='bolt'&&(t==='crank'||t==='rod')&&!U.bolt){if(!U.seen.rod){hint('Look it over first.');return}if(need())return;if(U.b<.95){hint('The holes don’t line up yet. Swing the blades open first.');clunk(.2);return}U.bolt=1;clunk(.4);say('Cal','New bolt, new lock nut.')}
  else if(tool==='wrench'&&(t==='crank'||t==='rod')&&!U.tight){if(!U.bolt){hint('Nothing to tighten yet.');return}U.turns++;for(let i=0;i<4;i++)hiss(2400,5,.03,.25,0,.1,'bandpass',i*.05);if(U.turns>=4){U.tight=1;U.cyc=.001;api.quiet();say('Cal','That\u2019s tight. Blades move with the actuator now.');api.step('iunl')}}}
 draw()}
function found(){if((U.sawIn||U.met.damp)&&!U.seen.rod)api.step('idmp')}
const pt=e=>{const m=sv.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[p.x,p.y]};
sv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const t=e.target.closest('[data-t]')?.dataset.t;if(!t)return;if(kind==='damper'&&t==='crank'&&tool==='hand'&&U.seen.rod&&U.locked&&!U.bolt){drag=1;try{sv.setPointerCapture(e.pointerId)}catch(_){}return}tap(t)});
sv.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=pt(e);let a=Math.atan2(y-C[1],x-C[0])*180/Math.PI;if(a<-90)a+=360;swing((a-20)/80)});
const swing=v=>{const o=U.b,n=cl(v,.05,1);U.b=n>.95?1:n;if(Math.abs(U.b-o)>.03)hiss(420,4,.09,.16);if(U.b===1&&o<1){tone(2100,1700,.03,.3,'square');clunk(.35);drag=0;once('mk',()=>say('Cal','Blades are open. Switch just clicked.'))}draw()};
const up=()=>{drag=0};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
tray.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const b=e.target.closest('button');if(b){hiss(900,2,.06,.15);setTool(b.dataset.k)}});
const close=()=>{if(root.hidden)return;root.hidden=true;drag=0;U.probe='';document.body.classList.remove('inpanel');api.onClose()};
$('isoX').onclick=e=>{e.stopPropagation();close()};
function open(k){kind=k;root.hidden=false;document.body.classList.add('inpanel');ttl.textContent=k==='drive'?'Fan drive':'Isolation damper';tray.innerHTML=TL[k].map(([i,n,s])=>`<button data-k="${i}"><svg viewBox="0 0 24 24">${s}</svg>${n}</button>`).join('');setTool('hand');
 if(k==='drive'&&U.latched&&!U.locked&&!U.tight)once('d0',()=>say('Cal','Drive\u2019s got power. It\u2019s showing a fault. External interlock.'));if(k==='damper'&&!U.tight)once('p0',()=>say('Cal','Okay. Actuator, linkage, blades, end switch. One of you is lying.'))}
function tick(dt){U.t+=dt;let d=0;
 if(U.clr>0){U.clr-=dt;d=1;if(U.clr<=0){U.clr=0;tone(700,500,.12,.12,'square');if(U.resets===1)say('Cal','Cleared. And it\u2019s right back.');else if(U.resets>1)once('r2',()=>say('Cal','Resetting it won\u2019t fix it. Something\u2019s telling it not to run.'))}}
 if(U.run&&U.hz<52){U.hz=Math.min(52,U.hz+dt*9);d=1}if(U.run){U.ranT+=dt;if(U.ranT>3.2&&!U.seen.shut){U.seen.shut=1;close()}}
 const rt=U.bolt?1:0;if(U.rod!==rt){U.rod=Math.min(1,U.rod+dt*3);d=1}
 if(U.cyc>0){U.cyc+=dt;const c=U.cyc,q=c<1.6?1-c/1.6:c<2.1?0:Math.min(1,(c-2.1)/1.6);U.a=U.b=q;if(Math.random()<dt*14)hiss(260,3,.1,.1);if(c>3.7){U.cyc=0;U.a=U.b=1;tone(2100,1700,.03,.3,'square')}d=1}
 if(d&&!root.hidden)draw()}
return{open,close,tick,reset(){U=fresh();root.hidden=true;document.body.classList.remove('inpanel')},tap,setTool,swing,proof,lcd,get U(){return U},get isOpen(){return!root.hidden}}}
