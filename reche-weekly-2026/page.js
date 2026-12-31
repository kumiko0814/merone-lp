'use strict';
const $=s=>document.querySelector(s), yen=n=>n.toLocaleString('ja-JP')+'円',icon=s=>'<svg class="ico" aria-hidden="true"><use href="#'+s+'"/></svg>';
const shots=raw.map(([id,name,start,end,sale,profit,rate,boxes,w,h])=>({id,name,start,end,sale,profit,rate,boxes,w,h,week:start?start/7:null,date:start?'12/'+start+'〜12/'+end:'日付記載なし'}));
const get=id=>shots.find(x=>x.id==id),members=new Map();
for(const item of shots.slice(0,70)) {
 if(!members.has(item.name))members.set(item.name,[]);
 members.get(item.name).push(item);
}
for(const rows of members.values()) rows.sort((a,b)=>(a.start||99)-(b.start||99));
const source=x=>'photos/'+x.id+'.jpg'+(x.id===76?'?v=2':''),profile=id=>members.get(get(id).name);
function face(x){
 if(x.name==='ayano*')return '';
 return '<span class="face" aria-hidden="true"><img loading="lazy" width="'+x.w+'" height="'+x.h+'" src="'+source(x)+'" style="top:'+(x.id===80?-126.67:-10)+'%"></span>'
}
function draw(x){
 return '<span class="paper" data-photo="'+x.id+'"><img alt="'+(x.boxes?x.name+'さんの週報　'+x.date+'　売上'+yen(x.sale)+'　利益'+yen(x.profit):x.name+'のグループ参加記録')+'" src="'+source(x)+'" width="'+x.w+'" height="'+x.h+'">'+(x.boxes?'<svg class="marks" viewBox="0 0 '+x.w+' '+x.h+'" aria-hidden="true">'+x.boxes.map(([l,t,r,b])=>'<rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'" rx="11" />').join('')+'</svg>':'')+'</span>'
}
function zoom(id,label){return '<button class="zoom" data-view="'+id+'">'+icon('zoom')+label+'</button>'}
const focus=[115,102,87],info={
115:[13,118,'12月7日からの1週間で28点を販売。21日からの週には、さらに17点が売れました。'],
102:[17,119,'12月7日からの週と21日からの週に、それぞれ13点ずつ販売。どちらの週も利益は3万円を超えました。'],
87:[13,118,'写真と説明文を見直して、もう一度出品。検索される回数が増え、販売につながったと振り返っています。']
};
function story(id,photoId=id){
 const x=get(id),rows=profile(id),shot=get(photoId),[date,group,caption]=info[id],sum=rows.reduce((a,x)=>a+x.profit,0);
 $('#picks').innerHTML=focus.map(k=>'<button aria-pressed="'+(id===k)+'" data-pick="'+k+'">'+face(get(k))+'<span>'+get(k).name+'<small>さん</small></span></button>').join('');
 $('#story').innerHTML='<div class="results"><div class="join"><span>11月'+date+'日　グループ参加</span>'+zoom(group,'参加記録')+'</div>'+
 '<h3>'+x.name+'さんの'+(rows.length===2?'2週分の利益合計':'1週間の利益')+'</h3><div class="total"><strong>'+sum.toLocaleString('ja-JP')+'</strong> 円</div>'+
 '<div class="weekly">'+rows.map(y=>'<button data-show="'+y.id+'" aria-pressed="'+(y.id===photoId)+'"><span><b>第'+y.week+'週</b>'+y.date+'</span><span>売上 '+yen(y.sale)+'<em>利益 '+yen(y.profit)+'</em></span>'+icon('book')+'</button>').join('')+'</div><p>'+caption+'</p></div>'+
 '<div class="source"><div class="sourceTitle"><b>'+shot.date+' の週報</b>'+zoom(shot.id,'拡大する')+'</div><button class="mini" data-view="'+shot.id+'" aria-label="週報を拡大する">'+draw(shot)+'</button></div>';
}
story(115);
$('#bird').innerHTML=face(get(117))+'つちけいさん';
let cumulative=0;
$('#steps').innerHTML=profile(117).map(x=>{
 cumulative+=x.profit;
 return '<button data-view="'+x.id+'"><span><b>第'+x.week+'週</b> '+x.date+'</span><span>利益 <b>'+yen(x.profit)+'</b></span><div class="scale"><i style="width:'+cumulative/202966*100+'%"></i></div><small>累計 '+yen(cumulative)+'</small><small>'+icon('zoom')+'週報を見る</small></button>'
}).join('');
const lines=[
[86,'他の方々のアルバムを拝見させていただいて、写真を変えたり、考えていなかった物を出品できたり、キャンペーンの学びをフル活用できた。ありがたい環境！'],
[50,'大掃除しながらでも毎日少しでも作業時間を作れた'],
[87,'写真や説明文を見直し、再出品した物に検索数が増え，販売に繋げられた。']
];
$('#quotes').innerHTML=lines.map(([id,q])=>'<article><div class="by">'+face(get(id))+get(id).name+'さん</div><blockquote>'+q+'</blockquote>'+zoom(id,'週報を読む')+'</article>').join('');
const groups=[...members.values()];
const priorities=[115,102,87,117,88,58,86,50,89];
function ranking(rows){let i=priorities.indexOf(rows[0].id);return i<0?100-rows.length:i;}
groups.sort((a,b)=>ranking(a)-ranking(b)||a[0].name.localeCompare(b[0].name,'ja'));
let filter=0,page=0;
const categories=['全員','複数の週報','第1週','第2週','第3週','日付記載なし'];
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
function list(){
 const term=norm($('#search').value);
 const arr=groups.filter(rows=>norm(rows[0].name).includes(term)&&(filter===0||filter===1&&rows.length>1||filter>=2&&rows.some(x=>filter===5?!x.week:x.week===filter-1)));
 const pages=Math.ceil(arr.length/6);
 $('#filters').innerHTML=categories.map((s,i)=>'<button data-filter="'+i+'" aria-pressed="'+(filter===i)+'">'+s+'</button>').join('');
 $('#grid').innerHTML=arr.slice(page*6,page*6+6).map(rows=>{
 let x=rows[0],view=filter<=1?rows:rows.filter(y=>filter===5?!y.week:y.week===filter-1);
 return '<button class="item" data-person="'+view[0].id+'"><span class="by">'+face(x)+'<span>'+x.name+'さん</span></span>'+view.map(y=>'<span class="pair"><small>'+y.date+'</small><strong><span>利益 </span>'+yen(y.profit)+'</strong></span>').join('')+'<span class="see">'+icon('zoom')+'週報を見る</span></button>'
 }).join('')||'<div class="empty">該当する週報がありません。<button class="textlink" data-reset>絞り込みを解除</button></div>';
 $('#pager').innerHTML=pages?'<button data-page="-1" '+(page===0?'disabled':'')+'>前へ</button><label><select aria-label="表示ページ">'+Array.from({length:pages},(_,i)=>'<option value="'+i+'" '+(page===i?'selected':'')+'>'+(i+1)+' / '+pages+' ページ</option>').join('')+'</select></label><button data-page="1" '+(page>=pages-1?'disabled':'')+'>次へ</button>':'';
}
list();
$('#search').addEventListener('input',()=>{page=0;list()});
$('#pager').onchange=e=>{page=Number(e.target.value);list();$('#grid').scrollIntoView({block:'nearest'})};

const detail=$('#detail'),viewer=$('#viewer');
function openPerson(id){
 const x=get(id),rows=profile(id),dated=rows.filter(y=>y.week),n=dated.length;
 $('#detailTitle').textContent=x.name+'さんの週報';
 $('#content').innerHTML=(n>1?'<p class="summary">報告のある'+n+'週分の利益合計 <b>'+yen(dated.reduce((s,y)=>s+y.profit,0))+'</b></p>':'')+
 rows.map(y=>'<button class="record" data-person="'+y.id+'" aria-pressed="'+(y.id===id)+'"><b>'+(y.week?'第'+y.week+'週　':'')+y.date+'</b><span>売上 '+yen(y.sale)+'</span><strong>利益 '+yen(y.profit)+'</strong>'+(y.rate?'<span>利益率 '+y.rate+'</span>':'')+'</button>').join('')+
 '<div class="sourceTitle"><b>'+x.date+'</b>'+zoom(x.id,'拡大する')+'</div><button class="original" aria-label="週報を拡大する" data-view="'+x.id+'">'+draw(x)+'</button>';
 if(!detail.open)detail.showModal();
 $('#content').scrollTop=0;
}
function show(id){
 const x=get(id);
 $('#viewTitle').textContent=x.boxes?x.name+'さん　'+x.date:'11月'+(id===118?13:17)+'日のグループ参加記録';
 $('#vtools').innerHTML='<button data-scale="1" aria-pressed="true">全幅</button><button data-scale="1.6" aria-pressed="false">1.6倍</button><button data-scale="2.3" aria-pressed="false">2.3倍</button>'+(x.boxes?'<label><input type="checkbox" id="marked" checked> 赤枠</label>':'');
 $('.scroller').innerHTML=draw(x);
 viewer.showModal();
 $('.scroller').scrollTo(0,0);
 if(x.boxes)$('#marked').onchange=e=>$('.scroller .marks').style.visibility=e.target.checked?'visible':'hidden';
}
function scale(factor){
 const sc=$('.scroller'),img=sc.querySelector('.paper'),x=get(+img.dataset.photo);
 img.style.width=factor*100+'%';
 const y=x.boxes?x.boxes[0][1]:0;
 sc.scrollTo(factor===1?0:Math.max(0,img.clientWidth*(x.boxes?.[0]?.[0]/x.w||.12)-20),Math.max(0,y*img.clientWidth/x.w-95));
 document.querySelectorAll('[data-scale]').forEach(a=>a.setAttribute('aria-pressed',+a.dataset.scale===factor));
}
function action(join){
 const word=join?'入会':'個別カウンセリング';
 $('#detailTitle').textContent=join?'入会のお申し込み':'LINEで入会のご相談';
 $('#content').innerHTML='<div class="message"><p>ご案内を受け取ったRe : cheのLINEに、<br>下の言葉を送ってください。</p><div class="word">'+word+'</div><button class="cta" id="copyWord">'+icon('copy')+'文面をコピー</button><p id="status" aria-live="polite"></p></div>';
 detail.showModal();
 $('#copyWord').onclick=async()=>{let done=false;
 try {await navigator.clipboard.writeText(word);done=true}catch(e){const r=document.createRange();r.selectNodeContents($('.word'));let s=getSelection();s.removeAllRanges();s.addRange(r);try{done=document.execCommand('copy')}catch(e){}}
 $('#status').textContent=done?'コピーしました。LINEに貼り付けて送ってね。':'上の言葉を長押ししてコピーできます。'}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(!el)return;
 const d=el.dataset;
 if('close' in d)el.closest('dialog').close();
 else if('pick' in d)story(+d.pick);
 else if('show' in d)story(profile(+d.show)[0].id,+d.show);
 else if('view' in d)show(+d.view);
 else if('person' in d)openPerson(+d.person);
 else if('scale' in d)scale(+d.scale);
 else if('filter' in d){filter=+d.filter;page=0;list()}
 else if('reset' in d){filter=0;page=0;$('#search').value='';list()}
 else if('page' in d){page+=+d.page;list();$('#grid').scrollIntoView({block:'nearest'})}
 else if('action' in d)action(d.action==='join');
});
for(const dlg of [detail,viewer])dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});

