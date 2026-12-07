/**
 * 살까 말까 보관함
 * 사고 싶은 물건을 바로 사지 않고 정한 기간 동안 보관한 뒤 다시 묻는 충동구매 방지 웹앱
 * 데이터는 브라우저 localStorage에 닉네임별로 저장한다.
 */
(() => {
'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const DAY=864e5,CATS=['옷','화장품','신발·가방','전자기기','인테리어','기타'],MOODS=['스트레스','기분 전환','할인 중','진짜 필요','남들이 다 사서'];
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.className='show';clearTimeout(tt);tt=setTimeout(()=>t.className='',2400)};
const KEY='salkka-v1';
function sample(){const n=Date.now();return[
{id:'a1',name:'트위드 숏자켓',price:89000,cat:'옷',mood:'스트레스',why:'야근하고 오는 길에 인스타 광고 보고 담음',wait:3,added:n-4*DAY,status:'wait'},
{id:'a2',name:'립 틴트 3종 세트',price:42000,cat:'화장품',mood:'할인 중',why:'오늘까지 40% 할인',wait:3,added:n-3.2*DAY,status:'wait'},
{id:'a3',name:'무선 이어폰',price:159000,cat:'전자기기',mood:'진짜 필요',why:'지금 쓰는 게 한쪽이 안 들림',wait:3,added:n-1*DAY,status:'wait'},
{id:'a4',name:'라탄 수납 바구니',price:28000,cat:'인테리어',mood:'기분 전환',why:'방 정리하고 싶어서',wait:7,added:n-2*DAY,status:'wait'},
{id:'a5',name:'로고 볼캡',price:49000,cat:'신발·가방',mood:'남들이 다 사서',why:'요즘 다들 쓰고 다님',wait:3,added:n-9*DAY,status:'skip',decided:n-6*DAY},
{id:'a6',name:'쿠션 팩트',price:36000,cat:'화장품',mood:'스트레스',why:'시험 끝난 기념',wait:3,added:n-12*DAY,status:'skip',decided:n-9*DAY},
{id:'a7',name:'러닝화',price:129000,cat:'신발·가방',mood:'진짜 필요',why:'운동 시작하려고',wait:3,added:n-15*DAY,status:'buy',decided:n-12*DAY},
{id:'a8',name:'니트 원피스',price:68000,cat:'옷',mood:'기분 전환',why:'주말 약속용',wait:3,added:n-20*DAY,status:'skip',decided:n-17*DAY},
{id:'a9',name:'무드등',price:33000,cat:'인테리어',mood:'스트레스',why:'잠이 안 와서',wait:3,added:n-25*DAY,status:'skip',decided:n-22*DAY}]}
let items=[],ukey=KEY,goal=null;
function load(n,demo){ukey=KEY+':'+n;let v=null;try{v=JSON.parse(localStorage.getItem(ukey))}catch(e){}items=Array.isArray(v)?v:(demo?sample():[]);try{goal=JSON.parse(localStorage.getItem(ukey+':goal'))}catch(e){goal=null}if(!goal&&demo)goal={name:'제주도 여행',amt:500000}}
const save=()=>{try{localStorage.setItem(ukey,JSON.stringify(items));localStorage.setItem(ukey+':goal',JSON.stringify(goal))}catch(e){}};
let tab='decide';
const left=it=>it.added+it.wait*DAY-Date.now();
const ready=it=>it.status==='wait'&&left(it)<=0;

function jar(r){const h=r>0?Math.max(.06,Math.min(1,r)):0,top=40+100*(1-h);
$('#jar').innerHTML=`<defs><clipPath id="jc"><path d="M30 30h60a10 10 0 0 1 10 10v88a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14V40a10 10 0 0 1 10-10z"/></clipPath></defs>
<rect x="38" y="14" width="44" height="14" rx="4" fill="#E7CFE6"/><g clip-path="url(#jc)"><rect x="0" y="0" width="120" height="150" fill="rgba(255,255,255,.12)"/><path d="M0 ${top} Q30 ${top-6} 60 ${top} T120 ${top} V150 H0Z" fill="#F6D9D3"/>${[...Array(Math.round(h*10))].map((_,i)=>`<circle cx="${34+(i*23)%54}" cy="${136-Math.floor(i/3)*12}" r="6" fill="#E0677A" opacity=".85"/>`).join('')}</g>
<path d="M30 30h60a10 10 0 0 1 10 10v88a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14V40a10 10 0 0 1 10-10z" fill="none" stroke="#fff" stroke-width="3"/><path d="M32 48v60" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`}

function render(){const skip=items.filter(i=>i.status==='skip'),buy=items.filter(i=>i.status==='buy'),wait=items.filter(i=>i.status==='wait'),dec=wait.filter(ready);
const saved=skip.reduce((s,i)=>s+i.price,0);$('#saved').textContent=won(saved);
$('#savedSub').textContent=saved?`커피 ${Math.floor(saved/4500)}잔, 치킨 ${Math.floor(saved/22000)}마리만큼이에요.`:'3일 기다린 뒤 안 사기로 한 금액이에요.';
jar(goal?saved/goal.amt:saved/400000);renderGoal(saved);$('#sWait').textContent=wait.length;$('#sSkip').textContent=skip.length;$('#sRate').textContent=(skip.length+buy.length?Math.round(skip.length/(skip.length+buy.length)*100):0)+'%';
$('#nDecide').textContent=dec.length;$('#nDecide').style.display=dec.length?'':'none';
$$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.t===tab));
const L=$('#list');
if(tab==='decide')L.innerHTML=dec.length?dec.map(card).join(''):`<div class="card empty">지금 결정할 물건이 없어요.<br><span class="muted">기다리는 중인 물건은 시간이 지나면 여기로 와요.</span></div>`;
else if(tab==='wait'){const w=wait.filter(i=>!ready(i));L.innerHTML=w.length?w.map(card).join(''):`<div class="card empty">기다리는 물건이 없어요. 사고 싶은 게 생기면 바로 사지 말고 담아 보세요.</div>`}
else{const h=items.filter(i=>i.status!=='wait').sort((a,b)=>b.decided-a.decided);L.innerHTML=h.length?h.map(card).join(''):`<div class="card empty">아직 결정한 물건이 없어요.</div>`}
pattern()}


function renderGoal(saved){const g=$('#goal');if(!goal){g.innerHTML=`<div class="gt"><div><b>아낀 돈으로 뭘 하고 싶어요?</b><div class="muted">목표를 정하면 참을 때마다 가까워져요.</div></div><button class="btn sm plum" id="gset">목표 정하기</button></div>`;return}
const p=Math.min(100,saved/goal.amt*100);g.innerHTML=`<div class="gt"><b>목표: ${esc(goal.name)}</b><button class="btn sm ghost" id="gset">바꾸기</button></div><div class="gbar"><i style="width:${p}%"></i></div><div class="gt"><span class="muted">${won(saved)} / ${won(goal.amt)}</span><b style="color:var(--rose)">${p>=100?'달성!':Math.round(p)+'%'}</b></div>`}
function openGoal(){$('#sheet').innerHTML=`<div class="sheet-bg"><form class="sheet" id="gf"><h2 style="margin-top:0">아낀 돈으로 하고 싶은 것</h2><p class="sub">충동구매를 참은 돈이 이 목표로 모여요.</p>
<label class="f"><span>목표</span><input type="text" name="name" maxlength="20" required placeholder="예) 제주도 여행" value="${esc(goal?goal.name:'')}"></label>
<label class="f"><span>필요한 금액 (원)</span><input type="number" name="amt" min="1000" step="1000" required inputmode="numeric" placeholder="500000" value="${goal?goal.amt:''}"></label>
<div class="row"><button type="button" class="btn grow" id="gx">닫기</button><button class="btn plum grow" type="submit">저장</button></div></form></div>`;
$('#gx').onclick=()=>$('#sheet').innerHTML='';$('#gf').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));goal={name:d.name.trim(),amt:Math.max(1000,+d.amt)};save();$('#sheet').innerHTML='';render();toast('목표를 정했어요')}}
function celebrate(it){const saved=items.filter(i=>i.status==='skip').reduce((s,i)=>s+i.price,0);const c=$('#cele');
const eq=[[4500,'커피'],[22000,'치킨'],[15000,'영화']].map(([v,n])=>`<span>${n} ${Math.floor(it.price/v)}${n==='치킨'?'마리':n==='커피'?'잔':'편'}</span>`).join('');
c.innerHTML=Array.from({length:40},(_,i)=>`<i class="cf" style="left:${Math.random()*100}%;background:${['#E0677A','#FFD166','#F6D9D3','#2E9C84','#fff'][i%5]};animation-duration:${1.6+Math.random()*1.6}s;animation-delay:${Math.random()*.5}s"></i>`).join('')+
`<div class="box"><div class="cjar"><svg viewBox="0 0 120 150" width="150" height="170"><rect x="38" y="14" width="44" height="14" rx="4" fill="#E7CFE6"/><path d="M30 30h60a10 10 0 0 1 10 10v88a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14V40a10 10 0 0 1 10-10z" fill="rgba(255,255,255,.1)" stroke="#fff" stroke-width="3"/><path d="M22 110 Q60 100 98 110 V128 a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z" fill="#F6D9D3"/></svg><div class="coin">₩</div></div>
<div style="color:#E7CFE6">${esc(it.name)} 대신</div><div class="amt">${won(it.price)}</div><div style="font-size:18px;font-weight:800">지켜 냈어요</div>
<div class="eq">${eq}</div>${goal?`<p style="color:#E7CFE6">'${esc(goal.name)}'까지 ${Math.min(100,Math.round(saved/goal.amt*100))}% 모였어요</p>`:''}
<button class="btn pri block" id="cok" style="margin-top:10px">좋아요</button></div>`;c.hidden=false;$('#cok').onclick=()=>{c.hidden=true;c.innerHTML=''}}
function card(it){const l=left(it),st=it.status;let body='';
if(st==='wait'&&l>0){const p=Math.min(100,(1-l/(it.wait*DAY))*100),th=Math.ceil(l/36e5),d=Math.floor(th/24),h=th%24;
body=`<div class="prog"><i style="width:${p}%"></i></div><div class="row between" style="margin-top:6px"><span class="muted">${d?d+'일 ':''}${h?h+'시간 ':''}뒤에 다시 물어볼게요</span><button class="btn sm ghost" data-skipwait="${it.id}">시연: 기다림 건너뛰기</button></div>`}
else if(st==='wait')body=`<div class="ask">${it.why?`<div class="past" style="margin:0 0 12px"><small>${it.wait}일 전의 내가 남긴 말</small><q>${esc(it.why)}</q></div>`:''}<b>지금도 사고 싶어요?</b><div class="row"><button class="btn mint grow" data-d="skip" data-id="${it.id}">안 살래요</button><button class="btn grow" data-d="buy" data-id="${it.id}">살게요</button></div></div>`;
else body=`<div class="row between" style="margin-top:8px"><span class="tag ${st==='skip'?'m':'r'}">${st==='skip'?'안 삼 · '+won(it.price)+' 아낌':'구매함'}</span><button class="btn sm ghost" data-del="${it.id}">삭제</button></div>`;
return `<article class="card"><div class="item"><div class="ic">${esc(it.cat.slice(0,2))}</div><div><div class="row between"><h3>${esc(it.name)}</h3><span class="price">${won(it.price)}</span></div>
<div class="meta"><span class="tag">${esc(it.cat)}</span><span class="tag ${it.mood==='진짜 필요'?'m':'a'}">${esc(it.mood)}</span><span class="tag">${it.wait}일 보관</span></div>
${it.why&&!(st==='wait'&&l<=0)?`<div class="why">${esc(it.why)}</div>`:''}${body}</div></div></article>`}

function pattern(){const done=items.filter(i=>i.status!=='wait');const by={};done.forEach(i=>{(by[i.mood]=by[i.mood]||{s:0,t:0});by[i.mood].t++;if(i.status==='skip')by[i.mood].s++});
const rows=Object.entries(by).sort((a,b)=>b[1].t-a[1].t);if(!rows.length){$('#pattern').innerHTML='<p class="muted">결정한 물건이 쌓이면 어떤 기분일 때 충동구매를 하는지 보여 드려요.</p>';return}
const top=rows.filter(([m])=>m!=='진짜 필요').sort((a,b)=>b[1].s/b[1].t-a[1].s/a[1].t||b[1].t-a[1].t)[0];
$('#pattern').innerHTML=(top?`<p style="margin:0 0 6px"><b>'${esc(top[0])}'</b> 때문에 담은 물건은 ${Math.round(top[1].s/top[1].t*100)}%를 결국 안 샀어요. 이 기분일 때 장바구니부터 열지 마세요.</p>`:'')+
`<p class="muted" style="margin:0">담은 이유별로 3일 뒤 안 산 비율</p>`+rows.map(([m,v])=>`<div class="b"><span>${esc(m)}</span><div class="tr"><i style="width:${v.s/v.t*100}%"></i></div><span>${v.s}/${v.t}</span></div>`).join('')}

function openAdd(){const st={cat:'옷',mood:'스트레스',wait:3};
$('#sheet').innerHTML=`<div class="sheet-bg"><form class="sheet" id="af"><h2 style="margin-top:0">사고 싶은 물건 담기</h2><p class="sub" style="margin-top:-4px">바로 사지 말고 여기 맡겨 두세요. 정한 기간이 지나면 다시 물어볼게요.</p>
<label class="f"><span>물건 이름</span><input type="text" name="name" maxlength="40" required placeholder="예) 가죽 크로스백"></label>
<label class="f"><span>가격 (원)</span><input type="number" name="price" min="0" step="100" required inputmode="numeric" placeholder="59000"></label>
<span class="lab">종류</span><div class="chips" data-g="cat">${CATS.map(c=>`<button type="button" class="chip ${c===st.cat?'on':''}" data-v="${c}">${c}</button>`).join('')}</div>
<span class="lab" style="margin-top:14px">왜 사고 싶어요?</span><div class="chips" data-g="mood">${MOODS.map(c=>`<button type="button" class="chip ${c===st.mood?'on':''}" data-v="${c}">${c}</button>`).join('')}</div>
<label class="f" style="margin-top:14px"><span>지금 마음 한 줄 (선택)</span><textarea name="why" maxlength="80" placeholder="예) 오늘 회의가 길어서 지침"></textarea></label>
<span class="lab">얼마나 기다릴까요?</span><div class="chips" data-g="wait">${[1,3,7].map(c=>`<button type="button" class="chip ${c===st.wait?'on':''}" data-v="${c}">${c}일</button>`).join('')}</div>
<div class="row" style="margin-top:18px"><button type="button" class="btn grow" id="cx">닫기</button><button type="submit" class="btn plum grow">보관함에 넣기</button></div></form></div>`;
const f=$('#af');f.onclick=e=>{const c=e.target.closest('.chip');if(c){const g=c.parentElement.dataset.g;st[g]=g==='wait'?+c.dataset.v:c.dataset.v;$$('.chip',c.parentElement).forEach(x=>x.classList.toggle('on',x===c))}if(e.target.id==='cx')$('#sheet').innerHTML=''};
$('.sheet-bg').addEventListener('click',e=>{if(e.target.classList.contains('sheet-bg'))$('#sheet').innerHTML=''});
f.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));items.unshift({id:'i'+Date.now(),name:d.name.trim(),price:Math.max(0,+d.price||0),cat:st.cat,mood:st.mood,why:d.why.trim(),wait:st.wait,added:Date.now(),status:'wait'});save();$('#sheet').innerHTML='';tab='wait';render();toast(`${st.wait}일 뒤에 다시 물어볼게요`)}}

document.addEventListener('click',e=>{if(e.target.id==='gset'){openGoal();return}
const t=e.target.closest('.tab');if(t){tab=t.dataset.t;render();return}
const sw=e.target.closest('[data-skipwait]');if(sw){const it=items.find(i=>i.id===sw.dataset.skipwait);it.added=Date.now()-it.wait*DAY;save();tab='decide';render();toast('결정할 시간으로 옮겼어요');return}
const d=e.target.closest('[data-d]');if(d){const it=items.find(i=>i.id===d.dataset.id);it.status=d.dataset.d;it.decided=Date.now();save();render();if(it.status==='skip')celebrate(it);else toast('3일 고민하고 산 거니까 잘 쓰세요');return}
const del=e.target.closest('[data-del]');if(del){items=items.filter(i=>i.id!==del.dataset.del);save();render()}});
$('#add').onclick=openAdd;
$('#reset').onclick=()=>{items=sample();save();tab='decide';render();toast('예시 데이터로 되돌렸어요')};

let nick='';try{nick=localStorage.getItem('salkka-nick')||''}catch(e){}
function showEntry(){$('#entry').hidden=false;$('#add').hidden=true;$('#enick').value=''}
function enter(n,demo){nick=n;try{localStorage.setItem('salkka-nick',n)}catch(e){}
load(n,demo);if(demo){items=sample();save()}tab=items.some(ready)?'decide':'wait';$('#entry').hidden=true;$('#add').hidden=false;$('#hello').textContent=n+'님';window.scrollTo(0,0);render();toast(n+'님, 반가워요')}
$('#ef').onsubmit=e=>{e.preventDefault();const n=$('#enick').value.trim();if(n)enter(n)};
$('#eguest').onclick=()=>enter('둘러보는 분',true);
$('#logout').onclick=()=>{nick='';try{localStorage.removeItem('salkka-nick')}catch(e){}showEntry()};
if(nick){load(nick,nick==='둘러보는 분');$('#hello').textContent=nick+'님'}else showEntry();
render();setInterval(render,60000);
})();
