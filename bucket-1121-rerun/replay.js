/* ▼ここだけ直せば反映されます --------------------------------------------- */
/* 続けて流す動画：id＝YouTube の動画ID、len＝長さ（秒・プレーヤーから取れないときの予備）、skip＝飛ばす区間 [[開始秒,終了秒],…] */
var PARTS=[
  {id:"zG-ZJyPCqMs", name:"前半 勉強会＆スクールのご説明", len:3645, skip:[]},
  {id:"NGeF3vUS0Tk", name:"後半 質疑応答",               len:3614, skip:[]}
];
/* 開始のしかた：
   "personal" ＝ 「再放送を始める」を押した時刻が視聴者ごとの開始。PERSONAL_UNTIL を過ぎると新しく始められない。
   "schedule" ＝ 下の SESSIONS／DAILY の時刻に、共通の回が始まる */
var MODE="personal";
var PERSONAL_UNTIL="2026-12-21T23:59:00+09:00";   // 個人ごとの開始を受け付ける期限（日本時間）
/* 再放送の回（schedule のとき）：start＝開始（日本時間）、label＝見出し（曜日は間違えやすいので確認）。URLに ?s=2026-12-13T20:00 を付けると、その回を開く */
var SESSIONS=[
  {start:"2026-12-13T20:00:00+09:00", label:"12月13日（日）20:00〜"}
];
/* 毎日同じ時刻に流すとき：from〜to の毎日 time に1回ずつ（SESSIONS に足される）。使わないときは null */
var DAILY=null;   // 例：{from:"2026-12-14", to:"2026-12-16", time:"20:00"}
/* ------------------------------------------------------------------------- */

/* お話の流れ：[見出し, 開始の目安（開始からの経過）, [要点…]] */
var DIGEST=[
  ["はじめに：始めて数日で成果が出た方たち","開始〜",[
    "4〜5日で5,000円〜3万円の利益が出たというご報告の紹介",
    "最初の宿題：家の不要品の数と、1日に出品できる数を決める"]],
  ["写真は「60点」で出品する","9分ごろ〜",[
    "写真に時間をかけすぎないこと",
    "けいさんは1日に何品出品しているか",
    "何から出すか（優先順位のつけ方）"]],
  ["スクール Re:che のご説明","27分ごろ〜",[
    "仕入れ先のご紹介と、AIの出品サポート",
    "生徒1人に講師3人がつく個別グループなどのサポート体制",
    "イベント・福利厚生"]],
  ["費用とお支払い方法","55分ごろ〜",[
    "費用、お支払い方法、このあとの質疑応答について",
    "動画の中でお話ししている当日限りの特典は、11/21 当日のものです。この再放送の特典は、下の「入会する」の枠をご覧ください"]],
  ["後半：BUCKET LIST のお二人へ","1時間1分ごろ〜",[
    "始めてみてどうでしたか",
    "お二人がこのスクールを紹介している理由",
    "「本当に私にできるのか」と迷っている方へ"]],
  ["ご質問にお答えします（前半）","1時間16分ごろ〜",[
    "副業禁止の会社でもできますか／失業保険について",
    "やめたいときはどうなりますか／利益が出ない人はいますか",
    "入会金の分を回収できるか不安です／出品を続けられるか不安です",
    "仕入れのジャンルは選べますか／お支払いについて（分割と、利益から払う考え方）"]],
  ["ご質問にお答えします（後半）","1時間37分ごろ〜",[
    "経費と確定申告の話／フルタイムで働きながら始めた人はいますか",
    "仕入れは毎月必要ですか／売上は自分のお金になりますか",
    "入会金を少しずつ払うことはできますか／仕入れた品が売れ残ったら",
    "家の不要品やヤフオクの出品も相談できますか／さいごに"]]
];

/* ▼視聴の記録（見ている人は何もしない）：プロラインの転送リンクが付ける ?uid= の人だけ、節目ごとにボットへ送る */
var RR=(function(){
  var API="https://merone-ai-boss-bot-production.up.railway.app/rerun/api/watch", PAGE="bucket-1121-rerun", ACCT="bucket", UKEY="rr_uid_"+PAGE, DKEY="rr_done_"+PAGE;
  var qq=new URLSearchParams(location.search), uid=(qq.get("uid")||"").trim();
  if(/^[A-Za-z0-9]{4,12}$/.test(uid)){ try{ localStorage.setItem(UKEY,uid); }catch(e){} } else { try{ uid=localStorage.getItem(UKEY)||""; }catch(e){ uid=""; } }
  if(!/^[A-Za-z0-9]{4,12}$/.test(uid)) uid="";
  var sent={}, maxPos=0, played=0, dur=0, lastHeart=0, doneShown=false;
  function send(ev){
    if(!uid) return;
    var body=JSON.stringify({p:PAGE,a:ACCT,u:uid,e:ev,pos:Math.round(maxPos),dur:Math.round(dur),played:Math.round(played)});
    try{
      if(ev==="pos" && navigator.sendBeacon){ navigator.sendBeacon(API, new Blob([body],{type:"text/plain"})); return; }
      fetch(API,{method:"POST",mode:"cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:body}).catch(function(){});
    }catch(e){}
  }
  function wasDone(){ try{ return localStorage.getItem(DKEY)==="1"; }catch(e){ return false; } }
  function markDone(){ try{ localStorage.setItem(DKEY,"1"); }catch(e){} }
  document.addEventListener("visibilitychange",function(){ if(document.hidden && maxPos>0) send("pos"); });
  window.addEventListener("pagehide",function(){ if(maxPos>0) send("pos"); });
  return {
    uid:function(){ return uid; },
    open:function(d){ if(d>0) dur=d; if(!sent.open){ sent.open=1; lastHeart=Date.now(); send("open"); } },
    tick:function(pos,isPlaying,d){
      if(d>0) dur=d; if(isPlaying) played+=1; if(pos>maxPos) maxPos=pos;
      var pct=dur>0?maxPos/dur*100:0;
      [[25,"q25"],[50,"q50"],[75,"q75"],[90,"q90"]].forEach(function(m){ if(pct>=m[0] && !sent[m[1]]){ sent[m[1]]=1; send(m[1]); } });
      var n=Date.now(); if(sent.open && n-lastHeart>300000){ lastHeart=n; send("pos"); }
      return pct;
    },
    end:function(){ if(!sent.end){ sent.end=1; send("end"); } },
    done:function(){ if(doneShown) return; doneShown=true; markDone(); var d=document.getElementById("done"); if(d) d.classList.add("show"); },
    wasDone:wasDone
  };
})();

(function(){
  var q=new URLSearchParams(location.search);
  var NOW0=q.get("now")?new Date(q.get("now").length<=16?q.get("now")+":00+09:00":q.get("now")).getTime():null, T0=Date.now();
  function now(){ return NOW0?NOW0+(Date.now()-T0):Date.now(); }   // ?now=… は表示の確認用
  function pad(n){ return (n<10?"0":"")+n; }
  var W=["日","月","火","水","木","金","土"];
  if(DAILY && DAILY.from && DAILY.to && DAILY.time){
    var d0=new Date(DAILY.from+"T00:00:00+09:00"), d1=new Date(DAILY.to+"T00:00:00+09:00");
    for(var d=new Date(d0); d<=d1; d=new Date(d.getTime()+86400000)){
      var j=new Date(d.getTime()+9*3600000); var ymd=j.getUTCFullYear()+"-"+pad(j.getUTCMonth()+1)+"-"+pad(j.getUTCDate());
      var s0=ymd+"T"+DAILY.time+":00+09:00"; if(SESSIONS.some(function(s){ return s.start===s0; })) continue;
      SESSIONS.push({start:s0, label:(j.getUTCMonth()+1)+"月"+j.getUTCDate()+"日（"+W[j.getUTCDay()]+"）"+DAILY.time+"〜"});
    }
  }
  SESSIONS.forEach(function(s){ s.t=new Date(s.start).getTime(); });
  SESSIONS.sort(function(a,b){ return a.t-b.t; });
  var total=function(){ return PARTS.reduce(function(a,p){ return a+p.len-p.skip.reduce(function(x,r){ return x+(r[1]-r[0]); },0); },0); };
  var ses=null, want=q.get("s"), personal=(MODE==="personal");
  var KEY="bucket1121_rerun_start_v1";
  var until=new Date(PERSONAL_UNTIL).getTime();
  function jlabel(t){ var j=new Date(t+9*3600000); return (j.getUTCMonth()+1)+"月"+j.getUTCDate()+"日（"+W[j.getUTCDay()]+"）"+pad(j.getUTCHours())+":"+pad(j.getUTCMinutes())+"〜"; }
  if(personal){
    if(q.get("reset")==="1"){ try{ localStorage.removeItem(KEY); }catch(x){} }
    var saved=null; try{ saved=Number(localStorage.getItem(KEY))||null; }catch(x){}
    if(saved && saved<=until){
      ses={t:saved, label:jlabel(saved)};
    }else{
      ses={t:null, pending:true, label:"視聴ボタンを押すと再放送が始まります"};
    }
  }else{
    if(want){ ses=SESSIONS.filter(function(s){ return s.start.indexOf(want)===0; })[0]; }
    if(!ses){ var n=now(); var cur=SESSIONS.filter(function(s){ return s.t<=n && n<s.t+total()*1000+600000; })[0];
      ses=cur||SESSIONS.filter(function(s){ return s.t>n; })[0]||SESSIONS[SESSIONS.length-1]; }
  }
  var startLabel=document.getElementById("startLabel");
  startLabel.textContent=ses.pending?ses.label:(personal?"視聴回 ":"再放送 ")+ses.label;
  var g4=document.getElementById("g4");
  if(personal){ g4.textContent="開き直すと、その時点の場面から見られます。"; }

  var player=null, ready=false, entered=false, ended=false, cur=-1;   // cur＝いま読み込んでいる動画の番号
  var gate=document.getElementById("gate"), g2=document.getElementById("g2"), g3=document.getElementById("g3"), btn=document.getElementById("enter");
  var bar=document.getElementById("bar"), el=document.getElementById("el"), cd=document.getElementById("cd"), pt=document.getElementById("pt");
  function hms(s){ s=Math.max(0,Math.floor(s)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+":"+pad(m):m)+":"+pad(x); }
  function plen(p){ return p.len-p.skip.reduce(function(x,r){ return x+(r[1]-r[0]); },0); }   // 飛ばす区間を除いた長さ
  /* 経過秒 → {i:動画の番号, pos:その動画の中の位置} */
  function locate(e){ var acc=0; for(var i=0;i<PARTS.length;i++){ var L=plen(PARTS[i]); if(e<acc+L){ var v=e-acc; PARTS[i].skip.slice().sort(function(a,b){return a[0]-b[0];}).forEach(function(r){ if(v>=r[0]) v+=(r[1]-r[0]); }); return {i:i,pos:v}; } acc+=L; } return null; }
  function elapsed(){ return (now()-ses.t)/1000; }

  function finish(){
    if(entered){ try{ RR.end(); }catch(x){} try{ RR.done(); }catch(x){} }
    ended=true; bar.style.display="none"; gate.style.display="none"; document.getElementById("cover").style.display="none";
    document.getElementById("vbox").style.display="none"; document.getElementById("exp").style.display="block";
    cd.textContent="この回は終了しました";
    var playerNote=document.getElementById("player-note");
    if(playerNote) playerNote.hidden=true;
    var watchLink=document.getElementById("watchLink");
    if(watchLink){
      watchLink.href="#next";
      watchLink.textContent="入会・ご相談へ";
    }
    try{ player&&player.stopVideo(); }catch(e){}
  }
  function closeAdmission(){
    finish();
    startLabel.textContent="再放送の受付は終了しました";
    cd.textContent="";
    var expiryTitle=document.getElementById("expiry-title");
    if(expiryTitle) expiryTitle.textContent=startLabel.textContent;
  }
  function load(i,pos){ cur=i; try{ player.loadVideoById({videoId:PARTS[i].id, startSeconds:pos}); player.unMute(); }catch(x){} pt.textContent=PARTS[i].name; }
  function tick(){
    if(ended) return;
    var T=total();
    if(ses.pending){
      if(now()>until){ closeAdmission(); return; }
      cd.textContent="視聴開始の受付は "+jlabel(until).replace(/〜$/,"")+"まで";
      g2.textContent=ready?"前半から視聴できます":"再放送を読み込んでいます";
      g3.textContent="前半・後半を続けて約"+Math.round(T/60)+"分です。";
      btn.textContent="再放送を始める";
      btn.disabled=!ready;
      setTimeout(tick,1000);
      return;
    }
    var e=elapsed();
    if(e<0){
      var s=Math.ceil(-e), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60);
      cd.textContent="開始まで "+(s<60?s+"秒":(d?d+"日":"")+(h?h+"時間":"")+m+"分");
      g2.textContent=ses.label.replace(/〜$/,"")+"から視聴できます"; g3.textContent="前半・後半を続けて約"+Math.round(T/60)+"分です。開始時刻になるとボタンが有効になります。"; btn.disabled=true;
    }else if(e>=T){
      finish(); return;
    }else{
      var at=locate(e);
      cd.textContent="再放送中・あと"+hms(T-e)+"で終了";
      if(!entered){
        g2.textContent="再放送中です（"+(at?PARTS[at.i].name:"")+"）";
        g3.textContent=hms(e)+" 経過・ここから入ると、いまの場面から見られます";
        btn.textContent=personal?"続きから視聴する":"再放送に入る";
        btn.disabled=!ready;
      }
      el.textContent=hms(e)+" / "+hms(T);
      if(entered){ try{ var st0=(player&&ready)?player.getPlayerState():-1; var pc=RR.tick(e, st0===1, T); if(pc>=90) RR.done(); }catch(x){} }
      if(entered && player && ready && at){
        try{
          if(at.i!==cur){ load(at.i,at.pos); }
          else{
            var c=player.getCurrentTime(), st=player.getPlayerState();
            if(Math.abs(c-at.pos)>4){ player.seekTo(at.pos,true); }
            if(st!==1 && st!==3){ player.playVideo(); }
            var dur=player.getDuration(); if(dur>600 && Math.abs(dur-PARTS[cur].len)>2){ PARTS[cur].len=dur; }   // 実際の長さに合わせる
          }
        }catch(x){}
      }
    }
    setTimeout(tick,1000);
  }
  function enter(){
    if(!ready||ended||entered) return;
    if(ses.pending){
      var clickedAt=now();
      if(clickedAt>until){ closeAdmission(); return; }
      ses={t:clickedAt, label:jlabel(clickedAt)};
      if(!NOW0){ try{ localStorage.setItem(KEY,String(clickedAt)); }catch(x){} }
      startLabel.textContent="視聴回 "+ses.label;
    }
    if(elapsed()<0) return;
    var at=locate(elapsed()); if(!at) return;
    entered=true; try{ RR.open(total()); }catch(x){} gate.style.display="none"; bar.style.display="flex"; document.getElementById("vbox").classList.remove("gated");
    pt.textContent=PARTS[at.i].name;
    if(at.i!==cur){ load(at.i,at.pos); } else { try{ player.unMute(); player.seekTo(at.pos,true); player.playVideo(); }catch(x){} }
  }
  btn.addEventListener("click",enter);
  document.getElementById("resync").addEventListener("click",function(){ var at=locate(elapsed()); if(!at) return; try{ player.unMute(); player.setVolume(100); if(at.i!==cur){ load(at.i,at.pos); } else { player.seekTo(at.pos,true); player.playVideo(); } }catch(x){} });
  document.getElementById("cover").addEventListener("click",function(ev){ ev.preventDefault(); });

  window.onYouTubeIframeAPIReady=function(){
    player=new YT.Player("yt",{videoId:PARTS[0].id, width:"100%", height:"100%",
      playerVars:{controls:0, disablekb:1, rel:0, modestbranding:1, playsinline:1, fs:0, iv_load_policy:3, autoplay:0},
      events:{
        onReady:function(){ ready=true; cur=0; try{ var d=player.getDuration(); if(d>600) PARTS[0].len=d; }catch(x){} },
        onStateChange:function(ev){ if(ev.data===0 && entered){ var at=locate(elapsed()); if(!at){ finish(); } else if(at.i!==cur){ load(at.i,at.pos); } } }
      }});
  };
  var tag=document.createElement("script"); tag.src="https://www.youtube.com/iframe_api"; document.head.appendChild(tag);

  var dg=document.getElementById("digest");
  DIGEST.forEach(function(d,index){
    var c=document.createElement("details"); c.className="dg"; c.open=(index===0);
    var hd=document.createElement("summary");
    var no=document.createElement("span"); no.className="no"; no.textContent=d[1]; hd.appendChild(no);
    var h=document.createElement("span"); h.className="topic-title"; h.textContent=d[0]; hd.appendChild(h); c.appendChild(hd);
    var ul=document.createElement("ul"); d[2].forEach(function(x){ var li=document.createElement("li"); li.textContent=x; ul.appendChild(li); }); c.appendChild(ul);
    dg.appendChild(c);
  });
  try{ if(RR.wasDone()) RR.done(); }catch(x){}
  tick();
})();
