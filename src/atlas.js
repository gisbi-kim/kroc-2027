const defaultFocus='TP1-32';
let atlasID=defaultFocus,atlasAuthors=false,atlasObserver;
const atlasExtent=[0,1].map(axis=>2*Math.max(...Object.values(atlasData).map(row=>Math.abs(row[axis]))));
const markerNames=['포스터','일반 구두','우수논문 후보'];
const markerType=p=>p.kind==='포스터'?0:['TA1','TA2'].includes(p.s)?2:1;
const atlasView={zoom:1,x:0,y:0,query:'',field:-1,shape:-1,listTop:0,showRanks:false};
const atlasColors=['#1966d8','#078579','#dd7222','#8555d2','#c54278','#1384a2','#767b13','#744230','#636f87','#b82d39'];
function focusPaper(id){
 if(!papers.has(id))return;
 const inside=mode==='atlas';
 const keepList=inside&&atlasView.shape>=0;
 if(id===atlasID&&inside&&!activePaper){
  if(keepList)buildAtlas();else $('atlasReset').click();
  return
 }
 navigate(()=>{
  if(!inside)setMode('atlas');
  activePaper='';atlasID=id;
  if(!keepList)Object.assign(atlasView,{query:'',field:-1,shape:-1,listTop:0,showRanks:false});
  if(!inside)Object.assign(atlasView,{zoom:1,x:0,y:0});
  else if(atlasView.zoom>1){atlasView.x=atlasData[id][0];atlasView.y=atlasData[id][1]}
 },{keep:inside});
}
function buildAtlas(){
 const v=atlasView,sel=papers.get(atlasID),[sx,sy,nearest,authors]=atlasData[atlasID];
 const fields=researchFields(),fieldIndex=new Map();
 fields.forEach((f,i)=>f.codes.forEach(s=>fieldIndex.set(s,i)));
 const dots=data.map(p=>({id:p.id,p,shape:markerType(p),x:atlasData[p.id][0],y:atlasData[p.id][1],f:fieldIndex.get(p.s)}));
 const byID=new Map(dots.map(d=>[d.id,d]));
 const matchSet=new Set(),nearIDs=new Set(nearest.map(n=>n[0]));
 $('venues').innerHTML=`<div class="atlasTitle"><div><h1>논문 맵</h1>
 <p>논문 ${data.length}편 · 13개 군집 · 점을 선택하면 관련 논문과 저자를 볼 수 있습니다.</p></div>
 <div class="atlasMeta">제목 + 초록 ${fullCount}편　·　제목만 ${data.length-fullCount}편</div></div>
 <div class="atlasSplit"><section class="atlasChart">
 <div class="atlasTools"><input id="atlasQuery" type="search" placeholder="번호, 제목, 저자 검색" aria-label="지도에서 논문 찾기" value="${esc(v.query)}">
 <select id="atlasField" aria-label="강조할 분야"><option value="-1">전체 분야</option>${fields.map((f,i)=>`<option value="${i}">${esc(f.name)}</option>`).join('')}</select>
 <button id="atlasOut" aria-label="지도 축소">−</button><button id="atlasIn" aria-label="지도 확대">＋</button><button id="atlasReset">전체 보기</button></div>
 <div class="atlasSearch" id="atlasSearch"></div>
 <div class="markerKeys" role="group" aria-label="강조할 발표 유형">${markerNames.map((label,i)=>`<button data-shape="${i}"><i aria-hidden="true"></i>${label}</button>`).join('')}</div>
 <button id="jumpList" hidden></button>
 <div class="atlasPlot"><canvas id="atlasCanvas" aria-label="논문 임베딩 지도. 위 검색창에서 키보드로 논문을 선택할 수 있습니다."></canvas><div hidden id="atlasTip" class="atlasTip"></div></div>
 <div class="atlasLegend">${fields.map((f,i)=>`<button data-field="${i}"><i style="background:${atlasColors[i]}"></i>${esc(f.name)}</button>`).join('')}</div>
 <div class="atlasHint"><b id="atlasCount"></b> · 점의 색은 세션 분야, 그룹은 주제 유사도를 나타냅니다. 선은 유사 논문 5편을 연결합니다.<br>휠로 확대하고 드래그로 이동하세요. 휴대폰에서는 ＋, − 버튼을 사용하세요.</div>
 </section>
 <aside class="atlasAside">
 <div id="atlasBrowse" hidden><div class="browseHead"><strong id="browseCount" aria-live="polite"></strong><button id="clearBrowse">필터 해제</button></div>
 <div class="browseHint">제목을 누르면 지도에 위치가 표시됩니다.</div>
 <div id="browseRows" tabindex="0" aria-label="발표 유형별 논문 목록"></div></div>
 <div id="atlasDetail"><button id="backToList" hidden></button><div class="atlasMain"><div class="atlasMeta">${sel.id}　·　${markerNames[markerType(sel)]}　·　${sel.translation?'제목 + 초록':'제목만 사용'}</div>
 <h2>${esc(sel.title)}</h2><p>${esc(sel.authors)}</p>
 ${sel.brief?`<p>${sel.translation?'AI 요약':'제목 기반'} · ${esc(sel.brief)}</p>`:''}
 <div class="atlasActions"><button data-paper="${sel.id}">${sel.translation?'한영 초록 보기':'논문 정보 보기'}</button><button id="atlasLocal">주변 확대</button><button data-date="${sel.day.slice(-2)}">${when(sel)} 시간표</button></div></div>
 <div class="atlasTabs"><button id="nearPapers">유사 논문 TOP 5</button><button id="nearAuthors">관련 저자 TOP 5</button></div>
 <div id="atlasResults"></div></div></aside></div>
 <details class="atlasFoot"><summary>유사도와 지도는 어떻게 계산했나요?</summary>
 논문 제목과 학회 초록 원문을 이어 붙여 Qwen3-Embedding-0.6B로 1,024차원 벡터를 만들었습니다. 초록을 확보하지 못했거나 본문이 너무 짧은 경우 제목만 사용했습니다. 번역과 요약은 계산에 넣지 않았습니다.<br>
 순위는 원본 벡터의 코사인 유사도 순입니다. 주변 논문 12편과의 연결을 바탕으로 Leiden 알고리즘이 찾은 13개 군집을 t-SNE에 반영했습니다. 군집 사이를 넓히고 점의 겹침을 줄여 화면 거리와 순위가 다를 수 있습니다. 발표 유형, 분야와 검색은 점의 강조에만 적용하며 순위는 전체 논문에서 계산합니다.<br>
 저자는 선택한 논문의 저자명을 제외하고 각 이름의 최고 유사도 논문으로 정렬합니다. 동명이인은 구분하지 못하며 같은 점수는 프로그램 순서로 표시합니다.</details>`;
 function ranking(){
  $('nearPapers').setAttribute('aria-pressed',!atlasAuthors);$('nearAuthors').setAttribute('aria-pressed',atlasAuthors);
  const list=atlasAuthors?authors:nearest.map(([id,score])=>['',id,score]);
  $('atlasResults').innerHTML=`<p class="atlasRank">${atlasAuthors?'현재 논문 저자 제외 · 저자별 최고 코사인 유사도':'코사인 유사도 순 · 제목을 누르면 해당 논문으로 이동'}</p>`+list.map(([name,id,score],i)=>{
   const p=papers.get(id);
   return `<div class="atlasRow"><span>${i+1}</span><div><button data-focus="${id}">${esc(name||p.title)}</button>
   <small>${id} · ${esc(name?p.title:p.authors)}</small>
   <button class="readNear" data-paper="${id}">${p.translation?'한영 초록':'논문 정보 · 제목만 사용'} ↗</button></div><b>${score.toFixed(3)}</b></div>`
  }).join('');
 }
 $('nearAuthors').onclick=()=>{atlasAuthors=true;ranking()};
 $('nearPapers').onclick=()=>{atlasAuthors=false;ranking()};ranking();
 const canvas=$('atlasCanvas'),tip=$('atlasTip'),ctx=canvas.getContext('2d');
 let w,h,scale,drag,hover;
 const xy=d=>[w/2+(d.x-v.x)*scale,h/2+(d.y-v.y)*scale];
 function paint(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  const ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=w*ratio;canvas.height=h*ratio;ctx.scale(ratio,ratio);
  const fit=Math.min((w-38)/atlasExtent[0],(h-45)/atlasExtent[1]);
  scale=fit*v.zoom;
  const size=v.shape===2?1.65:v.shape===1?1.18:1;
  const radius=Math.min(7,Math.min(4.2,fit*.60)*Math.pow(v.zoom,.4)*size);
  function marker(d,r,fill,stroke,sw=1){
   const [x,y]=xy(d);
   ctx.beginPath();
   if(d.shape===1){
    ctx.moveTo(x,y-1.36*r);ctx.lineTo(x+1.19*r,y+.94*r);ctx.lineTo(x-1.19*r,y+.94*r);ctx.closePath()
   }else if(d.shape===2){
    const a=1.26*r;
    ctx.moveTo(x,y-a);ctx.lineTo(x+a,y);ctx.lineTo(x,y+a);ctx.lineTo(x-a,y);ctx.closePath()
   }else ctx.arc(x,y,.88*r,0,2*Math.PI);
   ctx.lineJoin='round';ctx.fillStyle=fill;ctx.fill();
   if(stroke){ctx.lineWidth=sw;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  for(const d of dots){
   const on=matchSet.has(d.id);
   marker(d,on?radius:radius*.65/size,on?atlasColors[d.f]+(d.shape?'ff':'d9'):'#d9e0ec',on?(d.shape===2?'#162c4d':'#ffffffcc'):null,d.shape===2?1:.55)
  }
  const origin=byID.get(sel.id);
  if(matchSet.has(sel.id)){
   for(const id of nearIDs){
    const d=byID.get(id);if(!matchSet.has(id))continue;ctx.beginPath();ctx.moveTo(...xy(origin));ctx.lineTo(...xy(d));ctx.strokeStyle='#172b52aa';ctx.lineWidth=1.5;ctx.stroke();
    marker(d,radius+2,'#fff','#142746',1.7);marker(d,radius,atlasColors[d.f]);
   }
   marker(origin,radius+6,'#152d54','#fff',2);marker(origin,radius+1,'#fff');
   const [x,y]=xy(origin);ctx.font='bold 12px Arial';const width=ctx.measureText(sel.id).width+15;
   if(x>=0&&x<=w&&y>=0&&y<=h){
    const a=Math.max(2,Math.min(x-width/2,w-width-2)),b=y<40?y+14:y-38;
    ctx.fillStyle='#152d54';ctx.fillRect(a,b,width,22);ctx.fillStyle='#fff';ctx.fillText(sel.id,a+7,b+15)
   }
  }
  if(hover)marker(hover,radius+4,atlasColors[hover.f],'white',2);
 }
 const rows=$('browseRows');
 function browse(hits){
  const enabled=v.shape>=0,listing=enabled&&!v.showRanks;
  $('atlasBrowse').hidden=!listing;
  $('atlasDetail').hidden=listing;
  $('jumpList').hidden=!listing;
  $('backToList').hidden=!enabled;
  if(!enabled){rows.replaceChildren();return}
  const label=markerNames[v.shape]+' · '+hits.length+'편';
  $('browseCount').textContent=label;
  $('backToList').textContent='← '+label+' 목록';
  $('jumpList').textContent=label+' 목록 보기 ↓';
  if(!listing)return;
  rows.innerHTML=hits.length?hits.map(({p,id,f},i)=>`<article class="atlasRow browseItem" data-item="${id}" ${id===atlasID?'aria-current="true"':''}>
   <span>${i+1}</span><div><small><b style="color:${atlasColors[f]}">${id}</b> · ${when(p)} ${time(p)} · ${esc(roomName(p.room))}</small>
   <button data-focus="${id}">${esc(p.title)}</button><small>${esc(p.authors)}</small>
   <button class="readNear" data-paper="${id}">${p.translation?'한영 초록':'논문 정보'}</button>
   <button class="readNear" data-rank="${id}">유사 논문 TOP 5 →</button></div></article>`).join(''):'<p class="atlasHint">조건에 맞는 논문이 없습니다. 검색어나 분야를 바꿔 보세요.</p>';
  rows.scrollTop=v.listTop;
 }
 rows.onscroll=()=>{if(rows.isConnected&&!$('atlasBrowse').hidden)v.listTop=rows.scrollTop};
 rows.onpointerover=e=>{
  const item=e.target.closest('[data-item]');
  if(item&&hover?.id!==item.dataset.item){hover=byID.get(item.dataset.item);paint()}
 };
 rows.onpointerleave=()=>{hover=null;paint()};
 rows.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  v.listTop=rows.scrollTop;
  if(b.dataset.rank){v.showRanks=true;atlasAuthors=false;focusPaper(b.dataset.rank)}
  else if(b.dataset.focus&&narrow.matches)canvas.scrollIntoView({block:'center'});
 };
 $('clearBrowse').onclick=()=>$('atlasReset').click();
 $('jumpList').onclick=()=>$('atlasBrowse').scrollIntoView({block:'start',behavior:'smooth'});
 $('backToList').onclick=()=>{v.showRanks=false;filter()};
 function changed(){
  v.listTop=0;v.showRanks=false;hover=null;tip.hidden=true;
  filter()
 }
 function filter(){
  const terms=v.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const hits=dots.filter(d=>(v.shape<0||v.shape===d.shape)&&(v.field<0||v.field===d.f)&&terms.every(q=>d.p.index.includes(q)));
  matchSet.clear();hits.forEach(d=>matchSet.add(d.id));
  $('atlasCount').textContent=hits.length+'편';
  document.querySelectorAll('[data-shape]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shape===v.shape));
  $('atlasField').value=String(v.field);
  document.querySelectorAll('[data-field]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.field===v.field));
  if(terms.length)hits.sort((a,b)=>Number(b.id.toLowerCase()===terms[0])-Number(a.id.toLowerCase()===terms[0])||Number(b.p.title.toLowerCase().includes(terms[0]))-Number(a.p.title.toLowerCase().includes(terms[0])));
  browse(hits);
  $('atlasSearch').innerHTML=v.shape>=0||!terms.length?'':hits.length?hits.map(d=>`<button data-focus="${d.id}"><b>${d.id}</b>　${esc(d.p.title)}</button>`).join(''):'<p class="atlasHint">검색 결과가 없습니다.</p>';
  paint()
 }
 $('atlasQuery').oninput=e=>{v.query=e.target.value;changed()};
 $('atlasQuery').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)document.querySelector('#atlasSearch button,#browseRows [data-focus]')?.click()};
 document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{v.shape=v.shape===+b.dataset.shape?-1:+b.dataset.shape;changed()});
 $('atlasField').onchange=e=>{v.field=+e.target.value;changed()};
 document.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{v.field=v.field===+b.dataset.field?-1:+b.dataset.field;changed()});
 function zoom(f,x=w/2,y=h/2){
  const before=v.zoom;v.zoom=Math.max(1,Math.min(28,before*f));
  v.x+=(x-w/2)*(1-before/v.zoom)/scale;v.y+=(y-h/2)*(1-before/v.zoom)/scale;
  if(v.zoom===1){v.x=0;v.y=0}paint()
 }
 $('atlasIn').onclick=()=>zoom(1.6);$('atlasOut').onclick=()=>zoom(1/1.6);
 $('atlasReset').onclick=()=>{Object.assign(v,{zoom:1,x:0,y:0,field:-1,shape:-1,listTop:0,showRanks:false,query:''});$('atlasQuery').value='';filter()};
 $('atlasLocal').onclick=()=>{
  v.x=sx;v.y=sy;v.zoom=1;paint();
  const span=Math.max(1,...nearest.map(([id])=>Math.hypot(atlasData[id][0]-sx,atlasData[id][1]-sy)));
  v.zoom=Math.min(18,Math.max(2,Math.min(w,h)*.39/(span*scale)));paint();
  canvas.scrollIntoView({block:'center',behavior:'smooth'})
 };
 function pick(e){
  let best,dist=e.pointerType==='touch'?18:10;
  for(const d of dots){
   if(!matchSet.has(d.id))continue;
   const [x,y]=xy(d),r=Math.hypot(x-e.offsetX,y-e.offsetY);if(r<dist){best=d;dist=r}
  }
  return best
 }
 canvas.onwheel=e=>{e.preventDefault();tip.hidden=true;hover=null;zoom(Math.exp(-e.deltaY*.0016),e.offsetX,e.offsetY)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx:v.x,cy:v.y};tip.hidden=true;hover=null};
 canvas.onpointermove=e=>{
  if(drag){v.x=drag.cx-(e.clientX-drag.x)/scale;v.y=drag.cy-(e.clientY-drag.y)/scale;paint();return}
  const d=pick(e);if(d!==hover){hover=d;paint()}
  tip.hidden=!d;if(!d)return;
  tip.textContent=d.id+' · '+markerNames[d.shape]+' · '+d.p.title+' · '+d.p.authors;
  tip.style.left=Math.min(w-tip.offsetWidth-5,e.offsetX+12)+'px';
  tip.style.top=Math.max(0,Math.min(h-tip.offsetHeight-5,e.offsetY+16))+'px';
 };
 canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){const d=pick(e);if(d){if(v.shape>=0){v.showRanks=false;const item=rows.querySelector('[data-item="'+d.id+'"]');if(item)v.listTop=Math.max(0,item.offsetTop-40)}focusPaper(d.id)}}
  drag=null
 };
 canvas.onpointercancel=()=>{drag=null};
 canvas.onpointerleave=()=>{hover=null;tip.hidden=true;paint()};
 atlasObserver?.disconnect();atlasObserver=new ResizeObserver(paint);atlasObserver.observe(canvas);filter();
}
