"use strict";

const videoId = "2u4Ixd2CB0Q";
const deadline = Date.parse("2026-12-14T12:00:00+09:00");
const highlights = [
  ["7:16", "3人の売上と利益"],
  ["17:44", "入会前の不安と、費用のこと"],
  ["56:26", "仕事や家事と両立する工夫"]
];
const chapters = [
  ["前半", "0:00〜", [
    ["0:00", "はじめに・座談会の流れ"],
    ["3:00", "登壇した3人の自己紹介"],
    ["6:13", "始めて何か月目ですか"],
    ["7:16", "売上と利益：もりひろさん"],
    ["9:25", "売上と利益：とくこさん"],
    ["10:29", "12月の途中経過と、売れなかった時期"],
    ["12:40", "売上と利益：まみさん"]
  ]],
  ["中盤", "14:13〜", [
    ["14:13", "仕事や育児の合間に、いつ作業していますか"],
    ["17:44", "入会前の不安と費用のこと：もりひろさん"],
    ["21:39", "ほかのスクールも見て決めた理由：とくこさん"],
    ["25:20", "ご家族に心配された入会前のこと：まみさん"],
    ["28:01", "お父さまのゴルフウェアが売れたお話"],
    ["28:38", "スクールに入ろうと思った理由"],
    ["35:20", "りょうすけさんが話す、取り組みと成果の関係"],
    ["36:29", "仕入れにいくら使っていますか"],
    ["38:34", "オークションでの入札の経験"],
    ["39:25", "リセマネの仕組み"],
    ["42:41", "費用をどう考えていますか"],
    ["47:06", "育児との両立に関するコメント"],
    ["50:11", "入会後はどうやって相談できますか"]
  ]],
  ["後半", "51:34〜", [
    ["51:34", "いちばん利益が大きかった品物"],
    ["56:26", "時間が少なくても続けられますか"],
    ["59:15", "最初に取り組む30日間トレーニング"],
    ["1:00:57", "生徒3人からのメッセージ"],
    ["1:04:15", "りょうすけさんからのメッセージ"],
    ["1:05:52", "けいさんからのメッセージ"]
  ]]
];
const topics = [
  ["始めて1か月半の、売上と利益", "7:16",
    "登壇した3人が、取り組み始めて約1か月半で、それぞれ利益の合計が10万円を超えたと話しています。売れない時期に値段を見直した経験も紹介しています。"],
  ["仕事や家事の合間に、いつ作業している？", "14:13",
    "朝の光でまとめて撮影し、仕事の合間に編集して、夜に出品する。自分の生活に合わせて作業を分けている例を紹介します。"],
  ["入会前に気になったことと、費用のこと", "17:44",
    "費用への迷いや、ほかのスクールの面談を受けたうえで決めた理由を聞きました。費用の見通しについては、42:41からも話しています。"],
  ["何から出品を始めた？", "36:29",
    "3人とも、最初は主に家の不要品から出品。仕入れはそのあと少しずつ始めたそうです。"],
  ["いちばん印象に残った品物は？", "51:34",
    "アウトドア用のジャケット、長く使っていたメガネ、ご親族に頼まれたカメラ。実際に出品した品物の話を聞きました。"],
  ["時間が少なくても、続けられる？", "56:26",
    "写真だけ先に撮っておく、昼休みに出品の下準備をする。まとまった時間が取りにくいときに実践した工夫を紹介します。"],
  ["BUCKET LISTのお二人が感じたこと", "1:04:15",
    "時間を使って取り組んだ3人を見て感じたことや、家の品物を見直すことで得られた気づきを、お二人が話します。"]
];

const player = document.querySelector("#player");
const poster = document.querySelector("#play-full");
const status = document.querySelector("#player-status");

function seconds(time) {
  return time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function showExpired() {
  for (const item of document.querySelectorAll("[data-live]")) item.hidden = true;
  for (const item of document.querySelectorAll("[data-closed]")) item.hidden = false;
  player.replaceChildren();
}

function play(start) {
  if (Date.now() >= deadline) {
    showExpired();
    return;
  }

  const watch = new URL("https://www.youtube.com/watch");
  watch.searchParams.set("v", videoId);
  if (start) watch.searchParams.set("t", start + "s");
  if (window.location.protocol === "file:") {
    window.open(watch.href, "_blank", "noopener,noreferrer");
    return;
  }

  const frame = document.createElement("iframe");
  const url = new URL("https://www.youtube.com/embed/" + videoId);
  url.searchParams.set("rel", "0");
  url.searchParams.set("autoplay", "1");
  url.searchParams.set("playsinline", "1");
  if (start) url.searchParams.set("start", String(start));
  frame.src = url.href;
  frame.title = "12月12日 働き方の選択肢を広げる座談会";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
  frame.allowFullscreen = true;
  player.replaceChildren(frame);

  const fallback = document.querySelector("[data-video-out]");
  fallback.href = watch.href;
  for (const button of document.querySelectorAll("button[data-start]")) {
    if (Number(button.dataset.start) === start) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  status.textContent = start ? "選んだ場面の動画を開きました。" : "全編の動画を開きました。";
  frame.focus({preventScroll:true});
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  player.scrollIntoView({block:"center", behavior:reduced ? "instant" : "smooth"});
}

function timestampButton(time, title) {
  const button = element("button", "", "time-button");
  button.type = "button";
  button.dataset.start = seconds(time);
  button.append(element("span", time, "time"), element("span", title, "time-title"));
  button.addEventListener("click", () => play(seconds(time)));
  return button;
}

function appendTimes(list, items) {
  for (const [time, title] of items) {
    const row = document.createElement("li");
    row.append(timestampButton(time, title));
    list.append(row);
  }
}

appendTimes(document.querySelector("#highlights"), highlights);
for (const [title, start, items] of chapters) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const label = element("span", title + " ");
  label.append(element("small", start));
  summary.append(label);
  const list = element("ol", "", "chapter-list");
  appendTimes(list, items);
  details.append(summary, list);
  document.querySelector("#chapters").append(details);
}

for (const [title, time, description] of topics) {
  const details = document.createElement("details");
  const body = element("div", "", "topic-body");
  body.append(element("p", description));
  const button = element("button", time + "から動画で見る");
  button.type = "button";
  button.dataset.live = "";
  button.dataset.start = seconds(time);
  button.addEventListener("click", () => play(seconds(time)));
  body.append(button);
  details.append(element("summary", title), body);
  document.querySelector("#topics").append(details);
}
document.querySelector("#topics details").open = true;

poster.addEventListener("click", (event) => {
  event.preventDefault();
  play(0);
});

function checkDeadline() {
  if (Date.now() >= deadline) showExpired();
}
checkDeadline();
setInterval(checkDeadline, 15000);
document.addEventListener("visibilitychange", checkDeadline);
