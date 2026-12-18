const $ = (s,r=document)=>r.querySelector(s);
const icon=(id,cl="")=>`<svg aria-hidden="true" class="ic ${cl}"><use href="#i-${id}"/></svg>`;
const views = { a:'雪境旅誌', c:'集章地圖' };
const titles=['抵達仙台','藏王樹冰','松島與生日宴','草莓與休息日','鹽竈與仙台港','秋保大瀑布','仙台城跡'];
const short=['初抵仙台','藏王樹冰','松島灣','採草莓','仙台港','秋保大瀑布','仙台城跡'];
const english=['SENDAI','MOUNT ZAO','MATSUSHIMA','MATSUMORI','SHIOGAMA','AKIU FALLS','AOBA CASTLE'];
const captions=['定禪寺通的燈亮了。今晚從一頓牛舌晚餐開始。','搭上纜車，穿過整片樹冰。午後下山，漫步溫泉街。','先吃牡蠣，再搭船遊松島。晚上吃鰻魚會席，幫爸爸慶生。','在溫室裡採草莓，把下午留給自己。','早上在市場配一碗海鮮丼，下午去水族館，除夕夜逛 Outlet。','從雪林裡的瀑布走到溫泉街，帶一盒萩餅回仙台。','最後再看一眼城下的仙台，吃完午餐，搭機回家。'];
const colors=['#21487d','#bf402f','#18674f','#c93a53','#195b87','#096b70','#754039','#b23725'];
const coords=[[50,55],[18,25],[82,30],[50,25],[79,72],[16,59],[30,86],[51,37]];
const wd=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const pad=n=>String(n).padStart(2,'0');
const format=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const mins=t=>t.includes(':')?Number(t.slice(0,2))*60+Number(t.slice(3)):null;
const q=new URLSearchParams(location.search);
const testClock=q.get('now');
const formatter = new Intl.DateTimeFormat('en-CA',{
  timeZone:'Asia/Tokyo', year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
function clock(date=new Date()){
  let {year,month,day:dd,hour,minute}=Object.fromEntries(
    formatter.formatToParts(date).map(x=>[x.type,x.value])
  );
  let iso=`${year}-${month}-${dd}`,hm=hour+':'+minute;
  if(testClock && /^2027-02-0[1-7]T([01]\d|2[0-3]):[0-5]\d$/.test(testClock)){
    iso=testClock.slice(0,10);hm=testClock.slice(11);
  }
  const index=DAYS.findIndex(d=>d.date===iso);
  const left=Math.round((Date.parse(DAYS[0].date)-Date.parse(iso))/86400000);
  return {index,hm,left};
}
let now=clock();
const defaultDay=()=>now.index>=0?now.index:1;
let day=defaultDay(),view='a',alt=false,filter='',modal='',zoom=1,followToday=true;
const app=$('#app'),sheet=$('#sheet'),driver=$('#driver');
let saved=true;
const storageKeys={checks:'sendai2027-checks', stamps:'sendai2027-stamps'};
function read(type){
  try{
    const data=JSON.parse(localStorage.getItem(storageKeys[type])||'{}');
    return data&&typeof data==='object'&&!Array.isArray(data)?data:{};
  }catch{saved=false;return {}}
}
function write(type,data){
  try{localStorage.setItem(storageKeys[type],JSON.stringify(data))}
  catch{saved=false;notify('進度暫存至本次瀏覽結束。')}
}
let stamps=read('stamps'),checks=read('checks');
const checkIDs=Object.entries(LISTS).flatMap(([name,list])=>list.items.map(([id])=>name+':'+id));
const stampCount=()=>DAYS.filter((_,i)=>stamps[plan(i).k]).length;
const checked=()=>checkIDs.filter(key=>checks[key]).length;
const plan=(i=day)=>{
 const d=DAYS[i],base={...d,k:i,headline:titles[i],cap:captions[i],label:short[i]};
 if(!alt||![1,3].includes(i))return base;
 if(i===1)return {...base,k:7,title:'仙台自由日',headline:'仙台自由日',cap:'風雪備案。留在市區自由活動，晚上照原訂時間吃芹菜鍋。',label:'仙台散策',sum:'白天留在市區，18:15 前從飯店走去餐廳。',warm:1,tip:'',items:[['白天','shop','市區自由活動','備案示意，白天細節待確認'],d.items.at(-1)]};
 return {...base,k:1,title:'藏王樹冰',headline:'藏王樹冰',label:short[1],cap:captions[1],warm:3,tip:DAYS[1].tip,sum:'改在 2/4 看樹冰，先確認來回座位及纜車票。若已訂草莓，記得取消。以下為暫排時刻。',items:[...DAYS[1].items.slice(0,-1).map(it=>it[4]==='todo'?[...it.slice(0,4),'todo','待確認']:it[0]==='17:20'?[...it.slice(0,3),'返回飯店，晚餐在附近自由選擇。','opt']:it),d.items.at(-1)]};
};
const photo=d=>d.k===7?1:d.k+1;
const label=d=>d.k===7?'SENDAI':english[d.k];
// Keep the cover date and map selection in sync, including old #dN links.
function loadRoute(){
  const route=location.hash.slice(1);
  const dayMatch=/^(?:map-)?d([1-7])$/.exec(route);
  const requested=dayMatch?Number(dayMatch[1]):!route?Number(q.get('day')):0;
  followToday=!(Number.isInteger(requested)&&requested>=1&&requested<=7);
  day=followToday?defaultDay():requested-1;
  view=route==='map'||route.startsWith('map-')||(!route&&['c','map'].includes(q.get('view')))?'c':'a';
  filter='';zoom=1;
  return ({info:'kit',lists:'prep',notes:'tips',itinerary:'day',album:'album'})[route];
}
function writeRoute(){
  const u=new URL(location.href);
  u.searchParams.delete('view');u.searchParams.delete('day');
  u.hash=followToday?(view==='c'?'map':''):(view==='c'?'map-':'')+'d'+(day+1);
  history.replaceState(null,'',u);
}
function homeAction(){
  if(now.left>0)return `<button class="countdown" data-open="prep" aria-label="距離出發還有 ${now.left} 天，開啟行前清單">${icon('cal')}距出發 <strong>${now.left}</strong> 天</button>`;
  if(now.index>=0)return `<button class="countdown" data-action="today">${icon('clock')}${testClock?'模擬':day===now.index?'今天':'回今天'} ${now.hm}</button>`;
  return `<button class="countdown" data-open="album">${icon('stamp')}旅印 ${stampCount()}/7</button>`;
}
function header(){
 return `<header class="mast">
  <div class="brand">${mark}<div><strong>仙台冬旅</strong><small>SENDAI &nbsp; 2027</small></div></div>
  <nav class="switch" aria-label="行程檢視">
    <button data-view="a" aria-pressed="${view==='a'}">${icon('book')}雪境旅誌</button>
    <button data-view="c" aria-pressed="${view==='c'}">${icon('map')}集章地圖</button>
  </nav>
  <div class="tools">${homeAction()}<button class="pack" data-open="kit">${icon('bag')}隨身包</button></div>
 </header>`;
}
const swapBtn=()=>`<button class="swapBtn" data-open="swap">${icon('swap')}${alt?'備案預演中':'藏王換日預演'}</button>`;
const cta=(d=plan())=>`<button class="cta" data-open="day">${icon('list')}查看 ${d.n} 行程</button>`;
function rail(){
 const tabs=DAYS.map((_,i)=>{
   const d=plan(i),today=now.index===i;
   return `<button data-day="${i}" data-today="${today}" aria-label="2 月 ${i+1} 日 ${d.title}${today?'，今天':''}" aria-pressed="${i===day}">
     <img src="art/p${photo(d)}.webp" alt="">
     <span><small>${today?'今天':'02.'+pad(i+1)} <em>${wd[i]}</em></small><b>${d.label}</b></span>
   </button>`;
 });
 return `<nav class="film" aria-label="選擇行程日期">${tabs.join('')}</nav>`;
}
function gallery(){
 const d=plan();
 return `<main class="gallery">
 <img src="art/${photo(d)}.webp" class="panorama" alt="${d.headline}情境示意圖" fetchpriority="high">
 <div class="shade"></div>${d.k===1?'<div class="snow" aria-hidden="true"></div>':''}
 <div class="story">
 <div class="kicker">DAY ${pad(day+1)} <i></i> ${label(d)} <span> / </span> 02.${pad(day+1)} ${wd[day]}</div>
 <h1 class="${d.headline.length>4?'long':''}">${d.headline}<span class="chop" aria-hidden="true">冬旅</span></h1>
 <p>${d.cap.replace(/([。，])(?=今晚|午後|晚上|把下午|下午去|帶一盒|吃完|留在)/,'$1<br class="captionBreak">')}</p>
 <div class="calls">${cta(d)}${[1,3].includes(day)||alt?swapBtn():`<button class="swapBtn" data-open="driver">${icon('taxi')}給司機看</button>`}</div>
 </div>
 <div class="reel"><div class="reelHead"><span>七日行程</span><i></i><span>FEB 01 – 07 &nbsp; / &nbsp; 2027</span></div>${rail()}</div>
 </main>`;
}
function mapPage(){
 const d=plan(), k=d.k,ink=colors[k], stamp=stamps[k];
 return `<main class="atlas">
 <section class="mapWrap">
 <div class="mapframe"><div class="maparea"><div class="mapinner">
 <img alt="仙台、藏王、松島與周邊景點的手繪示意圖，不按比例" class="atlasimg" draggable="false" src="art/atlas.webp">
 ${DAYS.map((x,i)=>{let p=plan(i), [x1,y1]=coords[p.k];return `<button class="pin" aria-label="${p.n} ${p.label}" aria-pressed="${day===i}" style="left:${x1}%;top:${y1}%" data-day="${i}"><b>${stamps[p.k]?icon('check'):i+1}</b>${p.label}</button>`}).join('')}
 </div></div></div>
 <div class="maptools"><span>${icon('map')}景點示意圖<span class="mapnote">・ 點選地標看行程</span></span><div><button data-zoom="-1" aria-label="縮小地圖" ${zoom===1?'disabled':''}>${icon('minus')}</button><button data-zoom="0" aria-label="檢視全圖">${icon('fit')}</button><button data-zoom="1" aria-label="放大地圖" ${zoom===2.5?'disabled':''}>${icon('plus')}</button></div></div>
 </section>
 <section class="passport" style="--inkstamp:${ink}">
 <div class="passhead"><b>${alt?'<button class="altTitle" data-open="swap">備案預演中</button>':'東北旅印帳'}</b><button data-open="album">${icon('stamp')}我的旅印 ${stampCount()}/7</button></div>
 <div class="passbody">
 <div class="passdata"><div class="pdate">2027.02.${pad(day+1)}　${wd[day]}</div>
 <h1>${d.headline}</h1><div class="pcaps">${label(d)}</div></div>
 <button class="stamper ${stamp?'stamped':''}" data-action="stamp" aria-pressed="${!!stamp}" aria-label="${stamp?'查看旅印':'蓋下旅印'}">${seal(k,day)}<b>${stamp?'已蓋章':'點我蓋章'}</b></button>
 </div>
 <p>${d.sum}</p>
 <div class="shortlist">${d.items.filter(x=>x[4]!=='opt').filter((x,i,a)=>i===0||i===Math.floor(a.length/2)||i===a.length-1).map(it=>`<div><time>${it[0]}</time>${it[2]}</div>`).join('')}</div>
 ${cta(d)}
 <div class="collection">${DAYS.map((x,i)=>{let p=plan(i);return `<button data-day="${i}" aria-label="${p.n} ${p.headline}" aria-pressed="${day===i}" style="color:${colors[p.k]}">${stamps[p.k]?seal(p.k,i):'<b>'+p.n+'</b>'}</button>`}).join('')}</div>
 </section>
 </main>`;
}
const sheetNames={day:'當日行程',kit:'旅行隨身包',driver:'給司機看',prep:'出發前準備',swap:'藏王換日預演',album:'我的旅印',tips:'旅途備忘'};
const hLink=(type,name,ico,sub='')=>`<button class="lineBtn" data-open="${type}">${icon(ico)}<b>${name}</b><small>${sub}</small></button>`;
const maplink=k=>`<a class="soft" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DRV[k].ja+' '+DRV[k].sub.split('（')[0])}" target="_blank" rel="noopener">${icon('pin')}開地圖</a>`;
function kit(){
 return `<div class="hotelCard"><div class="kicker">SENDAI　/　02.01 – 02.07</div><h3>御宿 野乃仙台</h3>
 <p>天然温泉 杜都の湯，六晚都住這裡。廣瀨通站東 2 出口旁，從 JR 仙台站西口步行約 12 分鐘。15:00 入住，11:00 退房。頂樓有溫泉，晚上有免費宵夜拉麵。</p>
 <div class="acts"><button class="cta" data-drv="hotel">${icon('taxi')}給司機看</button>${maplink('hotel')}<a class="soft" href="tel:+81222165489">${icon('tel')}電話</a></div></div>
 <div class="passes">${[['2/1','BR118','TPE','SDJ','10:15','14:25'],['2/7','BR117','SDJ','TPE','16:15','19:30']].map(([n,f,a,b,t,r])=>`<div><label>${n}　長榮 ${f}</label><div class="flights"><b>${a}<small>${t}</small></b>${icon('fly')}<b>${b}<small>${r}</small></b></div></div>`).join('')}</div>
 <small class="footnote">桃園機場第二航廈，航班時間均為當地時間。</small>
 ${hLink('driver','日文地址卡','card','4 個地點')}${hLink('prep','出發前準備','bag',checked()+' / '+checkIDs.length)}${hLink('swap','藏王換日預演','swap',alt?'預演中':'2/2 與 2/4')}${hLink('tips','旅途備忘','book','6 則')}${hLink('day',plan().n+' 行程','list',plan().headline)}
 <button class="cta shareTrip" data-action="share">${icon('share')}${alt?'分享原行程':'分享 '+plan().n+' '+views[view]}</button><p role="status" class="shareFeedback"></p>
 <p class="footnote">行程更新於 2026/12/19。車次、預訂及營業時間請在出發前再確認。情境圖與集章地圖為 AI 繪製，實際位置請開啟地圖查詢。</p>`;
}
// Taiwan gathering time precedes JST by one hour. All other event starts are in Japan.
function itemTime(item){
 const t=mins(item[0]);
 if(t===null)return null;
 return t+(day===0&&item[0]==='07:45'?60:0);
}
function liveItem(){
 if(day!==now.index||(alt&&(day===1||day===3)))return null;
 const items=plan().items.filter(it=>it[4]!=='opt'&&itemTime(it)!==null);
 const previous=items.filter(it=>itemTime(it)<=mins(now.hm)).at(-1);
 if(!items.length)return null;
 const label=!previous?'稍後集合':previous===items.at(-1)?'最後一站':'目前行程';
 return {item:previous||items[0],label};
}
function fullDay(){
 const d=plan(),live=liveItem();
 const warmth=['','一般保暖','風大偏冷','全程最冷'][d.warm];
 return `<div class="daySheet">
 <div class="daybanner" style="background-image:linear-gradient(90deg,#0b2037e6,transparent),url(art/${photo(d)}.webp)">
   <small>DAY ${pad(day+1)}　·　${d.n} 週${d.wd} ${d.badge||''}</small>
   <h3>${d.title}</h3>
   <div class="warm"><span>${icon('flake').repeat(d.warm)} ${warmth}</span></div>
 </div>
 <div class="miniDays">${DAYS.map((x,i)=>`<button data-pick="${i}" data-today="${now.index===i}" aria-pressed="${day===i}">${x.n}</button>`).join('')}</div>
 <p>${d.sum}</p>
 ${day===0||day===6?'<p class="footnote">集合與航班時間以所在地為準。日本比台灣快一小時。</p>':''}
 ${live?`<button class="jumpTime" data-action="jump">${icon('clock')}<span><strong>${live.label}</strong>${live.item[0]}　${live.item[2]}</span></button>`:''}
 ${day===1||day===3||alt?swapBtn():''}
 <div class="filters">${[['','全部'],['ride','交通'],['eat','吃什麼']].map(([f,name])=>`<button data-filter="${f}" aria-pressed="${f===filter}">${name}</button>`).join('')}</div>
 <div class="journey">${dayRows()}</div>
 ${d.tip?`<div class="tip">${d.tip}</div>`:''}</div>`;
}
function dayRows(){
 const d=plan(),live=liveItem();
 const rows=d.items.filter(it=>!filter||(filter==='ride'?(MOVE.has(it[1])||it[1]==='boat'||it[2].includes('搭纜車')):it[1]==='eat'));
 return rows.map(it=>{
   const [t,cat,title,n,kind,tag,drv]=it;
   const booking=kind==='todo'&&!(alt&&(day===1||day===3)) ? (day===1?(cat==='bus'?'zao-bus':'zao-rope'):day===2?'oyster':day===3?'strawberry':'') : '';
   const marked=booking&&checks['reserve:'+booking];
   const active=it===live?.item;
   return `<article class="detail${active?' active':''}"${active?' aria-current="step"':''}>
     <time>${t}</time><span class="dot">${icon(title.includes('搭纜車')?'gondola':cat)}</span>
     <div><strong>${title}</strong>
       ${active?`<span class="flag live">${live.label}</span>`:''}
       ${tag||kind==='opt'?`<span class="flag ${marked?'ok':kind}">${marked?'本機已勾選':tag||'可選'}</span>`:''}
       ${n?`<p>${n}</p>`:''}
       ${booking?`<div class="acts"><button class="soft" data-open="prep">${icon('list')}預約清單</button></div>`:''}
       ${drv?`<div class="acts"><button class="soft" data-drv="${drv}">${icon('taxi')}給司機看</button>${maplink(drv)}</div>`:''}
     </div></article>`;
 }).join('')||'<p>備案尚未安排這類行程。</p>';
}
function applyFilter(f){
 filter=f;
 for(const t of document.querySelectorAll('[data-filter]'))t.setAttribute('aria-pressed',t.dataset.filter===filter);
 $('.journey').innerHTML=dayRows();
}
function swap(){
 return `<p class="intro">先確認 2/4 來回各有四席，再處理原票。巴士線上刷卡後需退票重訂，纜車網路票除停駛外原則上不退款。此處只預演行程，不更動訂位。</p><div class="changes">
 ${[['2/2・週二','藏王樹冰、溫泉街散步','農場週二休，白天在仙台市區自由活動。','18:30 蔵の庄 総本店，維持原訂。'],['2/4・週四','松森農場、自由活動','改去藏王。若已預約草莓，最晚 2/4 日本時間 08:00 前取消。','晚餐仍在飯店附近，免預約。']].map(([n,a,b,c])=>`<article><h3>${n}</h3><small>原行程</small><p>${a}</p><small>強風備案</small><p>${b}</p><p class="keep">${icon('eat')}${c}</p></article>`).join('')}</div>
 <button class="cta full" data-action="swap">${icon('swap')}${alt?'恢復原行程':'套用備案並查看 2/2'}</button>`;}
function checklist(){
 return `<div class="progress"><strong id="tally">${checked()} / ${checkIDs.length}</strong><progress value="${checked()}" max="${checkIDs.length}"></progress></div>
 <small class="footnote">${saved?'勾選進度只存在此瀏覽器，勾選不會送出預約。':'此瀏覽器目前只能暫存進度。'}</small>
 ${Object.entries(LISTS).map(([k,list])=>`<h3 class="sechead">${list.title}</h3>${list.items.map(([id,title,sub,url])=>`<div class="prepItem"><label class="checkrow"><input type="checkbox" data-box="${k+':'+id}" ${checks[k+':'+id]?'checked':''}><span><strong>${title}</strong><small>${sub}</small></span></label>${url?`<a class="bookingLink" href="${url}" target="_blank" rel="noopener noreferrer">${id==='strawberry'?'農場預約系統':id==='oyster'?'餐廳官網訂位':id==='zao-bus'?'巴士班次與訂票':'纜車票務資訊'} ↗</a>`:''}</div>`).join('')}`).join('')}`;
}
function album(){
 return `<p class="intro">已收集 ${stampCount()} / 7 枚，${saved?'儲存在此瀏覽器。':'本次暫存。'}點選一枚旅印可回到景點。</p><div class="album">${DAYS.map((x,i)=>{const d=plan(i);return `<div style="color:${colors[d.k]}"><button data-place="${i}" class="${stamps[d.k]?'':'unstamped'}">${seal(d.k,i)}<b>${d.label}</b></button>${stamps[d.k]?`<button class="undo" data-remove="${d.k}">撤銷蓋章</button>`:''}</div>`}).join('')}</div>`;
}
function drvList(){return Object.entries(DRV).map(([k,d])=>`<button class="lineBtn" data-drv="${k}">${icon('taxi')}<b>${d.zh}</b></button>`).join('')}
function tips(){
 const notes=[["天氣","仙台白天約 5°C、早晚 0°C 上下；藏王山頂常低於 -10°C 而且風大。松島、秋保的步道可能結冰，防滑的鞋比厚外套更重要。"],["藏王看天氣","1/29 起查看山區預報。若 2/2 天候不佳，先確認 2/4 車票與纜車，再決定是否換日。2/2 晚餐不變。"],["帶現金","藏王山頂餐廳、鹽竈市場攤位、松島烤牡蠣小屋只收現金，2/1 晚餐也可能不能刷卡。"],["購物","現在是先付含稅價、出境時退稅。消耗品免特殊封袋，食品和化妝品請勿在日本消耗。同筆商品缺一件可能整筆無法退款。2/7 到機場一樓完成免稅確認，再到二樓託運。"],["分開行動","2/4 下午和 2/6 傍晚可能各自活動。每個人的手機都要能上網，並記得飯店名稱。"],["行動電源","每人最多兩個，隨身攜帶，不能託運或放上方行李櫃。機上禁止使用或充電。"]];
 return '<p class="footnote">四個人，七天六夜。出發前請一起確認。</p>'+notes.map(([t,n])=>`<section class="memo"><h3>${t}</h3><p>${n}</p></section>`).join('');
}
const contents={kit,day:fullDay,driver:drvList,prep:checklist,swap,album,tips};
let historySheets=[];
function show(type,remember=true,retain=false){
 if(!sheet.open){historySheets=[];filter=''}
 else if(remember&&type!==modal)historySheets.push(modal);
 const scroll=sheet.scrollTop;
 modal=type;
 sheet.innerHTML=`<div class="sheetbar">${historySheets.length?'<button class="return" data-action="back">返回</button>':''}<h2 id="sheetTitle">${sheetNames[type]}</h2><button aria-label="關閉" class="x" data-action="close">${icon('close')}</button></div><div class="sheetbody">${contents[type]()}</div>`;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=retain?scroll:0;
 if(!retain) $('.x',sheet).focus({preventScroll:true});
}
function showDriver(k){
 const d=DRV[k];driver.innerHTML=`<div class="showtop">${icon('taxi')}請把畫面給司機看</div><div lang="ja"><p>ここまでお願いします。</p><h2 id="driverTitle">${d.ja}</h2><strong>${d.sub}</strong></div><p>${d.zh}</p><button class="cta full" data-action="closeDriver">關閉</button>`;
 driver.showModal();
}
let toastTimer;
function notify(text){const el=$('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2500)}
function placeMap(scroll){
 const m=$('.maparea');if(!m)return;
 const holder=$('.mapinner');holder.style.width=zoom*100+'%';m.classList.toggle('magnified',zoom>1);
 if(scroll){m.scrollLeft=scroll[0];m.scrollTop=scroll[1]}else if(zoom!==1){
 let [x,y]=coords[plan().k];m.scrollLeft=m.scrollWidth*x/100-m.clientWidth/2;m.scrollTop=m.scrollHeight*y/100-m.clientHeight/2;}
}
function render(sc){
 document.body.className=view+(alt?' alternate':'');
 document.querySelector('meta[name=theme-color]').content=view==='a'?'#162b40':'#f9f3e6';
 app.innerHTML=header()+(view==='a'?gallery():mapPage());
 if(view==='c')placeMap(sc);
 document.title=views[view]+'｜仙台冬旅・'+plan().n;
}
function changeDay(i,keep=false,sc){
 const scroll=window.scrollY;
 followToday=false;
 day=(i+7)%7;filter='';
 render(sc);writeRoute();
 if(!keep)window.scrollTo(0,view==='c'&&sc?scroll:0);
}
function updateClock(){
 const next=clock();
 if(next.hm===now.hm&&next.left===now.left)return;
 const changed=now.index!==next.index;
 now=next;
 if(changed&&followToday&&!sheet.open&&!driver.open){
   day=defaultDay();render();
 }else{
   $('.countdown').outerHTML=homeAction();
   if(sheet.open&&modal==='day'&&!driver.open&&day===now.index){
     const live=liveItem(),button=$('.jumpTime');
     if(live&&button&&!button.innerText.includes(live.item[0]))show('day',false,true);
   }
 }
}
function openLocation(){
 if(driver.open)driver.close();
 if(sheet.open)sheet.close();
 const section=loadRoute();
 render();
 window.scrollTo(0,0);
 if(typeof section==='string')show(section);
}
async function shareTrip(){
 const status=$('.shareFeedback');
 const link=new URL(location.href);
 link.search='';
 link.hash=alt?'':(view==='c'?'map-':'')+'d'+(day+1);
 const url=link.href;
 try{
   if(navigator.share){
     await navigator.share({title:'仙台冬旅 2027',url});
   }else{
     await navigator.clipboard.writeText(url);
     status.textContent='已複製行程網址。';
   }
 }catch(error){
   if(error.name!=='AbortError')status.textContent=url;
 }
}
document.addEventListener('change',e=>{
 const id=e.target.dataset.box;if(!id)return;
 checks[id]=e.target.checked;write('checks',checks);$('#tally').textContent=checked()+' / '+checkIDs.length;$('progress').value=checked();$('.progress').classList.toggle('complete',checked()===checkIDs.length);
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.view){
   sheet.close();view=d.view;zoom=1;render();writeRoute();window.scrollTo(0,0);
 }
 if('day'in d){const m=$('.maparea');changeDay(+d.day,false,m&&b.classList.contains('pin')?[m.scrollLeft,m.scrollTop]:undefined)}
 if(d.open)show(d.open);
 if(d.drv)showDriver(d.drv);
 if('pick'in d){const keepFilter=filter;changeDay(+d.pick,true);filter=keepFilter;show('day',false)}
 if('place'in d){sheet.close();view='c';changeDay(+d.place)}
 if('zoom'in d){zoom=+d.zoom===0?1:Math.min(2.5,Math.max(1,zoom+.5*Number(d.zoom)));placeMap();$('[data-zoom="-1"]').disabled=zoom===1;$('[data-zoom="1"]').disabled=zoom===2.5}
 if('remove'in d){delete stamps[d.remove];write('stamps',stamps);render();show('album',false,true)}
 if('filter'in d)applyFilter(d.filter);
 switch(d.action){
 case 'close':sheet.close();break;
 case 'closeDriver':driver.close();break;
 case 'back':show(historySheets.pop(),false);break;
 case 'swap':alt=!alt;zoom=1;sheet.close();changeDay(1);show('day');break;
 case 'today':
   followToday=true;day=now.index;zoom=1;render();writeRoute();show('day');
   break;
 case 'share':shareTrip();break;
 case 'jump':
   applyFilter('');
   $('.detail.active')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
   break;
 case 'stamp':{const {k,label}=plan();if(stamps[k]){show('album');break}stamps[k]=true;const map=$('.maparea');render([map.scrollLeft,map.scrollTop]);$('.stamper').classList.add('fresh');notify('已收集「'+label+'」旅印　'+stampCount()+' / 7');write('stamps',stamps);break}
 }
 if(e.detail===0&&!b.isConnected){let key=Object.keys(d)[0];const target=(sheet.open?sheet:app).querySelector('[data-'+key+'="'+d[key]+'"]');target?.focus({preventScroll:true})}
});
for(const dialog of [sheet,driver]){
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dialog.close()});
}
// Zoomed maps support mouse drag as well as touch scrolling.
let pan=null;
app.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||zoom===1||e.button!==0||!e.target.closest('.mapinner')||e.target.closest('button'))return;
 const area=$('.maparea');area.setPointerCapture(e.pointerId);
 pan={area,x:area.scrollLeft+e.clientX,y:area.scrollTop+e.clientY};
});
app.addEventListener('pointermove',e=>{
 if(!pan)return;pan.area.scrollLeft=pan.x-e.clientX;pan.area.scrollTop=pan.y-e.clientY;
});
app.addEventListener('lostpointercapture',()=>pan=null);
let startTouch;
app.addEventListener('touchstart',e=>{startTouch=view==='a'&&e.touches.length===1&&!e.target.closest('button,.mast')?e.touches[0]:null},{passive:true});
app.addEventListener('touchend',e=>{
 if(!startTouch||view!=='a')return;const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY;
 if(Math.abs(dx)>54&&Math.abs(dx)>1.6*Math.abs(dy))changeDay(day+(dx>0?-1:1));startTouch=null
},{passive:true});
document.addEventListener('keydown',e=>{if(sheet.open||driver.open||e.target.matches('input')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changeDay(day+(e.key==='ArrowLeft'?-1:1));$('[data-day="'+day+'"]')?.focus({preventScroll:true})}
});
window.addEventListener('hashchange',openLocation);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock()});
if(!testClock)setInterval(updateClock,15000);
openLocation();
