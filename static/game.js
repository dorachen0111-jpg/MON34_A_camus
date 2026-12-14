const LAND='土地',S=1.6,CX=2.5,CY=1.5,$=i=>document.getElementById(i);
const BC={紅樓:0xc0392b,誠正大樓:0xe67e22,中山館:0x8e5bd0,文薈樓:0xf1d9a0,麗文書局:0x39a7d9};
const PC=[0x2f7bff,0xffd21f],PH=['#2f7bff','#e6b800'],PN=['玩家① 藍','玩家② 黃'];
const wp=(x,y)=>new THREE.Vector3((x-CX)*S,0,(y-CY)*S);
const fmt=c=>c===LAND?'土地':c.split('_')[0]+'(切口'+(c.endsWith('1')?'A':'B')+')';
const rotE=(e,n)=>{for(let i=0;i<n;i++)e={top:e.left,right:e.top,bottom:e.right,left:e.bottom};return e};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
// ---------- 基本場景 ----------
const R=new THREE.WebGLRenderer({antialias:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;document.body.appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xbfe6ff);scene.fog=new THREE.Fog(0xcdeeff,28,60);
const cam=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,120);cam.position.set(0,15,6.5);
const ctl=new THREE.OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=1.3;ctl.minDistance=5;ctl.maxDistance=26;
const home=new THREE.Vector3(0,0,0),want=home.clone();let wantT=0;
const sun=new THREE.DirectionalLight(0xffe2b0,1.15);sun.position.set(-8,16,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:1,far:50});scene.add(sun,new THREE.HemisphereLight(0xcfe9ff,0xb8e08a,.75),new THREE.AmbientLight(0xfff3e0,.25));
const clay=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.45,clearcoat:.6,clearcoatRoughness:.3});
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const swayers=[],anims=[];
function tween(d,f){return new Promise(r=>anims.push({t:0,d,f,r}))}
function tree(x,z,s=1){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.1*s,.14*s,.7*s,8),clay(0x8a5a2b),0,.35*s,0));
 [[0,1,0,.5],[0,1.4,0,.38]].forEach(a=>g.add(mesh(new THREE.SphereGeometry(a[3]*s*1.4,12,10),clay(0x4fb858),0,a[1]*s,0)));g.position.set(x,0,z);scene.add(g);swayers.push({o:g,ph:x+z,amp:.03});return g}
(function env(){
 const gr=mesh(new THREE.CircleGeometry(60,48),clay(0x8fd47a));gr.rotation.x=-Math.PI/2;gr.position.y=-.05;scene.add(gr);
 const pz=mesh(new THREE.BoxGeometry(6*S+1.4,.1,4*S+1.4),clay(0xe9dcc0),0,-.02,0);scene.add(pz);
 [[0,-9.5],[0,9.5]].forEach(p=>{const w=mesh(new THREE.BoxGeometry(2.2,.1,22),clay(0xf0e4c8),p[0]+(p[1]<0?-10.5:10.5),-.01,0);});
 for(let i=-10;i<=10;i++){[-7.2,7.2].forEach(z=>scene.add(mesh(new THREE.BoxGeometry(.12,.7,.12),clay(0xffffff),i*1.1,.35,z)));}
 for(let i=-10;i<=10;i++)scene.add(mesh(new THREE.BoxGeometry(.12,.7,.12),clay(0xffffff),i%2?-11.5:11.5,.35,i*.65));
 [[-7.2,-5.5],[7.4,-5.8],[-8,5.8],[7.8,5.6],[-10,0],[10,1],[-4,-8.5],[4.5,-9],[0,8.6],[-6,8.8],[6.5,9]].forEach((p,i)=>tree(p[0],p[1],1+(i%3)*.25));
 const cols=[0xc0392b,0xe67e22,0xf1d9a0,0xb59be0,0x7fcbe8];
 for(let i=0;i<9;i++){const h=2+(i%3);scene.add(mesh(new THREE.BoxGeometry(3.2,h,2.2),clay(cols[i%5]),-15+i*3.8,h/2,-16));
  for(let k=0;k<3;k++)scene.add(mesh(new THREE.BoxGeometry(.5,.45,.05),clay(0x7ec8ff),-16+i*3.8+k*1,h*.55,-14.85));}
 for(let i=0;i<6;i++){const c=mesh(new THREE.SphereGeometry(1.4+i%3*.4,12,10),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}),-18+i*7,14+i%2*2,-22);c.scale.set(2,.7,1);scene.add(c)}
 const b=mesh(new THREE.BoxGeometry(6*S+.5,.12,4*S+.5),clay(0xffc98a),0,-.08,0);scene.add(b);
})();
// ---------- 材質 / 板塊 ----------
function tileTex(t){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#a8dc7a';g.fillRect(0,0,128,128);g.fillStyle='#8fcb5e';for(let i=0;i<14;i++)g.fillRect((i*37+t.id*11)%120,(i*53+t.id*7)%120,3,8);
 g.textAlign='center';
 if(t.type==='building'){const e=t.edges;g.fillStyle='#'+BC[t.name].toString(16).padStart(6,'0');g.fillRect(34,34,60,60);
  [['top',34,0,60,40,64,20],['bottom',34,88,60,40,64,118],['left',0,34,40,60,18,68],['right',88,34,40,60,110,68]].forEach(a=>{if(e[a[0]]!==LAND){g.fillStyle='#'+BC[t.name].toString(16).padStart(6,'0');g.fillRect(a[1],a[2],a[3],a[4]);
   g.fillStyle='#fff';g.font='bold 18px sans-serif';g.fillText(e[a[0]].endsWith('1')?'A':'B',a[5],a[6]+6)}});
  g.fillStyle='#fff';g.font='bold 19px sans-serif';g.fillText(t.name.slice(0,2),64,62);g.fillText('#'+t.number,64,86)}
 else{g.font='54px sans-serif';g.fillText(['🌳','🦉','🍄','🦋','🐿️','🌴','🌿','🌼','🌳'][t.number-1],64,82)}
 g.strokeStyle='#ffffffaa';g.lineWidth=4;g.strokeRect(2,2,124,124);
 const x=new THREE.CanvasTexture(c);x.encoding=THREE.sRGBEncoding;return x}
function buildingMesh(t){const g=new THREE.Group(),col=BC[t.name],h=.7;
 const add=(w,d,x,z)=>g.add(mesh(new THREE.BoxGeometry(w,h,d),clay(col),x,.18+h/2,z));add(S*.38,S*.38,0,0);
 const a=S*.3,o=S*.3;if(t.edges.top!==LAND)add(S*.26,a,0,-o);if(t.edges.bottom!==LAND)add(S*.26,a,0,o);
 if(t.edges.left!==LAND)add(a,S*.26,-o,0);if(t.edges.right!==LAND)add(a,S*.26,o,0);
 if(t.name==='中山館')g.add(mesh(new THREE.SphereGeometry(S*.2,16,10,0,6.3,0,1.6),clay(0xd8c3ff),0,.18+h,0));
 else g.add(mesh(new THREE.BoxGeometry(S*.42,.08,S*.42),clay(t.name==='紅樓'?0x555a63:0xffffff),0,.18+h+.04,0));
 if(t.name==='紅樓')for(let i=-1;i<=1;i++)g.add(mesh(new THREE.BoxGeometry(.06,h*.8,.06),clay(0xffffff),i*.15,.18+h*.45,S*.2));
 return g}
function landDeco(t){const g=new THREE.Group(),n=t.number;
 if(n%2){const k=tree(0,0,.7);scene.remove(k);k.position.set(.25,.18,.2);g.add(k);const i=swayers.pop();swayers.push({o:k,ph:n,amp:.05,tuft:true})}
 for(let i=0;i<5;i++){const c=mesh(new THREE.ConeGeometry(.07,.3,5),clay(0x5cc15a),(i-2)*.28,.33,-.45+(i%2)*.2);g.add(c);swayers.push({o:c,ph:i+n,amp:.12})}
 return g}
function tileMesh(t){const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(S*.97,.18,S*.97),clay(0xf5ecd0),0,.09,0));
 const top=new THREE.Mesh(new THREE.PlaneGeometry(S*.93,S*.93),new THREE.MeshStandardMaterial({map:tileTex(t),roughness:.5}));top.rotation.x=-Math.PI/2;top.position.y=.186;top.receiveShadow=true;g.add(top);
 g.add(t.type==='building'?buildingMesh(t):landDeco(t));return g}
function meepleMesh(p){const g=new THREE.Group(),m=clay(PC[p]);const b=mesh(new THREE.SphereGeometry(.2,20,16),m,0,.26,0);b.scale.set(1,1.25,.9);
 g.add(b,mesh(new THREE.SphereGeometry(.14,20,16),m,0,.62,0));
 [-1,1].forEach(s=>{const a=mesh(new THREE.SphereGeometry(.07,10,8),m,s*.22,.3,0);a.scale.set(.8,1.7,.8);g.add(a);g.add(mesh(new THREE.SphereGeometry(.02,6,6),clay(0x222222),s*.05,.65,.125))});
 g.scale.setScalar(.85);return g}
function flagMesh(p){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.03,.03,.9,8),clay(0xdddddd),0,.45,0));
 const f=new THREE.Mesh(new THREE.PlaneGeometry(.5,.32),new THREE.MeshStandardMaterial({color:PC[p],side:THREE.DoubleSide}));f.position.set(.26,.75,0);f.castShadow=true;g.add(f);swayers.push({o:f,ph:p,amp:.25,flag:true});return g}
// ---------- 狀態 ----------
let ST=null,rot=0,ang=0,busy=false,handM=null,ghosts=[],hint=null,deckM=null;
const tiles={},tops={},res=[[],[]],flagsM=[];
const handPos=new THREE.Vector3(-6.4,1.1,.9),deckPos=new THREE.Vector3(-6.4,0,-1.6);
const resPos=(p,i)=>new THREE.Vector3(-1.9+i*.76,.05,p?-4.7:4.7);
function say(t,ms=1500){const b=$('banner');b.innerHTML=t;b.classList.add('show');clearTimeout(say.t);if(ms)say.t=setTimeout(()=>b.classList.remove('show'),ms)}
function focus(v,ms=1400){want.copy(v);wantT=ms;}
// ---------- 音效 ----------
let AC;const ac=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
function beep(f,d=.15,ty='sine',v=.15,f2){try{const c=ac(),o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,c.currentTime);if(f2)o.frequency.exponentialRampToValueAtTime(f2,c.currentTime+d);
 g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+d)}catch(e){}}
const cry=()=>{for(let i=0;i<3;i++)setTimeout(()=>beep(820-i*60,.45,'sawtooth',.1,330),i*420)}; // 以 WebAudio 合成「哭聲」，無外部音檔
// ---------- 場景物件管理 ----------
function addTile(t,anim){const g=tileMesh(t),k=t.x+','+t.y;g.position.copy(wp(t.x,t.y));scene.add(g);tiles[k]=g;tops[k]=t.type==='building'?.18+.8:.2;
 if(anim){g.scale.y=1.5;tween(.4,p=>g.scale.y=1.5-.5*ease(p));}return g}
function addMeeple(x,y,p,anim){const m=meepleMesh(p),k=x+','+y,e=wp(x,y);e.y=tops[k];m.position.copy(e);scene.add(m);tiles[k].userData.m=m;
 if(anim){const s=res[p].pop(),st=s?s.position.clone():e.clone().add(new THREE.Vector3(0,3,0));if(s)scene.remove(s);
  return tween(.7,q=>{const a=ease(q);m.position.lerpVectors(st,e,a);m.position.y+=Math.sin(q*Math.PI)*1.6})}}
function addFlag(f,anim){const g=flagMesh(f.p),e=wp(f.x,f.y);e.y=tops[f.x+','+f.y]-.05;e.x+=S*.3;e.z-=S*.3;g.position.copy(e);scene.add(g);flagsM.push(g);
 if(anim){g.scale.y=.01;return tween(.6,p=>g.scale.y=.01+.99*ease(p))}}
function fixRes(){ST.players.forEach((pl,p)=>{while(res[p].length>pl.meeples)scene.remove(res[p].pop());
 while(res[p].length<pl.meeples){const m=meepleMesh(p);m.position.copy(resPos(p,res[p].length));scene.add(m);res[p].push(m)}})}
function fixDeck(){if(!deckM){deckM=mesh(new THREE.BoxGeometry(S,1,S),clay(0xffa94d));scene.add(deckM)}
 const h=Math.max(.02,ST.deck/23*1.3);deckM.scale.y=h;deckM.position.set(deckPos.x,h/2,deckPos.z)}
function clearAll(){Object.values(tiles).forEach(g=>{scene.remove(g);if(g.userData.m)scene.remove(g.userData.m)});for(const k in tiles){delete tiles[k]}
 flagsM.splice(0).forEach(f=>scene.remove(f));if(handM)scene.remove(handM);handM=null;res.forEach(r=>r.splice(0).forEach(m=>scene.remove(m)));clearGhost()}
function buildAll(s){clearAll();s.board.forEach(t=>{addTile(t,0);t.meeples.forEach(p=>addMeeple(t.x,t.y,p,0))});
 res.forEach(r=>r.length=0);s.players.forEach((_,p)=>{});ST=s;fixRes();fixDeck();s.flags.forEach(f=>addFlag(f,0));
 if(s.hand){spawnHand(s.hand,0)};rot=0;ang=0;refresh()}
function spawnHand(t,anim){handM=tileMesh(t);scene.add(handM);handM.rotation.y=0;rot=0;ang=0;
 if(!anim){handM.position.copy(handPos);return}
 const st=deckPos.clone().setY(1.2);return tween(.8,p=>{const a=ease(p);handM.position.lerpVectors(st,handPos,a);handM.position.y+=Math.sin(p*Math.PI)*1.5;handM.rotation.z=(1-a)*Math.PI;handM.scale.setScalar(.6+.4*a)})}
// ---------- 粒子煙火 ----------
function burst(pos,col,n=70){const g=new THREE.BufferGeometry(),pa=new Float32Array(n*3),v=[];
 for(let i=0;i<n;i++){pa.set([pos.x,pos.y,pos.z],i*3);const a=Math.random()*6.28,b=Math.acos(2*Math.random()-1),s=2+Math.random()*2.5;v.push([Math.sin(b)*Math.cos(a)*s,Math.cos(b)*s,Math.sin(b)*Math.sin(a)*s])}
 g.setAttribute('position',new THREE.BufferAttribute(pa,3));const m=new THREE.PointsMaterial({color:col,size:.2,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 const pts=new THREE.Points(g,m);scene.add(pts);return tween(1.6,p=>{const t=p*1.6;for(let i=0;i<n;i++)pa.set([pos.x+v[i][0]*t,pos.y+v[i][1]*t-2.2*t*t,pos.z+v[i][2]*t],i*3);g.attributes.position.needsUpdate=true;m.opacity=1-p}).then(()=>scene.remove(pts))}
// ---------- 事件演出 ----------
async function playEvents(evs){for(const e of evs){
 if(e.t==='draw'){say('抽牌！✨',900);beep(520,.2,'triangle',.15,900);burst(deckPos.clone().setY(1.5),0xffe27a,40);await spawnHand(e.tile,1);focus(handPos.clone().setY(0),1200)}
 else if(e.t==='stuck'){say('卡牌無法放置 😢',2200);cry()}
 else if(e.t==='place'){const st=handM.position.clone(),en=wp(e.x,e.y);en.y=.02;focus(en,1800);
  await tween(.7,p=>{handM.position.lerpVectors(st,en,ease(p));handM.position.y+=Math.sin(p*Math.PI)*2.2});scene.remove(handM);handM=null;beep(180,.15,'square',.12,90);
  addTile(e.tile.x===undefined?{...e.tile,x:e.x,y:e.y}:e.tile,1);if(e.tile.type==='land'){const g=tiles[e.x+','+e.y];say('🌿 草叢沙沙…',1200);beep(900,.25,'triangle',.05,1400);
   g.children.forEach(c=>swayers.push({o:c,ph:0,amp:.2,until:performance.now()+2000}));critter(en)}
  else{hint=hintRing(e.x,e.y)}}
 else if(e.t==='meeple'){clearHint();await addMeeple(e.x,e.y,e.p,1);beep(660,.15,'sine',.15,990);focus(wp(e.x,e.y),1200)}
 else if(e.t==='out'){say(`${PN[e.p]} 的米寶沒了！🧳`,2600);await leave(e.p)}
 else if(e.t==='discard'){clearHint();say('放棄此牌',900);if(handM){const h=handM;handM=null;await tween(.5,p=>{h.position.y-=.12;h.scale.setScalar(1-p)});scene.remove(h)}}
 else if(e.t==='end')await finale(e)}}
function critter(pos){const g=new THREE.Group(),m=clay(0xc98a4b);g.add(mesh(new THREE.SphereGeometry(.14,12,10),m,0,.14,0));
 [-1,1].forEach(s=>g.add(mesh(new THREE.ConeGeometry(.04,.12,6),m,s*.07,.3,0)));g.add(mesh(new THREE.SphereGeometry(.07,8,8),clay(0xffffff),0,.12,-.14));
 const st=pos.clone().add(new THREE.Vector3(S*.6,0,S*.3)),en=pos.clone().add(new THREE.Vector3(.2,.2,.15));scene.add(g);
 return tween(1.2,p=>{g.position.lerpVectors(st,en,p);g.position.y+=Math.abs(Math.sin(p*Math.PI*4))*.25}).then(()=>tween(.5,p=>g.scale.setScalar(1-p))).then(()=>scene.remove(g))}
async function leave(p){const g=new THREE.Group(),m=meepleMesh(p);g.add(m);const sc=mesh(new THREE.BoxGeometry(.35,.28,.14),clay(0xff6f91),.4,.16,0);g.add(sc,mesh(new THREE.TorusGeometry(.07,.015,6,10),clay(0x333333),.4,.34,0));
 const st=resPos(p,2),dx=p?1:-1;scene.add(g);await tween(2.6,q=>{g.position.set(st.x+q*q*14*dx,.05+Math.abs(Math.sin(q*30))*.08,st.z);g.rotation.y=Math.PI/2*dx});scene.remove(g)}
function hintRing(x,y){const r=mesh(new THREE.TorusGeometry(.5,.06,8,24),new THREE.MeshBasicMaterial({color:0xff4d8d}));r.rotation.x=Math.PI/2;r.position.copy(wp(x,y));r.position.y=tops[x+','+y]+.05;r.userData.hint=1;scene.add(r);return r}
function clearHint(){if(hint){scene.remove(hint);hint=null}}
async function finale(e){clearHint();for(const f of e.flags){say(`🚩 ${f.name} 被${PN[f.p]}佔領！`,1400);beep(440,.3,'triangle',.15,880);focus(wp(f.x,f.y),1600);await addFlag(f,1);await sleep(500)}
 focus(home,100);const w=e.winner;
 if(w===null)say('🤝 平手！',0);else{say(`🏆 ${PN[w]} 獲勝！`,0);const m=meepleMesh(w);m.scale.setScalar(2.2);m.position.set(0,5,0);scene.add(m);
  const cr=new THREE.Group();cr.add(mesh(new THREE.CylinderGeometry(.16,.12,.14,5),clay(0xffd700),0,0,0));for(let i=0;i<5;i++)cr.add(mesh(new THREE.ConeGeometry(.04,.12,4),clay(0xffd700),Math.cos(i*1.256)*.14,.12,Math.sin(i*1.256)*.14));
  cr.position.set(0,.8,0);m.add(cr);cr.scale.setScalar(1.3);cr.position.y=2.5;tween(1.2,p=>{cr.position.y=2.5-1.9*ease(p)});swayers.push({o:m,ph:0,amp:.2,spin:true});
  for(let i=0;i<9;i++){burst(new THREE.Vector3((Math.random()-.5)*10,4+Math.random()*3,(Math.random()-.5)*5),[0xff5e7e,0xffd23f,0x5ec8ff,0x7dff8a][i%4]);beep(300+Math.random()*400,.3,'triangle',.1,100);await sleep(400)}}}
// ---------- 互動 ----------
async function api(path,body){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})});return r.json()}
async function run(path,body){if(busy)return;busy=true;try{const r=await api(path,body);if(!r.ok){$('msg').textContent=r.msg;beep(200,.2,'square',.1);return}
 $('msg').textContent='';clearGhost();ST=r.state;if(path==='/api/new'){buildAll(r.state);say('新遊戲開始！',1000);return}
 await playEvents(r.state.events);fixRes();fixDeck();refresh()}finally{busy=false}}
function clearGhost(){ghosts.splice(0).forEach(g=>scene.remove(g))}
function showGhosts(){clearGhost();if(!ST||ST.phase!=='place'||!ST.valid)return;(ST.valid[rot]||[]).forEach(([x,y])=>{
 const g=mesh(new THREE.BoxGeometry(S*.9,.06,S*.9),new THREE.MeshBasicMaterial({color:0x6bff8a,transparent:true,opacity:.55}));g.position.copy(wp(x,y));g.position.y=.05;g.userData={x,y};scene.add(g);ghosts.push(g)})}
function rotate(){if(busy||!ST||ST.phase!=='place'||!handM)return;rot=(rot+1)%4;ang-=Math.PI/2;const a0=handM.rotation.y,h=handM;beep(700,.1,'triangle',.1,900);
 tween(.35,p=>h.rotation.y=a0+(ang-a0)*ease(p));refresh()}
function refresh(){const s=ST;if(!s)return;
 $('round').textContent=s.over?'遊戲結束':`第 ${s.round} 回合｜輪到 ${PN[s.cur]}`;
 [0,1].forEach(p=>{const pl=s.players[p];$('p'+p).className='pl'+(s.cur===p&&!s.over?' cur':'');
  $('p'+p).innerHTML=`<span class="dot" style="background:${PH[p]}"></span><b>${PN[p]} ${pl.symbol}</b><br>分數 ${pl.score}｜米寶 ${pl.meeples}/6｜佔領 ${pl.buildings.length}${pl.buildings.length?'（'+pl.buildings.join('、')+'）':''}`});
 $('deck').textContent=`牌堆剩餘：${s.deck} 張`;
 if(s.hand&&s.phase==='place'){const e=rotE(s.hand.edges,rot);$('tileinfo').innerHTML=`${s.hand.type==='building'?'建築':'土地'}：<b>${s.hand.name}</b> #${s.hand.number}｜旋轉 ${rot*90}°`;
  $('edges').innerHTML=`上：${fmt(e.top)}<br>右：${fmt(e.right)}<br>下：${fmt(e.bottom)}<br>左：${fmt(e.left)}<br>${s.stuck?'<b style="color:#c0392b">此牌無任何合法位置，請放棄（q）</b>':'點擊綠色格子放置'}`}
 else{$('tileinfo').textContent=s.phase==='meeple'?'請決定是否放置米寶':s.over?'遊戲結束':'尚未抽牌';$('edges').innerHTML=''}
 const ph=s.phase;$('bDraw').disabled=ph!=='draw';$('bRot').disabled=ph!=='place';$('bDis').disabled=!(ph==='place'&&s.stuck);
 $('bYes').disabled=ph!=='meeple';$('bNo').disabled=ph!=='meeple';
 if(ph==='meeple'&&!hint&&s.last)hint=hintRing(s.last[0],s.last[1]);showGhosts()}
$('bDraw').onclick=()=>run('/api/draw');$('bRot').onclick=rotate;$('bDis').onclick=()=>run('/api/discard');
$('bYes').onclick=()=>run('/api/meeple',{put:true});$('bNo').onclick=()=>run('/api/meeple',{put:false});$('bNew').onclick=()=>{$('banner').classList.remove('show');run('/api/new')};
addEventListener('keydown',e=>{if(e.key==='r'||e.key==='R')rotate();if(e.key==='q'||e.key==='Q')if(ST&&ST.stuck)run('/api/discard')});
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5||busy)return;mv.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(mv,cam);
 const hit=ray.intersectObjects([...ghosts,...(hint?[hint]:[])])[0];if(!hit)return;
 if(hit.object.userData.hint)run('/api/meeple',{put:true});else run('/api/place',{x:hit.object.userData.x,y:hit.object.userData.y,rot})});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
// ---------- 主迴圈 ----------
let last=performance.now();
(function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;
 for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;const p=Math.min(a.t/a.d,1);a.f(p);if(p>=1){anims.splice(i,1);a.r()}}
 const t=now/1000;swayers.forEach(s=>{if(s.until&&now>s.until)return;const k=s.until?1:1;if(s.flag)s.o.rotation.y=Math.sin(t*5+s.ph)*s.amp;else if(s.spin)s.o.rotation.y+=dt*1.5;else s.o.rotation.z=Math.sin(t*(s.until?9:1.6)+s.ph)*s.amp*k});
 if(hint){hint.scale.setScalar(1+Math.sin(t*6)*.1)}if(handM&&!anims.length)handM.position.y=handPos.y+Math.sin(t*2)*.08;
 if(wantT>0){wantT-=dt*1000;ctl.target.lerp(want,.06);if(wantT<=0)want.copy(home)}else ctl.target.lerp(home,.03);
 ctl.update();R.render(scene,cam)})(performance.now());
fetch('/api/state').then(r=>r.json()).then(r=>{buildAll(r.state);say('歡迎來到校園版卡卡頌！按「抽牌」開始',2500)});
