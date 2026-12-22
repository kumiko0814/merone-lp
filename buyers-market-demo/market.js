"use strict";
/* ---------- 前提の数字 ---------- */
// 計画書どおりの初期値（単位：円）。「仮置き」と書いたものは計画書で未確定のため置いた値。
const PLAN = {own:5, sm:5, churn:5, price:5000, qty:200, st:100, fixed:50000, rate:20, share:15};
const ASSUME = {reward:10, opsCost:150, chFee:10, ship:450, overhead:2000000, bearer:"supplier", perMember:50, tax:30};
const TRADE_FEE = 5; // 会員どうし・買い取りの成約手数料（買い手・出品者それぞれ、仮置き）

const CATS = ["レディース服","メンズ服","キッズ・ベビー服","バッグ","靴","アクセサリー・小物","古着まとめ","ブランド品","雑貨・食器"];
const PREFS = ["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];

const BASE_LOTS = [
  {id:"L01",kind:"consign",cat:"レディース服",title:"春夏ブラウス・カットソー",from:"レディースアパレル A社（東京）",via:"Merone 直接",qty:200,left:140,price:4800,state:"新品・タグ付き",conds:["ブランドタグはそのまま","値下げは3,800円まで","販売期間 60日"],unsold:"供給元へ返却"},
  {id:"L02",kind:"consign",cat:"キッズ・ベビー服",title:"キッズ アウター 120〜140cm",from:"子ども服メーカー B社（大阪）",via:"提携先の紹介（想定）",qty:300,left:300,price:3900,state:"新品・昨季もの",conds:["ブランドタグは切って販売","値下げは2,900円まで","販売期間 90日"],unsold:"会員向けにまとめ売り"},
  {id:"L03",kind:"consign",cat:"メンズ服",title:"デニムパンツ 28〜34インチ",from:"メンズカジュアル C社（岡山）",via:"Merone 直接",qty:180,left:95,price:6500,state:"新品・タグ付き",conds:["ブランドタグはそのまま","値下げは5,200円まで","販売期間 60日"],unsold:"供給元へ返却"},
  {id:"L04",kind:"consign",cat:"バッグ",title:"合皮トートバッグ 3色",from:"バッグメーカー D社（東京）",via:"提携先の紹介（想定）",qty:150,left:60,price:5500,state:"新品・箱なし",conds:["ブランドタグはそのまま","値下げは4,400円まで","販売期間 45日"],unsold:"Merone が買い取り"},
  {id:"L05",kind:"consign",cat:"靴",title:"レディース パンプス 22.5〜24.5cm",from:"靴メーカー E社（兵庫）",via:"Merone 直接",qty:120,left:120,price:4500,state:"新品・箱付き",conds:["箱付きで発送","値下げは3,600円まで","販売期間 60日"],unsold:"供給元へ返却"},
  {id:"L06",kind:"consign",cat:"レディース服",title:"ニット・カーディガン（昨秋冬）",from:"レディースアパレル F社（愛知）",via:"Merone 直接",qty:260,left:139,price:5200,state:"新品・タグ付き",conds:["ブランドタグは切って販売","値下げは4,000円まで","販売期間 90日"],unsold:"会員向けにまとめ売り"},
  {id:"B01",kind:"buy",cat:"レディース服",title:"レディース トップス 30着セット",from:"委託期間を終えた在庫（Merone 出品）",via:"買い取り",qty:1,left:1,price:18000,units:30,state:"新品・タグなし",conds:["1着あたり 600円","販路の指定なし","返品不可"]},
  {id:"B02",kind:"buy",cat:"キッズ・ベビー服",title:"キッズ 夏物 50着セット",from:"委託期間を終えた在庫（Merone 出品）",via:"買い取り",qty:1,left:1,price:22500,units:50,state:"新品・タグなし",conds:["1着あたり 450円","販路の指定なし","返品不可"]},
  {id:"M01",kind:"member",cat:"古着まとめ",title:"古着 レディース 20着（春物中心）",from:"会員 M-0412（神奈川）",via:"会員の出品",qty:1,left:1,price:24000,units:20,state:"中古・目立つ傷なし",conds:["1着あたり 1,200円","真贋は出品者が確認ずみ","返品は到着後3日以内"]},
  {id:"M02",kind:"member",cat:"雑貨・食器",title:"ブランド食器・雑貨 12点",from:"会員 M-1087（福岡）",via:"会員の出品",qty:1,left:1,price:15000,units:12,state:"中古・箱なし",conds:["1点あたり 1,250円","割れ・欠けなし","返品は到着後3日以内"]},
  {id:"M03",kind:"member",cat:"ブランド品",title:"ブランドバッグ 5点セット",from:"会員 M-0230（東京）",via:"会員の出品",qty:1,left:1,price:98000,units:5,state:"中古・使用感あり",conds:["1点あたり 19,600円","真贋は出品者が確認ずみ","返品は到着後3日以内"]}
];
const SUPPLIER_SAMPLE = [
  {title:"春夏ブラウス・カットソー",qty:200,sold:148,avg:4620,days:11,status:"販売中"},
  {title:"ニット・カーディガン（昨秋冬）",qty:260,sold:121,avg:5050,days:16,status:"販売中"},
  {title:"合皮トートバッグ 3色",qty:150,sold:150,avg:5380,days:9,status:"完了"}
];

/* ---------- 既存サービスとの違い（調査にもとづく） ---------- */
const RIVALS = /*RIVALS_START*/[{"name": "SMASELL（協業を想定）", "who": "出店は事業者。買い手は個人も無料で登録でき、古物商の要件はない", "how": "出品・委託・一括買取。取引手数料は約20%", "gap": "買い手の審査や育成はしない。売り切りの約束はない"}, {"name": "NETSEA", "who": "メーカー・問屋 → 法人・個人事業主", "how": "買い切りの卸。出展は月25,000円＋成約の8.5〜10.5%", "gap": "販売の成果は保証しないと資料に明記。預かって売ることはしない"}, {"name": "スーパーデリバリー", "who": "メーカー → 事業者のみ（個人は利用不可）", "how": "買い切りの卸。出展は販売額の10〜15%", "gap": "定番品の卸が中心で、余剰在庫の処分に特化していない"}, {"name": "orosy・goooods", "who": "ブランド → 審査を通った小売店", "how": "買い切りの卸。ブランド側の手数料は10〜15%", "gap": "値引きして売り切る在庫は扱わない"}, {"name": "在庫の買取会社（shoichi・Rename・ReValue など）", "who": "企業の在庫 → 運営会社が買い取る・預かる", "how": "一括買取が中心。売る場所は運営会社の販路", "gap": "供給元が価格と売り先を決められない"}, {"name": "業者向けブランドオークション（スターバイヤーズ・オークネット・エコリング など）", "who": "古物商許可を持つ事業者（審査あり）", "how": "競りで買い切り。月会費や参加費がかかり、落札手数料は3〜10%", "gap": "時計・宝石・バッグが中心。販売の教育や売り先は用意しない"}, {"name": "古着の卸（ベール・ピック）", "who": "卸会社 → 個人・副業も可", "how": "買い切り。45kgで3〜6万円台、ピックは最低3万円か30点から", "gap": "買うだけで出品はできない。まとめ買いは中身を選べない"}, {"name": "Merone Buyers Market（このデモ）", "who": "供給元 → 古物商許可を確認した会員（販売を学んだ個人）", "how": "委託で預かり、会員が1点ずつ販売。固定 月5万円＋販売額の20%。会員は無料", "gap": "買い切りを前提にしない。会員から会費を取らない", "us": true}]/*RIVALS_END*/;
const RIVAL_NOTE = /*RIVAL_NOTE_START*/"各社の公開情報にもとづく整理（2026年12月調べ）。料金は変わることがあります。"/*RIVAL_NOTE_END*/;

/* ---------- 状態 ---------- */
const fresh = () => ({
  role:"buyer",
  buyer:{step:"register",verified:false,name:"山田 花子（サンプル）",permit:"301234567890",pref:"東京都",school:"在籍中",file:"",
         want:["レディース服","キッズ・ベビー服"],way:["consign"],cap:"50",sell:["古着まとめ"],filter:"all"},
  entries:[], listings:[], supplierLots:[],
  est:{cat:"レディース服",title:"",qty:200,price:5000,tagcut:false,floor:true,unsold:"供給元へ返却"},
  sim:Object.assign({},PLAN,ASSUME),
  seq:1
});
let state = fresh();
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const yen = n => Math.round(n).toLocaleString("ja-JP")+"円";
const man = n => { const m=Math.round(Math.abs(n)/10000), o=Math.floor(m/10000), r=m%10000; return (n<0&&m?"− ":"")+(o?o+"億"+(r?r.toLocaleString("ja-JP")+"万":""):m.toLocaleString("ja-JP")+"万")+"円"; };
const save = () => { try{localStorage.setItem("bm-demo-v1",JSON.stringify(state))}catch(e){} };
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast.t); toast.t=setTimeout(()=>t.classList.remove("show"),2600); }

const allLots = () => state.supplierLots.concat(BASE_LOTS, state.listings);
const lotById = id => allLots().find(l=>l.id===id);
const taken = id => state.entries.filter(e=>e.lot===id).reduce((a,e)=>a+e.qty,0);
const leftOf = l => Math.max(0,l.left - taken(l.id));
const rewardPer = l => Math.round(l.price*state.sim.reward/100);

function matchScore(l){
  const b=state.buyer; let s=38; const why=[];
  if(b.want.includes(l.cat)){s+=34;why.push(l.cat+"を選択")}
  const way = l.kind==="consign" ? "consign" : "buy";
  if(b.way.includes(way)){s+=18;why.push(way==="consign"?"委託を希望":"買い取りを希望")}
  if(l.kind==="consign" && leftOf(l)>=Number(b.cap||30)){s+=8;why.push("扱える数に合う")}
  if(l.mine) s=0;
  return {s:Math.min(s,98),why};
}


/* ---------- 写真・線画と共通部品 ---------- */
const ICON={
  id:'<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><circle cx="8" cy="10" r="2.2"/><path d="M4.8 16c.9-3.4 5.5-3.4 6.4 0M14 10h5m-5 4h3"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.5"/>',
  lock:'<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  shield:'<path d="M12 2 4 5v6c0 6 4 9 8 11 4-2 8-5 8-11V5ZM8.5 12l2.5 2.5 5-5"/>',
  photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.75"/><path d="m21 16-5-5-9.5 10"/>',
  upload:'<path d="M6 17a5 5 0 0 1-.5-10 7 7 0 0 1 13 2A4 4 0 0 1 18 17M12 21V10m-4 4 4-4 4 4"/>',
  bag:'<path d="M4 7h16l1 12q0 2-2 2H5q-2 0-2-2ZM8 10V7a4 4 0 0 1 8 0v3"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M7.5 4.5l9 5M12 12v10"/>',
  sliders:'<path d="M4 5h16M4 12h16M4 19h16"/><g fill="white"><circle cx="9" cy="5" r="2.1"/><circle cx="15" cy="12" r="2.1"/><circle cx="8" cy="19" r="2.1"/></g>',
  tag:'<path d="M3 3h9l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.4"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  rotate:'<path d="M4 6v5h5M4 11a8.5 8.5 0 1 1 2 7"/>',
  bill:'<path d="M5 2h10l4 4v16H5zM9 9h6m-6 4h6m-6 4h4"/>'
};
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
const PHOTO={L01:"blouse",L02:"coats",L03:"denim",L04:"totes",L05:"pumps",L06:"knits",B01:"tops",B02:"kids",M01:"vintage",M02:"ceramics",M03:"purses"};
const catPhotos=["blouse","denim","coats","totes","pumps","parcel","vintage","purses","ceramics"];
function photo(l,klass="thumb"){
  const name=PHOTO[l.id]||catPhotos[CATS.indexOf(l.cat)]||"parcel";
  return `<img class="${klass}" alt="" loading="lazy" src="./images/${name}.webp" width="360" height="325">`;
}
const heading=(en,jp,sub="")=>`<div class="page-title"><span class="eyebrow" lang="en">${en}</span><h1>${jp}</h1>${sub?`<p>${sub}</p>`:""}</div>`;
const fieldHead=(name,text)=>`<h2 class="field-title">${icon(name)}${text}</h2>`;
const closeX=()=>`<button type="button" class="x" data-close aria-label="閉じる">${icon("close")}</button>`;
const art={
  hanger:`<path d="M35 25a5 5 0 1 1 7 4.6c-1.7.7-2 2-2 4.3L15 48.4c-2.3 1.4-1.5 4.8 1.4 4.8h47.2c2.9 0 3.7-3.4 1.4-4.8L40 33.9"/><path d="M29 40.4c3.5 7 18.5 7 22 0M13 26h8m-4-4v8m46-10 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>`,
  bag:`<path d="m25 28-4 32h38l-4-32zM32 35V24a8 8 0 0 1 16 0v11"/><path d="M26 60l4-19m23 19-3-19M35 45c0-4 4-4 5-1 2-3 6-3 6 1 0 2-4 5-6 7-2-2-5-5-5-7Z"/><path d="M60 18h8m-4-4v8M10 37h5m-2.5-2.5v5"/>`,
  parcel:`<path d="m19 29 21-10 21 10-21 10zM19 29v23l21 11 21-11V29M40 39v24M29 24l22 10v11l-4 2-2-2v-8L25 26M25 47l8 4"/><path d="M60 10v10m-5-5h10M12 19v6m-3-3h6M68 39v5m-2.5-2.5h5"/>`
};
function illustration(key){
 return `<svg class="illustration ${key}" viewBox="0 0 80 80" aria-hidden="true"><path fill="var(--wash)" stroke="none" d="M44 5c17-2 29 16 30 33s-9 32-30 35C24 76 8 66 6 46S20 8 44 5Z"/><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${art[key]}</g></svg>`;
}
function hero(){
  return `<section class="hero">
    <img class="atelier" fetchpriority="high" src="./images/atelier.webp" width="2172" height="724" alt="">
    <div class="shell">
      <div class="intro">
        <div class="eyebrow" lang="en">Buyers Market</div>
        <h1>一着の価値を、<br><span>次の誰かへ。</span><svg class="flourish" viewBox="0 0 112 58" aria-hidden="true"><path d="M3 50C34 48 87 8 71 5 60 3 54 24 54 29 49 15 35 9 38 22 41 37 74 49 108 28"/></svg></h1>
        <p>メーカーとバイヤーをつなぐ、<br>会員制の仕入れ・出品マーケット</p>
      </div>
    </div>
  </section>`;
}

/* ---------- 画面：会員 ---------- */
const STEPS=[["register","許可証の提出","許可証"],["prefs","希望条件の設定","希望条件"],["market","案件を探す","案件一覧"],["deals","私の取引","取引"],["list","出品する","出品"]];
function stepNav(){
  const b=state.buyer;
  return `<nav class="steps" aria-label="会員の手順">${STEPS.map(([k,t,short],i)=>
    `<button type="button" data-step="${k}" aria-label="${i+1} ${t}" aria-current="${b.step===k?'step':'false'}" ${(!b.verified&&i>0)?"disabled":""}><span class="n">${i===0&&b.verified&&b.step!==k?icon("check"):i+1}</span><span class="wide">${t}</span><span class="narrow">${short}</span></button>`).join('<span class="bridge" aria-hidden="true"></span>')}</nav>`;
}
function viewRegister(){
  const b=state.buyer;
  const benefits=[
    ["hanger","委託で売る","仕入れ代なしでメーカーの在庫を預かり、売れた分の報酬を受け取れます。"],
    ["bag","まとめて仕入れる","委託期間を終えた商品や、ほかの会員の在庫をセットで購入できます。"],
    ["parcel","手元の在庫を出品する","お持ちの商品を、古物商許可を確認した会員に向けて販売できます。"]
  ];
  return `<div class="grid2 signup">
    <form class="card registration" id="regForm" novalidate>
      <div class="spread">${fieldHead("id","バイヤー会員登録")}${b.verified?'<span class="pill ok">確認済み</span>':'<span class="pill wait">未提出</span>'}</div>
      <p class="guidance">古物商許可をお持ちの方が対象です。<span class="unit">登録料・月会費は無料です。</span></p>
      <p class="demo-guide">${icon('info')}デモではサンプル情報のまま進めます。ご自身の許可証は不要です。</p>
      <div class="fields">
        <div class="field"><label for="rName">お名前・屋号</label><input type="text" id="rName" value="${esc(b.name)}" autocomplete="off"></div>
        <div class="field"><label for="rPermit">古物商許可番号<span class="normal">（12桁）</span></label><input type="text" id="rPermit" inputmode="numeric" value="${esc(b.permit)}" autocomplete="off" aria-describedby="rPermitHint rPermitErr"><span class="sr" id="rPermitHint">許可証に書かれた「第◯◯◯◯号」の数字12桁</span><span class="err" role="alert" id="rPermitErr"></span></div>
        <div class="field"><label for="rPref">許可を出した公安委員会</label><select id="rPref">${PREFS.map(p=>`<option ${p===b.pref?"selected":""}>${p}</option>`).join("")}</select></div>
        <div class="field"><label for="rSchool">スクールの受講状況</label><select id="rSchool">${["在籍中","修了","受講していない"].map(p=>`<option ${p===b.school?"selected":""}>${p}</option>`).join("")}</select></div>
        <div class="field full"><label for="rFile">許可証の写真<span class="normal">（デモでは添付不要）</span></label>
          <div class="drop">${icon("upload")}<input type="file" id="rFile" accept="image/*,.pdf" aria-describedby="fileHint"><div><b>ファイルを選択</b><span id="fileHint" class="hint">${b.file?esc(b.file):"画像またはPDF"}</span></div></div>
        </div>
      </div>
      <button class="btn primary" type="submit">${b.verified?"登録内容を更新して次へ":"許可証を提出して次へ"}</button>
      <p class="small muted">デモでは提出後すぐに確認済みになります。本番では運営が許可証の写真と番号を確認してからご利用いただけます。</p>
    </form>
    <aside class="side-info stack">
      <section class="card benefits">
        <h2>会員になるとできること</h2>
        ${benefits.map(([i,t,d])=>`<div class="benefit">${illustration(i)}<div><h3>${t}</h3><p>${d}</p></div></div>`).join("")}
      </section>
      <details class="card caution" open><summary>${icon("shield")}古物商許可証が必要な理由</summary><p>中古品も扱える方に限定することで、メーカーに安心して在庫を預けていただき、会員同士でも売買できるようにしています。</p></details>
    </aside>
  </div>`;
}

function chipSet(name,items,selected,labels){
  return `<div class="chips ${name}" data-chipset="${name}">${items.map((c,i)=>`<button type="button" class="chip" data-chip="${esc(c)}" aria-pressed="${selected.includes(c)}">${icon("check")}${esc(labels?labels[i]:c)}</button>`).join("")}</div>`;
}
function viewPrefs(){
  const b=state.buyer;
  return `${heading("My preferences","希望条件の設定","仕入れの希望に合う案件から順に表示します。条件はいつでも変更できます。")}
  <div class="grid2 prefs">
    <div class="card stack">
      ${fieldHead("bag","仕入れたいもの")}
      <div class="field"><span class="legend">品目<span class="normal">（複数選択可）</span></span>${chipSet("want",CATS,b.want)}</div>
      <div class="field"><span class="legend">仕入れ方</span>${chipSet("way",["consign","buy"],b.way,["委託で売る（元手なし）","買い取って仕入れる"])}</div>
      <div class="field"><span class="legend">1か月に扱える数</span>${chipSet("cap",["30","50","100","200"],[b.cap],["〜30着","〜50着","〜100着","100着より多い"])}</div>
    </div>
    <div class="card stack">
      ${fieldHead("tag","出品したいもの")}
      <div class="field"><span class="legend">手元にある在庫の品目<span class="normal">（任意）</span></span>${chipSet("sell",CATS,b.sell)}</div>
      <p class="note">在庫がなければ、そのままお進みください。出品はいつでもでき、成約時にのみ手数料がかかります。</p>
    </div>
  </div>
  <div class="action"><button class="btn" type="button" data-act="prefsDone">この条件で案件を見る</button></div>`;
}
function kindPill(l){
  if(l.mine) return '<span class="pill mine">あなたの出品</span>';
  return l.kind==="consign"?'<span class="pill consign">委託販売・元手なし</span>':l.kind==="buy"?'<span class="pill buy">買い取り</span>':'<span class="pill member">会員の出品</span>';
}
function lotCard(l){
  const m=matchScore(l), left=leftOf(l), mineEntry=state.entries.find(e=>e.lot===l.id);
  const facts=l.kind==="consign"?[["残り",left+"着"],["販売単価（想定）",yen(l.price)],["1着の報酬",yen(rewardPer(l))]]:[["内容",l.units+"点"],["セット価格",yen(l.price)],["1点あたり",yen(l.price/l.units)]];
  const sold=l.kind!=="consign"&&left<=0;
  return `<article class="lot ${l.mine?'mine-lot':''}">
    <div class="product">${photo(l,"lot-image")}<div class="lot-tags">${kindPill(l)}${l.isNew?'<span class="pill wait">新着</span>':""}</div></div>
    <div class="lot-body">
      <div><h2>${esc(l.title)}</h2><p class="small muted">${esc(l.from)}・${esc(l.state)}</p></div>
      <div class="facts">${facts.map(([name,val])=>`<div><span>${name}</span><b class="num">${val}</b></div>`).join("")}</div>
      <div class="conditions">${l.conds.map(c=>`<span class="cond">${esc(c)}</span>`).join("")}</div>
      <div class="foot">${l.mine?'<p class="small muted">ほかの会員に公開中</p>':`<div class="match"><span>希望との一致度 <b class="num">${m.s}%</b></span><span class="meter"><i style="width:${m.s}%"></i></span></div>
        <p class="small muted">${m.why.join("・")||"条件を広げると合いやすくなります"}</p>
        <button type="button" class="btn sub" data-open="${esc(l.id)}" ${sold&&!mineEntry?"disabled":""}>${mineEntry?"取引を見る":sold?"成約済み":"詳しく見る"}<span class="sr">　${esc(l.title)}</span></button>`}</div>
    </div>
  </article>`;
}
function viewMarket(){
  const b=state.buyer;
  const filters=[["all","すべて"],["consign","委託で売る"],["buy","買い取る"],["member","会員の出品"]];
  let lots=allLots().filter(l=>b.filter==="all"||l.kind===b.filter);
  lots=lots.map(l=>({l,s:matchScore(l).s})).sort((a,c)=>c.s-a.s).map(x=>x.l);
  return `<div class="market-head spread">
    ${heading("For you","あなたに合う案件",[b.want.length?esc(b.want.join("・")):"品目の指定なし",b.way.map(w=>w==="consign"?"委託":"買い取り").join("・")||"仕入れ方の指定なし",b.cap==="200"?"月100着より多い":"月"+esc(b.cap)+"着まで"].map((v,i)=>i?`<span class="unit">${v}</span>`:v).join(" / "))}
    <button type="button" class="btn sub" data-step="prefs">${icon("sliders")}条件を変える</button>
  </div>
  <div class="spread filters"><div class="seg" role="group" aria-label="案件の絞り込み">${filters.map(([k,t])=>`<button type="button" data-filter="${k}" aria-pressed="${b.filter===k}">${t}</button>`).join("")}</div><span class="small muted" role="status">${lots.length}件 ・ 一致度順</span></div>
  <div class="cards catalog">${lots.map(lotCard).join("")||'<p class="muted">この条件の案件はまだありません。</p>'}</div>`;
}

function entryCard(e){
  const l=lotById(e.lot); if(!l) return "";
  if(e.kind==="consign"){
    const labels=["エントリー","商品が届く","出品・販売","報酬が確定"];
    const stage = e.sold>=e.qty?4:e.sold>0?3:e.arrived?2:1;
    const reward=e.sold*e.rewardPer;
    return `<article class="card stack deal">
      <div class="row" style="justify-content:space-between"><div><span class="pill consign">委託で売る</span></div><span class="small muted">受付番号 ${e.id}</span></div>
      <div class="thumb-line">${photo(l)}<div><h3>${esc(l.title)}</h3><p class="small muted">${esc(l.from)}・${e.qty}着を担当</p></div></div>
      <div><div class="track">${labels.map((_,i)=>`<i class="${i<stage?"on":""}"></i>`).join("")}</div><div class="tracklabels">${labels.map(t=>`<span>${t}</span>`).join("")}</div></div>
      <dl class="kv"><dt>販売済み</dt><dd class="num">${e.sold} / ${e.qty}着</dd><dt>ここまでの報酬</dt><dd class="num">${yen(reward)}</dd><dt>売れ残ったとき</dt><dd>${esc(l.unsold)}</dd></dl>
      <div class="row">${!e.arrived?`<button type="button" class="btn demo" data-adv="${e.id}">デモで商品を受け取る</button>`
        : e.sold<e.qty?`<button type="button" class="btn demo" data-adv="${e.id}">デモで${Math.min(5,e.qty-e.sold)}着販売する</button>`:'<span class="pill ok">完了・報酬確定</span>'}</div>
    </article>`;
  }
  const labels=["申し込み","支払い","受け取り"]; const stage=e.stage+1;
  const fee=Math.round(l.price*TRADE_FEE/100);
  return `<article class="card stack deal">
    <div class="row" style="justify-content:space-between"><div>${l.kind==="buy"?'<span class="pill buy">買い取る</span>':'<span class="pill member">会員の出品</span>'}</div><span class="small muted">受付番号 ${e.id}</span></div>
    <div class="thumb-line">${photo(l)}<div><h3>${esc(l.title)}</h3><p class="small muted">${esc(l.from)}</p></div></div>
    <div><div class="track">${labels.map((_,i)=>`<i class="${i<stage?"on":""}"></i>`).join("")}</div><div class="tracklabels">${labels.map(t=>`<span>${t}</span>`).join("")}</div></div>
    <dl class="kv"><dt>セット価格</dt><dd class="num">${yen(l.price)}</dd><dt>成約手数料（${TRADE_FEE}%）</dt><dd class="num">${yen(fee)}</dd><dt>お支払い合計</dt><dd class="num">${yen(l.price+fee)}</dd></dl>
    <div class="row">${e.stage<2?`<button type="button" class="btn demo" data-adv="${e.id}">${e.stage===0?"デモで支払う":"デモで受け取る"}</button>`:'<span class="pill ok">受け取り完了</span>'}</div>
  </article>`;
}
function viewDeals(){
  const cons=state.entries.filter(e=>e.kind==="consign");
  const hold=cons.reduce((a,e)=>a+e.qty-e.sold,0), sold=cons.reduce((a,e)=>a+e.sold,0), reward=cons.reduce((a,e)=>a+e.sold*e.rewardPer,0);
  return `
  ${heading("My trades","私の取引")}
  <div class="grid3">
    <div class="tile key"><span>ここまでの報酬（委託）</span><b class="num">${yen(reward)}</b><small>売れた分だけ確定します</small></div>
    <div class="tile"><span>預かっている数</span><b class="num">${hold}着</b><small>月に扱える目安 ${esc(state.buyer.cap)}着</small></div>
    <div class="tile"><span>販売済み</span><b class="num">${sold}着</b><small>買い取りの取引 ${state.entries.filter(e=>e.kind!=="consign").length}件</small></div>
  </div>
  ${state.entries.length?`<div class="cards">${state.entries.slice().reverse().map(entryCard).join("")}</div>`
    :`<div class="card stack empty">${illustration("bag")}<h2>まだ取引はありません</h2><p>案件にエントリーすると、ここで進み具合を確認できます。</p><div><button type="button" class="btn" data-step="market">案件を見る</button></div></div>`}`;
}
function viewList(){
  const b=state.buyer;
  return `
  ${heading("Sell","手元の在庫を出品する",`古物商許可を確認した会員だけに公開されます。成約時の手数料は${TRADE_FEE}%です。`)}
  <div class="grid2">
    <form class="card stack" id="listForm" novalidate>
      ${fieldHead("tag","商品の情報")}
      <div class="field"><label for="lCat">品目</label><select id="lCat">${CATS.map(c=>`<option ${c===(b.sell[0]||"")?"selected":""}>${c}</option>`).join("")}</select></div>
      <div class="field"><label for="lTitle">出品の名前</label><input type="text" aria-describedby="lTitleErr" id="lTitle" placeholder="例：古着 レディース 春物 15着" autocomplete="off"><span class="err" role="alert" id="lTitleErr"></span></div>
      <div class="row"><div class="field" style="flex:1;min-width:120px"><label for="lUnits">点数</label><input type="number" id="lUnits" min="1" value="15" inputmode="numeric"></div>
        <div class="field" style="flex:1;min-width:140px"><label for="lPrice">セット価格（円）</label><input type="number" id="lPrice" min="100" step="100" value="18000" inputmode="numeric"></div></div>
      <div class="field"><label for="lState">状態</label><select id="lState"><option>新品・タグ付き</option><option>新品・タグなし</option><option selected>中古・目立つ傷なし</option><option>中古・使用感あり</option></select></div>
      <div class="row"><button class="btn" type="submit">出品する</button></div>
    </form>
    <aside class="stack">
      <div class="card flat stack">${fieldHead("box",`出品中（${state.listings.length}件）`)}
        ${state.listings.length?state.listings.map(l=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:8px"><div class="thumb-line">${photo(l)}<div><b>${esc(l.title)}</b><div class="small muted">${l.units}点・${esc(l.state)}</div></div></div><div class="num" style="text-align:right"><b style="color:var(--ink)">${yen(l.price)}</b><div class="small muted">成約時の受取 ${yen(l.price*(1-TRADE_FEE/100))}</div></div></div>`).join("")
          :`<div class="empty">${illustration("parcel")}<p>出品した商品がここに並びます。</p></div>`}
      </div>
    </aside>
  </div>`;
}

function viewBuyer(){
  const s=state.buyer.step;
  return (s==="register"?hero():"")+`<div class="shell workspace">${stepNav()}<div class="views ${s==='register'?'home':''}">${s==="register"?viewRegister():s==="prefs"?viewPrefs():s==="market"?viewMarket():s==="deals"?viewDeals():viewList()}</div></div>`;
}


/* ---------- 画面：供給元 ---------- */
function settle(sales,items,p){
  const fee=sales*p.rate/100;
  const pass = p.bearer==="supplier" ? sales*p.chFee/100 + items*p.ship : 0;
  return {fee, pass};
}
function viewSupplier(){
  const p=state.sim, e=state.est;
  const items=e.qty*p.st/100, sales=items*e.price, s=settle(sales,items,p), back=sales-s.fee-s.pass-p.fixed;
  const rows=SUPPLIER_SAMPLE.map(r=>{const sl=r.sold*r.avg, x=settle(sl,r.sold,p); return Object.assign({},r,{sales:sl,back:sl-x.fee-x.pass})});
  return `
  <div class="shell workspace views supplier">
  ${heading("For suppliers","在庫を預ける","Meroneが販売者となり、古物商許可を確認した会員と一緒に、検品から出品・販売・発送まで引き受けます。")}
  <div class="grid3">
    <div class="tile"><span>毎月の固定費</span><b class="num">${yen(p.fixed)}</b><small>1社ごと</small></div>
    <div class="tile"><span>販売手数料</span><b class="num">販売額の${p.rate}%</b><small>売れた分だけ</small></div>
    <div class="tile"><span>売れ残ったとき</span><b style="font-size:17px">返却・買い取り・会員向けまとめ売り</b><small>預けるときに選べます</small></div>
  </div>
  <div class="grid2">
    <form class="card stack" id="estForm" novalidate>
      ${fieldHead("box","預ける在庫の見積もり")}
      <div class="field"><label for="eCat">品目</label><select id="eCat">${CATS.slice(0,6).map(c=>`<option ${c===e.cat?"selected":""}>${c}</option>`).join("")}</select></div>
      <div class="field"><label for="eTitle">商品の名前</label><input type="text" id="eTitle" value="${esc(e.title)}" placeholder="例：春物ワンピース 3型" autocomplete="off"></div>
      <div class="row"><div class="field" style="flex:1;min-width:120px"><label for="eQty">点数</label><input type="number" id="eQty" min="10" step="10" value="${e.qty}" inputmode="numeric"></div>
        <div class="field" style="flex:1;min-width:140px"><label for="ePrice">想定の販売単価（円）</label><input type="number" id="ePrice" min="500" step="100" value="${e.price}" inputmode="numeric"></div></div>
      <div class="field"><span class="legend">売り方の条件</span>
        <label class="small"><input type="checkbox" id="eTag" ${e.tagcut?"checked":""}> ブランドタグを切って販売する</label>
        <label class="small"><input type="checkbox" id="eFloor" ${e.floor?"checked":""}> 値下げの下限を決める（想定単価の8割まで）</label></div>
      <div class="field"><label for="eUnsold">売れ残ったとき</label><select id="eUnsold">${["供給元へ返却","Merone が買い取り","会員向けにまとめ売り"].map(c=>`<option ${c===e.unsold?"selected":""}>${c}</option>`).join("")}</select></div>
    </form>
    <div class="stack">
      <div class="card stack" id="estOut" aria-live="polite">
        ${fieldHead("bill","精算の見込み（1か月）")}
        <dl class="kv">
          <dt>販売額（${e.qty}点 × ${yen(e.price)}${p.st<100?"・消化率"+p.st+"%":""}）</dt><dd class="num">${yen(sales)}</dd>
          <dt>販売手数料（${p.rate}%）</dt><dd class="num">− ${yen(s.fee)}</dd>
          <dt>固定費</dt><dd class="num">− ${yen(p.fixed)}</dd>
          ${p.bearer==="supplier"?`<dt>販売先の手数料・送料</dt><dd class="num">− ${yen(s.pass)}</dd>`:""}
          <dt style="color:var(--ink);font-weight:700">精算額</dt><dd class="num" style="font-size:20px">${yen(back)}</dd>
        </dl>
        <p class="small muted">販売額の ${sales?Math.round(back/sales*100):0}% が戻ります。${p.bearer==="supplier"?"販売先（フリマ等）の手数料と送料は実費で差し引く想定です。":"販売先の手数料と送料は Merone の手数料に含む想定です。"}</p>
      </div>
      <button type="submit" form="estForm" class="btn deposit">この内容で預ける</button>
      <div class="note">タグの扱いと値下げの下限は、会員が案件を選ぶときに表示されます。デモの販売期間は60日です。</div>
    </div>
  </div>
  <section class="card stack">
    ${fieldHead("bag","預けている在庫")}
    <div class="tablewrap stock" tabindex="0" role="region" aria-label="預けている在庫"><table>
      <thead><tr><th>商品</th><th class="r">預けた数</th><th class="r">販売済み</th><th>消化率</th><th class="r">平均単価</th><th class="r">売れるまで</th><th class="r">販売額</th><th class="r">手数料を引いた額</th><th>状態</th></tr></thead>
      <tbody>${rows.map((r,i)=>`<tr><td><div class="table-item">${photo({id:["L01","L06","L04"][i]})}${esc(r.title)}</div></td><td class="r num">${r.qty}</td><td class="r num">${r.sold}</td>
        <td><div class="match"><span class="meter"><i style="width:${Math.round(r.sold/r.qty*100)}%"></i></span><span class="num">${Math.round(r.sold/r.qty*100)}%</span></div></td>
        <td class="r num">${yen(r.avg)}</td><td class="r num">平均${r.days}日</td><td class="r num">${yen(r.sales)}</td><td class="r num">${yen(r.back)}</td>
        <td>${r.status==="完了"?'<span class="pill ok">完了</span>':'<span class="pill wait">販売中</span>'}</td></tr>`).join("")}
      ${state.supplierLots.map(l=>`<tr><td><div class="table-item">${photo(l)}${esc(l.title)}</div></td><td class="r num">${l.qty}</td><td class="r num">0</td><td><div class="match"><span class="meter"><i style="width:0%"></i></span><span class="num">0%</span></div></td><td class="r">—</td><td class="r">—</td><td class="r">—</td><td class="r">—</td><td><span class="pill mine">会員に公開中</span></td></tr>`).join("")}
      </tbody></table></div>
    <p class="small muted">いつ・いくらで・何日で売れたかを1点ずつ記録し、次の生産数を決める材料としてお返しします。固定費は月ごとに別途差し引きます。</p>
  </section>
  </div>`;
}


/* ---------- 画面：運営・事業の数字 ---------- */
function simulate(p){
  const c=p.churn/100, st=p.st/100, rows=[]; let own=0, sm=0, cum=0, cumProfit=0;
  for(let m=1;m<=24;m++){
    own=own*(1-c)+p.own; if(m>=3) sm=sm*(1-c)+p.sm;
    const items1=p.qty*st, sales1=items1*p.price, fee1=p.fixed+sales1*p.rate/100;
    const net=own*fee1+sm*fee1*(1-p.share/100);
    const items=(own+sm)*items1;
    const reward=items*p.price*p.reward/100, ops=items*p.opsCost;
    const pass=p.bearer==="merone"? items*(p.price*p.chFee/100+p.ship):0;
    const gross=net-reward-ops-pass, profit=gross-p.overhead, tax=Math.max(0,profit)*p.tax/100;
    cum+=net; cumProfit+=profit-tax;
    rows.push({m,own,sm,makers:own+sm,net,cum,solo:own*fee1,base:p.own*m*fee1,items,reward,ops,pass,gross,profit,after:profit-tax,cumProfit,members:items/p.perMember});
  }
  return rows;
}
function knob(id,label,min,max,step,unit,fmt){
  const v=state.sim[id];
  return `<div class="knob"><div class="top"><label for="k_${id}">${label}</label><b class="num" id="o_${id}">${fmt?fmt(v):v+unit}</b></div>
    <input type="range" id="k_${id}" data-knob="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></div>`;
}
const KFMT={price:yen,fixed:yen,opsCost:yen,ship:yen,overhead:man};
function chartSvg(rows){
  const compact=window.matchMedia("(max-width: 640px)").matches;
  const W=compact?364:720,H=compact?246:310,L=compact?49:60,R=compact?61:85,T=30,B=34;
  const maxv=Math.max(...rows.map(r=>Math.max(r.net,r.solo,r.base)));
  const stepv=[100,200,250,500,1000,2000,2500,5000,10000,20000].map(x=>x*1e4).find(x=>maxv/x<=5)||maxv/5;
  const top=Math.ceil(maxv/stepv)*stepv||1;
  const x=m=>L+(m-1)/23*(W-L-R), y=v=>T+(1-v/top)*(H-T-B);
  const path=k=>rows.map((r,i)=>(i?"L":"M")+x(r.m).toFixed(1)+" "+y(r[k]).toFixed(1)).join("");
  let g=""; for(let v=0;v<=top+1;v+=stepv){ g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e7eaf2"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#776e74">${Math.round(v/1e4).toLocaleString()}</text>`; }
  const xt=[1,6,12,18,24].map(m=>`<text x="${x(m)}" y="${H-12}" text-anchor="middle" font-size="11" fill="#776e74">${m}${compact?"か月":"か月目"}</text>`).join("");
  const last=rows[23];
  // 線の右端の名前が重ならないよう、近いときは上下にずらす
  let ends=[["net","協業あり",last.net],["solo","単独",last.solo],["base","解約なし",last.base]].map(e=>({k:e[0],t:e[1],yy:y(e[2])})).sort((a,b)=>a.yy-b.yy);
  for(let i=1;i<ends.length;i++) if(ends[i].yy-ends[i-1].yy<17) ends[i].yy=ends[i-1].yy+17;
  for(let i=ends.length-1;i>=0;i--) ends[i].yy=Math.min(ends[i].yy,i===ends.length-1?H-B:ends[i+1].yy-17);
  const endl=ends.map(e=>`<text x="${W-R+8}" y="${e.yy+4}" font-size="12" font-weight="700" fill="#4d4545">${e.t}</text>`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Merone の月間手取りの推移（24か月）">
    ${g}${xt}<text x="${L-8}" y="${T-16}" text-anchor="end" font-size="10.5" fill="#776e74">万円</text>
    <path d="${path("base")}" fill="none" stroke="var(--series-ref)" stroke-width="2" stroke-dasharray="5 5"/>
    <path d="${path("solo")}" fill="none" stroke="var(--series-b)" stroke-width="2"/>
    <path d="${path("net")}" fill="none" stroke="var(--series-a)" stroke-linecap="round" stroke-width="3"/>
    <circle cx="${x(24)}" cy="${y(last.solo)}" r="4" fill="var(--series-b)" stroke="#fff" stroke-width="2"/>
    <circle cx="${x(24)}" cy="${y(last.net)}" r="4.5" fill="var(--series-a)" stroke="#fff" stroke-width="2"/>
    ${endl}
    <line id="xh" x1="0" x2="0" y1="${T}" y2="${H-B}" stroke="#26405f" stroke-width="1" opacity="0"/>
    <rect id="hit" tabindex="0" role="slider" aria-label="月別の手取り" aria-valuemin="1" aria-valuemax="24" aria-valuenow="24" x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="transparent"/>
  </svg>`;
}
function overview(){
  const p=state.sim, rows=simulate(p), r12=rows[11], r24=rows[23];
  return `<div class="grid3">
    <div class="tile"><span>12か月目の<span class="unit">月間手取り</span></span><b class="num">${man(r12.net)}</b><small class="num">${Math.round(r12.makers)}社（提携先経由 ${Math.round(r12.sm)}社）・累計 ${man(r12.cum)}</small></div>
    <div class="tile key"><span>24か月目の<span class="unit">月間手取り</span></span><b class="num">${man(r24.net)}</b><small class="num">${Math.round(r24.makers)}社（提携先経由 ${Math.round(r24.sm)}社）・累計 ${man(r24.cum)}</small></div>
    <div class="tile"><span>24か月目の<span class="unit">必要人数</span></span><b class="num">${Math.round(r24.members).toLocaleString()}人</b><small class="num">月 ${Math.round(r24.items).toLocaleString()}着 ÷ 1人 月${p.perMember}着</small></div>
  </div>
  `;
}
function simOut(){
  const p=state.sim, rows=simulate(p), r12=rows[11], r24=rows[23];
  const perItemFee=p.price*p.rate/100 + (p.qty*p.st/100? p.fixed/(p.qty*p.st/100):0);
  const chan=p.price*p.chFee/100, rew=p.price*p.reward/100;
  const supplierGets = p.price - perItemFee - (p.bearer==="supplier"? chan+p.ship:0);
  const meroneKeeps = perItemFee - rew - p.opsCost - (p.bearer==="merone"? chan+p.ship:0);
  const lines=[["販売額",p.price,""],["供給元に戻る",supplierGets,""],["販売先の手数料（"+p.chFee+"%）",chan,""],["送料",p.ship,""],["会員の報酬（"+p.reward+"%）",rew,""],["検品・保管・物流",p.opsCost,""],["Merone に残る",meroneKeeps,"me"]];
  const isPlan=Object.keys(PLAN).every(k=>p[k]===PLAN[k]);
  return `
  <details class="mobile-summary"><summary>社数と累計・必要な売り手の内訳</summary>
    <dl class="kv">
      <dt>12か月目</dt><dd>${Math.round(r12.makers)}社（提携先経由 ${Math.round(r12.sm)}社）<br>累計 ${man(r12.cum)}</dd>
      <dt>24か月目</dt><dd>${Math.round(r24.makers)}社（提携先経由 ${Math.round(r24.sm)}社）<br>累計 ${man(r24.cum)}</dd>
      <dt>24か月目の売り手</dt><dd>月 ${Math.round(r24.items).toLocaleString()}着 ÷ 1人 月${p.perMember}着</dd>
    </dl>
  </details>
  <p class="small ${isPlan?"":"muted"}">${isPlan?'<span class="pill ok">計画書と同じ前提</span>　12か月目 2,002万円・24か月目 3,208万円（計画書の数字）と一致しています。':"前提を計画書から変えています。"} 手取り＝手数料収入 − 提携先へのレベニューシェア。</p>
  <div class="card flat stack">
    <div class="row" style="justify-content:space-between"><h3>Merone の月間手取り</h3>
      <div class="legend-row"><span><i style="border-color:var(--series-a)"></i>提携先との協業あり</span><span><i style="border-color:var(--series-b)"></i>単独</span><span><i style="border-color:var(--series-ref);border-top-style:dashed"></i>解約なしの元の計画</span></div></div>
    <div class="chartbox" id="chartbox">${chartSvg(rows)}<div class="tip" id="tip"></div></div>
    <details><summary>数字を表で見る</summary><div class="tablewrap"><table>
      <thead><tr><th>時点</th><th class="r">社数</th><th class="r">協業あり</th><th class="r">単独</th><th class="r">解約なし</th><th class="r">月の販売数</th><th class="r">必要な売り手</th></tr></thead>
      <tbody>${[6,12,18,24].map(m=>{const r=rows[m-1];return `<tr><td>${m}か月目</td><td class="r num">${Math.round(r.makers)}社</td><td class="r num">${man(r.net)}</td><td class="r num">${man(r.solo)}</td><td class="r num">${man(r.base)}</td><td class="r num">${Math.round(r.items).toLocaleString()}着</td><td class="r num">${Math.round(r.members).toLocaleString()}人</td></tr>`}).join("")}</tbody></table></div></details>
  </div>
  <div class="grid2">
    <div class="card flat stack">
      <h3>1着 ${yen(p.price)} の内訳</h3>
      <div class="flow">${lines.map(([t,v,c])=>`<div class="line ${c}"><span>${t}</span><span class="bar" style="width:${Math.max(0,Math.min(100,v/p.price*100))}%"></span><span class="v num">${v<0?"− ":""}${yen(Math.abs(v))}</span></div>`).join("")}</div>
      ${meroneKeeps<=0?'<p class="note assume">この前提では、Merone に1着あたりの利益が残りません。負担の分け方か報酬率を見直す必要があります。</p>':""}
      <p class="small muted">販売先の手数料と送料は ${p.bearer==="supplier"?"供給元の負担（販売額から実費を差し引く）":"Merone の負担（手数料の中から払う）"}で計算。Merone の手数料は固定費を1着あたりに割った分を含みます。</p>
    </div>
    <div class="card flat stack">
      <h3>手取りから先の利益（概算）</h3>
      <dl class="kv">
        <dt>24か月目の手取り</dt><dd class="num">${man(r24.net)}</dd>
        <dt>会員への報酬</dt><dd class="num">− ${man(r24.reward)}</dd>
        <dt>検品・保管・物流</dt><dd class="num">− ${man(r24.ops)}</dd>
        ${p.bearer==="merone"?`<dt>販売先の手数料・送料</dt><dd class="num">− ${man(r24.pass)}</dd>`:""}
        <dt>運営の固定費</dt><dd class="num">− ${man(p.overhead)}</dd>
        <dt>法人税など（利益の${p.tax}%）</dt><dd class="num">− ${man(Math.max(0,r24.profit)*p.tax/100)}</dd>
        <dt style="color:var(--ink);font-weight:700">税引き後の月間利益</dt><dd class="num" style="font-size:20px">${man(r24.after)}</dd>
        <dt>24か月の累計（税引き後）</dt><dd class="num">${man(r24.cumProfit)}</dd>
      </dl>
      <p class="small muted">金額は税抜き。報酬率・検品費・固定費は計画書で未確定のため、仮に置いた値です。</p>
    </div>
  </div>`;
}
function ledger(){
  let sales=0, reward=0, trade=0;
  state.entries.forEach(e=>{const l=lotById(e.lot); if(!l) return; if(e.kind==="consign"){sales+=e.sold*l.price; reward+=e.sold*e.rewardPer;} else if(e.stage>=1){trade+=l.price;}});
  const fee=sales*state.sim.rate/100, tfee=trade*TRADE_FEE/100*2;
  return `<div class="grid3">
    <div class="tile"><span>委託の販売額</span><b class="num">${yen(sales)}</b><small class="num">販売手数料 ${yen(fee)}・会員の報酬 ${yen(reward)}</small></div>
    <div class="tile"><span>会員どうし・買い取りの流通額</span><b class="num">${yen(trade)}</b><small class="num">成約手数料 ${yen(tfee)}（双方 ${TRADE_FEE}%ずつ）</small></div>
    <div class="tile"><span>新しく預かった在庫</span><b class="num">${state.supplierLots.reduce((a,l)=>a+l.qty,0)}点</b><small>会員の出品 ${state.listings.length}件</small></div>
  </div>`;
}
function viewOps(){
  const p=state.sim;
  return `<div class="shell workspace views ops">
    ${heading("Business overview","運営・事業の数字","メーカーの在庫を会員が販売します。収入はメーカーからの固定費・販売手数料と、取引の成約手数料です。")}
    <nav class="jump" aria-label="運営メニュー">
      <button data-jump="calc">収益試算</button><button data-jump="record">取引の集計</button><button data-jump="fees">収入の内訳</button><button data-jump="compare">他社比較</button>
    </nav>
    <section class="simulation stack" id="calc">
      <div id="overview" aria-live="polite">${overview()}</div>
      <div class="card stack controls">
    <div class="row" style="justify-content:space-between"><h2>収益シミュレーション<span class="normal unit">（24か月）</span></h2><button type="button" class="btn demo" data-act="resetSim">${icon("rotate")}計画書の前提に戻す</button></div>
    <div class="knobs">
      ${knob("own","自社で開拓する供給元（月）",0,15,1,"社")}
      ${knob("sm","提携先経由の供給元（月・3か月目〜）",0,15,1,"社")}
      ${knob("churn","解約（月）",0,15,1,"%")}
      ${knob("price","販売単価",2000,10000,100,"",yen)}
      ${knob("qty","1社が預ける数（月）",50,400,10,"着")}
      ${knob("st","消化率",30,100,5,"%")}
      ${knob("fixed","固定費（1社・月）",0,100000,5000,"",yen)}
      ${knob("rate","販売手数料",10,35,1,"%")}
      ${knob("share","提携先へのレベニューシェア",10,20,1,"%")}
    </div>
    <div class="note assume stack">
      <b>仮の設定（計画書では未確定）</b>
      <div class="knobs">
        ${knob("reward","会員の報酬（販売額に対して）",5,20,1,"%")}
        ${knob("opsCost","検品・保管・物流（1着）",0,500,10,"",yen)}
        ${knob("chFee","販売先の手数料",0,15,1,"%")}
        ${knob("ship","送料（1着）",0,1000,50,"",yen)}
        ${knob("overhead","運営の固定費（月）",0,6000000,100000,"",man)}
        ${knob("perMember","会員1人が売る数（月）",20,100,5,"着")}
      </div>
      <div class="row"><span class="small">販売先の手数料と送料の負担</span>
        <div class="seg" role="group" aria-label="負担の分け方"><button type="button" data-bearer="supplier" aria-pressed="${p.bearer==="supplier"}">供給元（実費を差し引く）</button><button type="button" data-bearer="merone" aria-pressed="${p.bearer==="merone"}">Merone（手数料に含む）</button></div></div>
    </div>
    </div>
    <div id="simOut" class="stack">${simOut()}</div>
  </section>

    <section class="card stack" id="record">
    <h2>取引の集計</h2>
    <p class="small muted">会員・供給元の画面で操作した内容が、ここに集計されます。</p>
    <div id="totals">${ledger()}</div>
  </section>
  <section class="card stack" id="fees">
    <h2>収入の内訳</h2>
    <div class="tablewrap"><table>
      <thead><tr><th>柱</th><th>誰から</th><th>料金</th><th>位置づけ</th></tr></thead>
      <tbody>
        <tr><td>固定費</td><td>供給元</td><td class="num">1社 月<span id="feeFixed">${yen(p.fixed)}</span></td><td><span id="fixedStatus" class="pill ${p.fixed===PLAN.fixed?"ok":"wait"}">${p.fixed===PLAN.fixed?"計画書どおり":"変更中"}</span></td></tr>
        <tr><td>販売手数料</td><td>供給元</td><td class="num">販売額の<span id="feeRate">${p.rate}%</span></td><td><span id="rateStatus" class="pill ${p.rate===PLAN.rate?"ok":"wait"}">${p.rate===PLAN.rate?"計画書どおり":"変更中"}</span></td></tr>
        <tr><td>成約手数料（売れ残りのまとめ売り・会員どうしの売買）</td><td>買い手・出品者</td><td class="num">それぞれ${TRADE_FEE}%</td><td><span class="pill wait">追加の案・試算には未算入</span></td></tr>
        <tr><td>販売データの報告（価格・日数・値下げの効き方）</td><td>供給元</td><td>固定費に含める／上位プランで別料金</td><td><span class="pill wait">追加の案・試算には未算入</span></td></tr>
      </tbody></table></div>
    <p class="small muted">会員の登録料・月会費は取りません。提携先から紹介された供給元の分は、手数料収入の<span id="feeShare">${p.share}%</span>を提携先に戻します。</p>
  </section>

    <section class="card stack" id="compare">
    <h2>他社サービスとの比較</h2>
    ${RIVALS.length?`<div class="tablewrap"><table>
      <thead><tr><th>サービス</th><th>誰が使うか</th><th>取引の形・料金</th><th>やっていないこと</th></tr></thead>
      <tbody>${RIVALS.map(r=>`<tr class="${r.us?"us":""}"><td>${esc(r.name)}</td><td>${esc(r.who)}</td><td>${esc(r.how)}</td><td>${esc(r.gap)}</td></tr>`).join("")}</tbody></table></div>
    <p class="small muted">${esc(RIVAL_NOTE)}</p>`:'<p class="muted">調査結果を反映中です。</p>'}
  </section>

    </div>`;
}


/* ---------- 重ねる窓（案件の詳細） ---------- */
let sheetLot=null, sheetQty=30;
function openSheet(id){
  const l=lotById(id); if(!l||l.mine) return;
  const mine=state.entries.find(e=>e.lot===id);
  if(mine){ state.buyer.step="deals"; render(); window.scrollTo(0,0); return; }
  sheetLot=id;
  const left=leftOf(l); sheetQty=Math.min(30,left);
  drawSheet(); $("#overlay").showModal(); $("#overlay").scrollTop=0;
}
function drawSheet(){
  const l=lotById(sheetLot), left=leftOf(l); let body="";
  if(l.kind==="consign"){
    const opts=[...new Set([10,Math.min(30,left),30,50,100].filter(n=>n>0&&n<=left))];
    body=`<dl class="kv"><dt>供給元</dt><dd>${esc(l.from)}</dd><dt>つながり方</dt><dd>${esc(l.via)}</dd><dt>状態</dt><dd>${esc(l.state)}</dd><dt>残り</dt><dd class="num">${left}着</dd><dt>想定の販売単価</dt><dd class="num">${yen(l.price)}</dd><dt>売れ残ったとき</dt><dd>${esc(l.unsold)}</dd></dl>
      <div class="row" style="gap:6px">${l.conds.map(c=>`<span class="cond">${esc(c)}</span>`).join("")}</div>
      <div class="field"><span class="legend">担当する数</span><div class="chips">${opts.map(n=>`<button type="button" class="chip" data-qty="${n}" aria-pressed="${n===sheetQty}">${n}着</button>`).join("")}</div></div>
      <div class="note"><b class="num">${sheetQty}着すべて売れると、報酬は ${yen(sheetQty*rewardPer(l))}</b><br><span class="small">1着売れるごとに ${yen(rewardPer(l))}（販売額の${state.sim.reward}%・仮の率）。仕入れ代・登録料はかかりません。</span></div>
      <ul class="plain small muted"><li>販売者は Merone です。会員は撮影・出品作業・梱包・発送を担当します（任意の業務委託）。</li><li>商品は Merone で検品してから届きます。売れ残りは送料着払いで戻せます。</li></ul>
      <div class="row dialog-buttons"><button type="button" class="btn" data-act="enter" ${sheetQty>0?"":"disabled"}>${sheetQty}着でエントリーする</button><button type="button" class="btn sub" data-close>閉じる</button></div>`;
  } else {
    const fee=Math.round(l.price*TRADE_FEE/100);
    body=`<dl class="kv"><dt>出品者</dt><dd>${esc(l.from)}</dd><dt>状態</dt><dd>${esc(l.state)}</dd><dt>内容</dt><dd class="num">${l.units}点</dd><dt>セット価格</dt><dd class="num">${yen(l.price)}</dd><dt>成約手数料（${TRADE_FEE}%）</dt><dd class="num">${yen(fee)}</dd><dt>お支払い合計</dt><dd class="num">${yen(l.price+fee)}</dd></dl>
      <div class="row" style="gap:6px">${l.conds.map(c=>`<span class="cond">${esc(c)}</span>`).join("")}</div>
      <p class="small muted">代金は Merone が預かり、受け取りの確認後に出品者へ支払います。取引の記録（相手・品目・日付）は自動で残ります。</p>
      <div class="row dialog-buttons"><button type="button" class="btn" data-act="buy">購入を申し込む</button><button type="button" class="btn sub" data-close>閉じる</button></div>`;
  }
  $("#sheet").innerHTML=`${closeX()}<div class="thumb-line detail">${photo(l)}<div>${kindPill(l)}<h2 id="sheetTitle">${esc(l.title)}</h2></div></div>${body}`;
}
function closeSheet(){ $("#overlay").close(); sheetLot=null; }


$("#overlay").addEventListener("close",()=>{if(!$("#overlay").open) sheetLot=null});
$("#about").addEventListener("click",()=>{
  $("#sheet").innerHTML=`${closeX()}<h2 id="sheetTitle">このデモについて</h2>
  <p>Merone Buyers Market（仮称）は、メーカーの余剰在庫と古物商許可を持つ会員をつなぐマーケットの操作デモです。</p>
  <dl class="guide">
    <dt>バイヤー</dt><dd>サンプルの許可証情報で登録し、希望条件を選んで案件や取引を確認できます。</dd>
    <dt>メーカー</dt><dd>在庫を預けたときの精算額を試算し、会員の案件一覧に商品を掲載できます。</dd>
    <dt>運営</dt><dd>24か月の収益を試算し、デモの取引の集計を確認できます。</dd>
  </dl>
  <p class="note">企業名・商品・取引は架空のサンプルです。実際の送信や決済は行われません。入力内容はこのブラウザに保存されます。本物の許可証や個人情報は使用しないでください。</p>
  <button type="button" class="btn sub" data-close>閉じる</button>`;
  $("#overlay").showModal();
  $("#overlay").scrollTop=0;
});
function updateRange(el){
  const v=100*(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min));
  el.style.setProperty("--fill",v+"%");
}
function updateNumbers(){
  const p=state.sim, openFlags=Array.from(document.querySelectorAll("#simOut details"),el=>el.open);
  $("#overview").innerHTML=overview();
  $("#simOut").innerHTML=simOut();
  document.querySelectorAll("#simOut details").forEach((el,i)=>el.open=!!openFlags[i]);
  $("#totals").innerHTML=ledger();
  $("#feeFixed").textContent=yen(p.fixed);
  $("#feeRate").textContent=p.rate+"%";
  $("#feeShare").textContent=p.share+"%";
  for(const k of ["fixed","rate"]){
    const badge=$("#"+k+"Status"), same=p[k]===PLAN[k];
    badge.textContent=same?"計画書どおり":"変更中";
    badge.className="pill "+(same?"ok":"wait");
  }
  bindChart();
  decorateTables();
  save();
}
function decorateTables(){
  document.querySelectorAll(".tablewrap table").forEach(table=>{
    const th=Array.from(table.querySelectorAll("th"),n=>n.textContent);
    table.querySelectorAll("tbody tr").forEach(tr=>{
      Array.from(tr.children).forEach((td,i)=>td.dataset.label=th[i]||"");
    });
  });
}

/* ---------- 描画と操作 ---------- */
function render(){
  document.querySelectorAll(".roles button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.role===state.role));
  try{ app.innerHTML = state.role==="buyer"?viewBuyer():state.role==="supplier"?viewSupplier():viewOps(); }
  catch(err){ app.innerHTML='<div class="card"><p>画面の表示でつまずきました。下のボタンで最初の状態に戻せます。</p><p><button type="button" class="btn" data-act="hardReset">最初からやり直す</button></p><p class="small muted">'+esc(err.message)+'</p></div>'; }
  if(state.role==="ops"){ bindChart(); document.querySelectorAll("[data-knob]").forEach(updateRange); }
  decorateTables();
  save();
}
function bindChart(){
  const box=$("#chartbox"); if(!box) return;
  const svg=box.querySelector("svg"), hit=svg.querySelector("#hit"), xh=svg.querySelector("#xh"), tip=$("#tip");
  const rows=simulate(state.sim);
  const move=ev=>{
    const r=hit.getBoundingClientRect(); const f=Math.min(1,Math.max(0,(ev.clientX-r.left)/r.width)); const m=Math.round(f*23)+1, d=rows[m-1];
    const sx=svg.getBoundingClientRect(), bx=box.getBoundingClientRect(); const px=r.left+(m-1)/23*r.width;
    const vx=(px-sx.left)/sx.width*svg.viewBox.baseVal.width; xh.setAttribute("x1",vx); xh.setAttribute("x2",vx); xh.setAttribute("opacity",".35");
    hit.setAttribute("aria-valuenow",m);
    hit.setAttribute("aria-valuetext",m+"か月目、協業あり "+man(d.net)+"、単独 "+man(d.solo)+"、解約なし "+man(d.base));
    tip.innerHTML=`<b>${m}か月目・${Math.round(d.makers)}社</b><br>協業あり ${man(d.net)}<br>単独 ${man(d.solo)}<br>解約なし ${man(d.base)}`;
    tip.style.display="block"; const left=px-bx.left; tip.style.left=Math.min(bx.width-tip.offsetWidth-4,Math.max(4,left+10))+"px"; tip.style.top="8px";
  };
  const moveMonth=m=>{
    const r=hit.getBoundingClientRect();
    move({clientX:r.left+(m-1)/23*r.width});
  };
  hit.addEventListener("focus",()=>moveMonth(+hit.getAttribute("aria-valuenow")));
  hit.addEventListener("keydown",ev=>{
    const value=+hit.getAttribute("aria-valuenow");
    const targets={ArrowLeft:value-1,ArrowDown:value-1,ArrowRight:value+1,ArrowUp:value+1,Home:1,End:24};
    if(Object.hasOwn(targets,ev.key)){ev.preventDefault();moveMonth(Math.max(1,Math.min(24,targets[ev.key])))}
  });
  hit.addEventListener("blur",()=>{tip.style.display="none";xh.setAttribute("opacity","0")});
  hit.addEventListener("pointermove",move); hit.addEventListener("pointerdown",move);
  hit.addEventListener("pointerleave",()=>{tip.style.display="none";xh.setAttribute("opacity","0")});
}
window.matchMedia("(max-width: 640px)").addEventListener("change",()=>{if(state.role==="ops"&&$("#simOut")) updateNumbers()});
function go(role){ closeSheet(); state.role=role; render(); window.scrollTo(0,0); try{ if(location.hash!=="#"+role) history.replaceState(null,"","#"+role); }catch(e){ location.hash=role; } }

document.addEventListener("click",ev=>{
  const t=ev.target.closest("button"); if(!t) { if(ev.target.id==="overlay") closeSheet(); return; }
  const d=t.dataset, b=state.buyer;
  if(d.step||d.role||d.open||d.filter||d.jump||d.act==="prefsDone") $("#toast").classList.remove("show");
  if(d.role){ if(d.role!==state.role) go(d.role); else window.scrollTo(0,0); return; }
  if(d.jump){ document.getElementById(d.jump)?.scrollIntoView({block:"start"}); return; }
  if(d.step){ if(!b.verified&&d.step!=="register") return;
    if(d.step===b.step){window.scrollTo(0,0);return;}
    b.step=d.step; render(); window.scrollTo(0,0); return; }
  if(d.filter){ b.filter=d.filter; render(); document.querySelector('[data-filter="'+d.filter+'"]')?.focus({preventScroll:true}); return; }
  if(d.chip!==undefined){
    const set=t.parentElement.dataset.chipset, v=d.chip;
    if(set==="cap") b.cap=v; else { const a=b[set]; const i=a.indexOf(v); if(i>=0) a.splice(i,1); else a.push(v); }
    t.parentElement.querySelectorAll("[data-chip]").forEach(el=>{
      const active=set==="cap"?b.cap===el.dataset.chip:b[set].includes(el.dataset.chip);
      el.setAttribute("aria-pressed",active);
    });
    save(); return;
  }
  if(d.open){ openSheet(d.open); return; }
  if(d.close!==undefined){ closeSheet(); return; }
  if(d.qty){ sheetQty=Number(d.qty);
    const y=$("#overlay").scrollTop;
    drawSheet();
    $("#overlay").scrollTop=y;
    $("#sheet [aria-pressed=true]")?.focus({preventScroll:true});return; }
  if(d.bearer){ state.sim.bearer=d.bearer; document.querySelectorAll("[data-bearer]").forEach(el=>el.setAttribute("aria-pressed",el.dataset.bearer===d.bearer)); updateNumbers(); return; }
  if(d.adv){
    const e=state.entries.find(x=>x.id===d.adv); if(!e) return;
    if(e.kind==="consign"){ if(!e.arrived){e.arrived=true; toast("商品が届きました。出品を始められます");} else { e.sold=Math.min(e.qty,e.sold+5); toast(e.sold>=e.qty?"すべて売れました。報酬が確定しました":"5着売れました"); } }
    else { e.stage=Math.min(2,e.stage+1); toast(e.stage===1?"支払いを確認しました":"受け取りを確認しました"); }
    render(); document.querySelector('[data-adv="'+d.adv+'"]')?.focus({preventScroll:true});return;
  }
  switch(d.act){
    case "prefsDone": b.step="market"; render(); window.scrollTo(0,0); break;
    case "enter": { const l=lotById(sheetLot); state.entries.push({id:"E"+String(state.seq++).padStart(3,"0"),lot:l.id,kind:"consign",qty:sheetQty,sold:0,arrived:false,rewardPer:rewardPer(l)}); closeSheet(); b.step="deals"; render(); window.scrollTo(0,0); toast("エントリーを受け付けました"); break; }
    case "buy": { const l=lotById(sheetLot); state.entries.push({id:"E"+String(state.seq++).padStart(3,"0"),lot:l.id,kind:l.kind,qty:1,stage:0}); closeSheet(); b.step="deals"; render(); window.scrollTo(0,0); toast("購入の申し込みを受け付けました"); break; }
    case "resetSim": state.sim=Object.assign({},PLAN,ASSUME); render(); toast("計画書の前提に戻しました"); break;
    case "hardReset": try{localStorage.removeItem("bm-demo-v1")}catch(e){} state=fresh(); render(); break;
  }
});
document.addEventListener("submit",ev=>{
  ev.preventDefault(); const b=state.buyer;
  if(ev.target.id==="regForm"){
    const permit=$("#rPermit").value.replace(/[^0-9０-９]/g,"").replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));
    if(permit.length!==12){ $("#rPermit").setAttribute("aria-invalid","true"); $("#rPermitErr").textContent="許可番号は数字12桁です。許可証の「第◯◯号」の数字をそのまま入れてください。"; $("#rPermit").focus(); return; }
    b.name=$("#rName").value.trim()||"会員"; b.permit=permit; b.pref=$("#rPref").value; b.school=$("#rSchool").value;
    const first=!b.verified; b.verified=true; b.step="prefs"; render(); window.scrollTo(0,0);
    toast(first?"デモの会員登録が完了しました":"登録内容を更新しました");
  }
  if(ev.target.id==="listForm"){
    const title=$("#lTitle").value.trim(), units=Math.max(1,Math.round(Number($("#lUnits").value)||0)), price=Math.max(100,Math.round(Number($("#lPrice").value)||0));
    if(!title){ $("#lTitle").setAttribute("aria-invalid","true"); $("#lTitleErr").textContent="出品の名前を入れてください。"; $("#lTitle").focus(); return; }
    state.listings.unshift({id:"U"+String(state.seq++).padStart(3,"0"),kind:"member",mine:true,cat:$("#lCat").value,title,from:b.name+"（あなた）",via:"会員の出品",qty:1,left:1,price,units,state:$("#lState").value,conds:["1点あたり "+yen(price/units),"成約時の受取 "+yen(price*(1-TRADE_FEE/100))]});
    render(); toast("出品しました。案件一覧に並びます");
  }
  if(ev.target.id==="estForm"){
    const e=state.est; const title=(e.title||"").trim()||(e.cat+"（新しく預かった在庫）");
    state.supplierLots.unshift({id:"S"+String(state.seq++).padStart(3,"0"),kind:"consign",isNew:true,cat:e.cat,title,from:"供給元 G社（デモで登録）",via:"Merone 直接",qty:e.qty,left:e.qty,price:e.price,state:"新品",
      conds:[e.tagcut?"ブランドタグは切って販売":"ブランドタグはそのまま"].concat(e.floor?["値下げは"+yen(e.price*0.8)+"まで"]:[],["販売期間 60日"]),unsold:e.unsold});
    state.est.title=""; render(); toast("預かりました。会員の案件一覧に公開されます");
  }
});
document.addEventListener("input",ev=>{
  const t=ev.target;
  if(t.id==="rPermit"||t.id==="lTitle"){t.removeAttribute("aria-invalid");document.getElementById(t.id+"Err").textContent=""}
  if(t.dataset.knob){
    const k=t.dataset.knob; state.sim[k]=Number(t.value);
    $("#o_"+k).textContent = KFMT[k]?KFMT[k](state.sim[k]) : state.sim[k]+({own:"社",sm:"社",qty:"着",perMember:"着"}[k]||"%");
    updateRange(t); updateNumbers();return;
  }
  if(t.closest("#estForm")){
    const e=state.est; e.cat=$("#eCat").value; e.title=$("#eTitle").value; e.qty=Math.max(0,Math.round(Number($("#eQty").value)||0)); e.price=Math.max(0,Math.round(Number($("#ePrice").value)||0));
    e.tagcut=$("#eTag").checked; e.floor=$("#eFloor").checked; e.unsold=$("#eUnsold").value;
    const tmp=document.createElement("div"); tmp.innerHTML=viewSupplier(); $("#estOut").innerHTML=tmp.querySelector("#estOut").innerHTML; save(); return;
  }
  if(t.id==="rFile"){ state.buyer.file=t.files&&t.files[0]?t.files[0].name:""; const h=t.parentElement.querySelector(".hint"); if(h) h.textContent=state.buyer.file?state.buyer.file:"画像またはPDF"; save(); }
});

addEventListener("hashchange",()=>{ const r=location.hash.slice(1); if(["buyer","supplier","ops"].includes(r)&&r!==state.role){ closeSheet();state.role=r; render(); window.scrollTo(0,0); } });

function start(saved){
  try{
    let s=saved&&saved.role?saved:null;
    if(!s){ try{ s=JSON.parse(localStorage.getItem("bm-demo-v1")||"null"); }catch(e){} }
    if(s&&s.buyer&&s.sim){ const f=fresh(); state=Object.assign(f,s); state.buyer=Object.assign(fresh().buyer,s.buyer); state.sim=Object.assign({},PLAN,ASSUME,s.sim); state.est=Object.assign(fresh().est,s.est||{}); }
  }catch(e){ state=fresh(); }
  const r=location.hash.slice(1); if(["buyer","supplier","ops"].includes(r)) state.role=r;
  render();
}
if(window.claude&&window.claude.hot){ try{ window.claude.hot.snapshot(()=>state); }catch(e){} }
if(window.claude&&window.claude.hot&&window.claude.hot.ready){ window.claude.hot.ready(d=>start(d||{})); } else { start((window.claude&&window.claude.hot&&window.claude.hot.data)||{}); }
