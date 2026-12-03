export const FACTIONS = {
  wei: { name: '위', han: '魏', leader: '조조', color: '#6e9ec7', ink: '#375a79', capital: 'xuchang', motto: '천하를 다스릴 패도의 길', desc: '드넓은 중원과 북방의 강성한 군세' },
  shu: { name: '촉', han: '蜀', leader: '유비', color: '#81aa79', ink: '#3f6c48', capital: 'chengdu', motto: '인의로 다시 세우는 한실', desc: '험준한 산악과 지략으로 지키는 서촉' },
  wu: { name: '오', han: '吳', leader: '손권', color: '#d78b73', ink: '#995b48', capital: 'jianye', motto: '장강 위에 펼치는 새로운 천하', desc: '천혜의 강과 풍요로운 강동의 영토' }
};
export const TIERS = {4:'병사',6:'부장',8:'장수',12:'장군',20:'군주'};
const names = {
  wei: {12:['사마의','장료','순욱','곽가','장합'],8:['하후돈','하후연','서황','조인','가후','정욱','등애'],6:['조홍','이전','악진','우금','문빙','진군']},
  shu: {12:['관우','제갈량','장비','조운','방통','법정'],8:['황충','마초','위연','강유','마량','장완','비의','황권'],6:['미방','미축','손건','간옹','이엄','요화','관평']},
  wu: {12:['주유','육손','노숙','여몽'],8:['태사자','감녕','황개','정보','장소','장굉','육항'],6:['한당','주태','능통','서성','정봉','반장','여범']}
};
export const ROSTER = Object.entries(names).flatMap(([f, tiers]) => Object.entries(tiers).flatMap(([s, ns]) => ns.map(name=>({id:`${f}-${name}`,name,sides:Number(s),faction:f}))));
const cityRows = [
 ['changan','장안',405,285,'wei'],['luoyang','낙양',540,250,'wei'],['xuchang','허창',646,301,'wei'],['ye','업',659,180,'wei'],['jinyang','진양',525,146,'wei'],['beiping','북평',814,104,'wei'],['pingyuan','평원',778,207,'wei'],['chenliu','진류',730,285,'wei'],['xiapi','하비',866,304,'wei'],['nanpi','남피',736,140,'wei'],['beihai','북해',889,232,'wei'],['wan','완',542,315,'wei'],['tianshui','천수',287,257,'wei'],['xiangyang','양양',552,374,'wei'],
 ['hanzhong','한중',378,365,'shu'],['zitong','자동',295,424,'shu'],['chengdu','성도',235,492,'shu'],['jiangzhou','강주',376,499,'shu'],['yongan','영안',452,451,'shu'],
 ['jiangling','강릉',549,463,'wu'],['jiangxia','강하',658,420,'wu'],['chaisang','시상',759,480,'wu'],['jianye','건업',861,413,'wu'],['wu','오',953,455,'wu'],['kuaiji','회계',963,535,'wu'],['changsha','장사',620,556,'wu'],['lingling','영릉',500,607,'wu']
];
export const GARRISON_LIMITS={normal:12,stronghold:16,capital:20};
const capitalIds=new Set(Object.values(FACTIONS).map(f=>f.capital));
const strongholdIds=new Set(['hanzhong','xiangyang','jiangling']);
export const CITIES=cityRows.map(([id,name,x,y,owner])=>{const type=capitalIds.has(id)?'capital':strongholdIds.has(id)?'stronghold':'normal';return {id,name,x,y,owner,type,capacity:GARRISON_LIMITS[type]};});
export const OUTLINE=[[112,190],[180,105],[275,81],[370,114],[440,80],[523,94],[604,65],[702,85],[787,55],[858,93],[912,163],[979,212],[1036,294],[1007,353],[1046,427],[1015,519],[984,577],[902,612],[828,594],[756,651],[671,642],[591,691],[503,675],[442,710],[362,687],[288,725],[223,688],[173,614],[132,528],[155,432],[110,352],[133,271]];
export const RIVERS=[
 {name:'장강',points:[[199,495],[264,522],[331,535],[397,512],[454,481],[518,484],[582,465],[641,463],[702,448],[767,451],[831,427],[894,410],[1007,417]]},
 {name:'황하',points:[[241,210],[320,227],[365,192],[424,193],[461,232],[524,241],[583,231],[622,214],[666,234],[714,224],[754,252],[811,258],[886,240]]}
];
function clip(poly,a,b,c) {
 const out=[];
 for(let i=0;i<poly.length;i++) {const p=poly[i],q=poly[(i+1)%poly.length],dp=a*p[0]+b*p[1]-c,dq=a*q[0]+b*q[1]-c;
 if(dp<=0.001)out.push(p); if((dp<=0)!==(dq<=0)){const t=dp/(dp-dq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}
 return out;
}
export const REGIONS=Object.fromEntries(CITIES.map(city=>{let poly=OUTLINE; for(const other of CITIES)if(other!==city)poly=clip(poly,2*(other.x-city.x),2*(other.y-city.y),other.x**2+other.y**2-city.x**2-city.y**2);return [city.id,poly];}));
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function intersects(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;}
function terrain(a,b){
 const mountainPairs=['changan:hanzhong','hanzhong:changan','tianshui:wudu','wudu:tianshui','tianshui:hanzhong','hanzhong:tianshui','hanzhong:luoyang','luoyang:hanzhong','changan:wudu','wudu:changan'];
 if(mountainPairs.includes(`${a.id}:${b.id}`))return 'mountain';
 if(RIVERS.some(r=>r.points.some((p,i)=>i&&intersects([a.x,a.y],[b.x,b.y],r.points[i-1],p))))return 'river';
 return 'plain';
}
export const EDGES=[];
for(let i=0;i<CITIES.length;i++)for(let j=i+1;j<CITIES.length;j++){
 const a=CITIES[i],b=CITIES[j],shared=REGIONS[a.id].filter(p=>REGIONS[b.id].some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<0.2));
 if(shared.length>=2)EDGES.push({a:a.id,b:b.id,terrain:terrain(a,b)});
}
export const getEdge=(a,b)=>EDGES.find(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a));
export const adjacent=id=>EDGES.filter(e=>e.a===id||e.b===id).map(e=>e.a===id?e.b:e.a);
export const cityInfo=id=>CITIES.find(c=>c.id===id);
export const capacityOf=id=>cityInfo(id)?.capacity??GARRISON_LIMITS.normal;
export const CITY_TYPES={normal:'일반',stronghold:'요충지',capital:'본진'};
export const armyPower=units=>units.reduce((n,u)=>n+(u.sides+1)/2,0);
export const MODIFIERS={plain:1,river:0.8,mountain:0.7};
export const TERRAIN_NAMES={plain:'평야',river:'도하',mountain:'산길'};
export function attackScore(raw,count,terrain){return Math.max(1,Math.floor((raw-count)*MODIFIERS[terrain]));}
export function casualtyCount(winnerCount,enemyCount,rate){return Math.max(0,Math.min(winnerCount-1,Math.ceil(enemyCount*rate)));}
function takeLosses(units,enemyCount,rate){
 const dead=units.slice().sort((a,b)=>a.sides-b.sides).slice(0,casualtyCount(units.length,enemyCount,rate)),deadIds=new Set(dead.map(u=>u.id));
 return {dead,survivors:units.filter(u=>!deadIds.has(u.id))};
}
function settleLegacy(t){if(t.units.length<=capacityOf(t.id))delete t.legacyLimit;}
function makeUnit(state,sides=4,hero=null){return {id:hero?.id??`soldier-${++state.serial}`,name:hero?.name??'병사',sides,ready:true};}
function enlist(state,faction,sides,rng){
 if(sides===4)return makeUnit(state);
 const candidates=ROSTER.filter(h=>h.faction===faction&&h.sides===sides&&!state.usedHeroes.includes(h.id));
 if(!candidates.length)return makeUnit(state);
 const hero=candidates[Math.floor(rng()*candidates.length)];state.usedHeroes.push(hero.id);return makeUnit(state,sides,hero);
}
export function createGame(player='shu',rng=Math.random){
 if(!FACTIONS[player])throw new Error('알 수 없는 세력');
 const keys=Object.keys(FACTIONS),start=keys.indexOf(player);
 const state={version:2,player,round:1,turnIndex:0,order:[...keys.slice(start),...keys.slice(0,start)],serial:0,usedHeroes:[],territories:{},logs:[],winner:null,startedAt:Date.now()};
 for(const f of keys){let index=0;for(const c of CITIES.filter(c=>c.owner===f)){
  const units=Array.from({length:4},()=>makeUnit(state));
  if(c.id===FACTIONS[f].capital){units.push({id:`ruler-${f}`,name:FACTIONS[f].leader,sides:20,ready:true});units.push(enlist(state,f,12,rng));}
  else if(index++<3)units.push(enlist(state,f,8,rng));
  else if(index<6)units.push(enlist(state,f,6,rng));
  state.territories[c.id]={id:c.id,owner:f,units};
 }}
 state.logs.push({text:`${FACTIONS[player].leader}의 깃발 아래, 천하 통일의 여정을 시작합니다.`,kind:'system'});
 return state;
}
export function currentFaction(s){return s.order[s.turnIndex];}
export function recruit(s,f,rng=Math.random){
 const added=[],owned=Object.values(s.territories).filter(t=>t.owner===f);
 for(const t of owned){
  t.units.forEach(u=>u.ready=true);settleLegacy(t);if(t.units.length>=capacityOf(t.id))continue;
  const roll=rng(),sides=roll<.8?4:roll<.95?6:roll<.99?8:12;
  const u=enlist(s,f,sides,rng);t.units.push(u);added.push({city:t.id,unit:u});
 }
 s.logs.unshift({text:`${FACTIONS[f].name}군, ${added.length}개 영토에 병력 충원${owned.length>added.length?` · ${owned.length-added.length}곳은 주둔 한도로 충원 중단`:''}${added.some(a=>a.unit.sides>4)?' · '+added.filter(a=>a.unit.sides>4).map(a=>a.unit.name).join(', ')+' 합류':''}`,kind:f});
 s.logs=s.logs.slice(0,70);
 return added;
}
export function validateMove(s,from,to,ids){
 if(s.winner)return '이미 종료된 전쟁입니다.';
 const a=s.territories[from],b=s.territories[to];
 if(!a||!b||!getEdge(from,to))return '인접한 영토로만 진군할 수 있습니다.';
 if(a.owner!==currentFaction(s))return '현재 차례의 영토를 선택하세요.';
 if(!ids.length||new Set(ids).size!==ids.length)return '출전 병력을 선택하세요.';
 if(ids.length>=a.units.length)return '출발지에 최소 한 명을 남겨야 합니다.';
 if(ids.some(id=>!a.units.some(u=>u.id===id&&u.ready)))return '이미 행동한 병력은 다음 차례까지 이동할 수 없습니다.';
 if(a.owner===b.owner&&b.units.length+ids.length>capacityOf(to))return `목적지 주둔 한도는 ${capacityOf(to)}명입니다. 남은 자리 ${Math.max(0,capacityOf(to)-b.units.length)}명에 맞춰 이동하세요.`;
 return null;
}
export function resolveMove(s,from,to,ids,rng=Math.random){
 const error=validateMove(s,from,to,ids);if(error)throw new Error(error);
 const a=s.territories[from],b=s.territories[to],selected=a.units.filter(u=>ids.includes(u.id)),terrain=getEdge(from,to).terrain;
 if(a.owner===b.owner){a.units=a.units.filter(u=>!ids.includes(u.id));selected.forEach(u=>u.ready=false);b.units.push(...selected);settleLegacy(a);settleLegacy(b);
  s.logs.unshift({text:`${cityInfo(from).name} → ${cityInfo(to).name} · ${selected.length}명 이동`,kind:a.owner});return {friendly:true,count:selected.length,from,to};}
 const roll=units=>units.map(u=>({...u,roll:1+Math.floor(rng()*u.sides)}));
 const attack=roll(selected),defend=roll(b.units),raw=attack.reduce((n,u)=>n+u.roll,0),defense=defend.reduce((n,u)=>n+u.roll,0),score=attackScore(raw,selected.length,terrain),won=score>defense,oldOwner=b.owner;
 a.units=a.units.filter(u=>!ids.includes(u.id));
 let attackDead,defendDead,attackSurvivors=[],defendSurvivors=[],stationed=[],returned=[];
 if(won){
  const losses=takeLosses(selected,defend.length,.4);attackDead=losses.dead;attackSurvivors=losses.survivors;defendDead=defend;
  attackSurvivors.forEach(u=>u.ready=false);
  const overflow=Math.max(0,attackSurvivors.length-capacityOf(to));
  returned=attackSurvivors.slice().sort((x,y)=>x.sides-y.sides).slice(0,overflow);const returningIds=new Set(returned.map(u=>u.id));
  stationed=attackSurvivors.filter(u=>!returningIds.has(u.id));a.units.push(...returned);b.owner=a.owner;b.units=stationed;delete b.legacyLimit;
 }else{
  attackDead=attack;const losses=takeLosses(b.units,attack.length,.2);defendDead=losses.dead;defendSurvivors=losses.survivors;b.units=defendSurvivors;
 }
 settleLegacy(a);settleLegacy(b);
 const result={friendly:false,from,to,attacker:a.owner,defender:oldOwner,attack,defend,raw,score,defense,terrain,won,attackDead,defendDead,attackSurvivors,defendSurvivors,stationed,returned};
 s.logs.unshift({text:`${FACTIONS[a.owner].name}군 ${cityInfo(to).name} ${won?'점령':'공격 실패'} · ${score} : ${defense} · 공격 −${attackDead.length} / 수비 −${defendDead.length}${returned.length?` · ${returned.length}명 귀환`:''}`,kind:won?a.owner:'battle'});
 const owners=new Set(Object.values(s.territories).map(t=>t.owner));if(owners.size===1)s.winner=[...owners][0];
 s.logs=s.logs.slice(0,70);return result;
}
export function advanceTurn(s,rng=Math.random){
 if(s.winner)return [];
 let attempts=0;do{s.turnIndex=(s.turnIndex+1)%s.order.length;if(s.turnIndex===0)s.round++;attempts++;}while(attempts<=3&&!Object.values(s.territories).some(t=>t.owner===currentFaction(s)));
 return recruit(s,currentFaction(s),rng);
}
export function chooseAI(s,rng=Math.random){
 const f=currentFaction(s),moves=[],raids=[];
 for(const a of Object.values(s.territories).filter(t=>t.owner===f)){
  const ready=a.units.filter(u=>u.ready).sort((x,y)=>y.sides-x.sides);
  const ids=ready.slice(0,Math.min(ready.length,a.units.length-1)).map(u=>u.id);if(!ids.length)continue;
  const units=a.units.filter(u=>ids.includes(u.id));
  for(const id of adjacent(a.id)){const b=s.territories[id];if(b.owner===f)continue;
   const ratio=attackScore(armyPower(units),units.length,getEdge(a.id,id).terrain)/armyPower(b.units);
   if(ratio>.85)moves.push({from:a.id,to:id,ids,value:ratio+rng()*.25});
   else if(ratio>=.45&&b.units.length>=3&&ids.length>=Math.ceil(capacityOf(a.id)*.65)&&!units.some(u=>u.sides>=12))raids.push({from:a.id,to:id,ids,value:ratio+rng()*.1});
  }
 }
 if(moves.length)return moves.sort((a,b)=>b.value-a.value)[0];
 const transfers=[];
 for(const a of Object.values(s.territories).filter(t=>t.owner===f)){
  if(adjacent(a.id).some(id=>s.territories[id].owner!==f))continue;
  const ready=a.units.filter(u=>u.ready).sort((x,y)=>y.sides-x.sides),ids=ready.slice(0,Math.min(ready.length,a.units.length-1)).map(u=>u.id);if(!ids.length)continue;
  const enemies=Object.values(s.territories).filter(t=>t.owner!==f);
  const distance=id=>Math.min(...enemies.map(t=>Math.hypot(cityInfo(id).x-cityInfo(t.id).x,cityInfo(id).y-cityInfo(t.id).y)));
  const to=adjacent(a.id).filter(id=>s.territories[id].owner===f&&s.territories[id].units.length<capacityOf(id)).sort((x,y)=>distance(x)-distance(y))[0];
  if(to&&distance(to)<distance(a.id)){const moving=ids.slice(0,capacityOf(to)-s.territories[to].units.length);transfers.push({from:a.id,to,ids:moving,value:moving.length});}
 }
 return transfers.sort((a,b)=>b.value-a.value)[0]??raids.sort((a,b)=>b.value-a.value)[0]??null;
}
export function validSave(s){
 if(!s||![1,2].includes(s.version)||!FACTIONS[s.player]||!Array.isArray(s.order)||s.order.length!==3||new Set(s.order).size!==3||s.order.some(f=>!FACTIONS[f])||!Number.isInteger(s.turnIndex)||s.turnIndex<0||s.turnIndex>2||!Number.isInteger(s.round)||s.round<1||!Array.isArray(s.usedHeroes)||!Array.isArray(s.logs)||!Number.isInteger(s.serial))return false;
 const ids=new Set(),rulers=new Set();
 for(const c of CITIES){const t=s.territories?.[c.id];if(!t||t.id!==c.id||!FACTIONS[t.owner]||!Array.isArray(t.units)||!t.units.length)return false;
  if(s.version===2&&t.units.length>Math.max(c.capacity,Number.isInteger(t.legacyLimit)?t.legacyLimit:0))return false;
  for(const u of t.units){if(typeof u.id!=='string'||ids.has(u.id)||!TIERS[u.sides]||typeof u.name!=='string'||typeof u.ready!=='boolean')return false;ids.add(u.id);if(u.sides===20){if(!/^ruler-(wei|shu|wu)$/.test(u.id)||rulers.has(u.id))return false;rulers.add(u.id);}}
 }
 return true;
}
export function upgradeSave(s){
 if(!validSave(s))return null;
 if(s.version===1){
  let overflow=0;for(const t of Object.values(s.territories))if(t.units.length>capacityOf(t.id)){t.legacyLimit=t.units.length;overflow++;}
  s.version=2;s.logs.unshift({text:`주둔 한도와 전투 손실 규칙 적용${overflow?` · 기존 초과 주둔 ${overflow}곳은 병력을 보존하며 충원 중단`:''}`,kind:'system'});
 }
 return s;
}
