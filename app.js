
"use strict";
/* ================================================================
   かな → モーラ / ローマ字 / 母音 変換（Muse版 kana.ts の移植）
   ================================================================ */
var SMALL_KANA = {"ゃ":1,"ゅ":1,"ょ":1,"ぁ":1,"ぃ":1,"ぅ":1,"ぇ":1,"ぉ":1,"ゎ":1};
function splitMorae(text){
  var morae = [], chars = String(text).split("");
  for (var i = 0; i < chars.length; i++){
    var ch = chars[i];
    if (SMALL_KANA[ch] && morae.length > 0) morae[morae.length - 1] += ch;
    else morae.push(ch);
  }
  return morae;
}
var ROMAJI_SINGLE = {
  "あ":"a","い":"i","う":"u","え":"e","お":"o",
  "か":"ka","き":"ki","く":"ku","け":"ke","こ":"ko",
  "が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go",
  "さ":"sa","し":"shi","す":"su","せ":"se","そ":"so",
  "ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo",
  "た":"ta","ち":"chi","つ":"tsu","て":"te","と":"to",
  "だ":"da","ぢ":"ji","づ":"zu","で":"de","ど":"do",
  "な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no",
  "は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho",
  "ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo",
  "ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po",
  "ま":"ma","み":"mi","む":"mu","め":"me","も":"mo",
  "や":"ya","ゆ":"yu","よ":"yo",
  "ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro",
  "わ":"wa","ゐ":"wi","ゑ":"we","を":"wo","ん":"n",
  "ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o",
  "ゃ":"ya","ゅ":"yu","ょ":"yo","ゎ":"wa","っ":"","ー":""
};
var SMALL_ROMAJI = {"ゃ":"ya","ゅ":"yu","ょ":"yo","ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o","ゎ":"wa"};
function romajiOf(mora){
  var single = ROMAJI_SINGLE[mora];
  if (single !== undefined) return single;
  if (mora.length === 2){
    var base = ROMAJI_SINGLE[mora.charAt(0)], small = SMALL_ROMAJI[mora.charAt(1)];
    if (base && small) return base.slice(0, -1) + small;
  }
  return mora;
}
function romajiBreakdown(text){
  return splitMorae(text).map(function(m){
    var r = romajiOf(m);
    return r === "" ? m : r;
  }).join(" ");
}
var VOWEL_OF_SMALL = {"ゃ":"a","ゅ":"u","ょ":"o","ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o","ゎ":"a"};
var VOWEL_KANA = {a:"あ", i:"い", u:"う", e:"え", o:"お"};
var SMALL_VOWEL_KANA = {a:"ぁ", i:"ぃ", u:"ぅ", e:"ぇ", o:"ぉ"};
function vowelOf(mora){
  if (mora === "ん" || mora === "っ" || mora === "ー") return null;
  var last = mora.charAt(mora.length - 1);
  if (mora.length === 2 && VOWEL_OF_SMALL[last]) return VOWEL_OF_SMALL[last];
  var romaji = ROMAJI_SINGLE[mora];
  if (!romaji) return null;
  var tail = romaji.charAt(romaji.length - 1);
  if ("aiueo".indexOf(tail) >= 0) return tail;
  return null;
}
function toVowelMorae(morae){
  var out = [], prevVowel = null;
  morae.forEach(function(mora){
    if (mora === "ん") out.push("ん");
    else if (mora === "っ") out.push("っ");
    else if (mora === "ー") out.push(prevVowel ? VOWEL_KANA[prevVowel] : "あ");
    else {
      var v = vowelOf(mora);
      if (v){ prevVowel = v; out.push(VOWEL_KANA[v]); }
      else out.push(mora);
    }
  });
  return out;
}
function stretchMora(mora){
  if (mora === "ん") return "んー";
  if (mora === "っ") return "っ";
  if (mora === "ー") return "ー";
  if ("あいうえお".indexOf(mora) >= 0) return mora + "ー";
  var v = vowelOf(mora);
  if (!v) return mora + "ー";
  return mora + SMALL_VOWEL_KANA[v] + "ー";
}
function cleanText(text){
  return String(text).replace(/[\s、。，．！？!?・…「」『』（）()]/g, "");
}
function kataToHira(s){
  return String(s).replace(/[\u30a1-\u30f6]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x60); });
}
function makeExercise(units, autoPassArr){
  var flat = [], unitOf = [];
  units.forEach(function(unit, ui){ unit.morae.forEach(function(m){ flat.push(m); unitOf.push(ui); }); });
  var autoPass = {};
  autoPassArr.forEach(function(m){ autoPass[m] = true; });
  return { units: units, autoPass: autoPass, flat: flat, unitOf: unitOf };
}
var AUTOPASS_BEATS = ["っ","ー"], AUTOPASS_VOWEL = ["っ"];
function vowelExercise(text){
  var vowels = toVowelMorae(splitMorae(cleanText(text)));
  return makeExercise(vowels.map(function(v){ return { display: v, morae: [v] }; }), AUTOPASS_VOWEL);
}
function originalExercise(text){
  var morae = splitMorae(cleanText(text));
  return makeExercise(morae.map(function(m){ return { display: m, morae: [m] }; }), AUTOPASS_BEATS);
}
function emotionExercise(text){
  var units = [], buf = "";
  function flush(){
    if (buf){ splitMorae(buf).forEach(function(m){ units.push({ display: m, morae: [m] }); }); buf = ""; }
  }
  var s = String(text).replace(/[\s！？!?]/g, "");
  for (var i = 0; i < s.length; i++){
    var ch = s.charAt(i);
    if (ch === "、" || ch === "。" || ch === "，"){ flush(); units.push({ display: ch, morae: [] }); }
    else buf += ch;
  }
  flush();
  return makeExercise(units, AUTOPASS_BEATS);
}
function slowExercise(text){
  var morae = splitMorae(cleanText(text));
  return makeExercise(morae.map(function(m){ return { display: stretchMora(m), morae: [m] }; }), AUTOPASS_BEATS);
}
function raRowExercise(rowKana){
  return makeExercise(rowKana.map(function(k){ return { display: "ら" + k, morae: ["ら", k] }; }), []);
}
function drillExercise(text){
  var morae = splitMorae(cleanText(text)), units = [];
  for (var i = 0; i < morae.length; i += 2){
    var pair = morae.slice(i, i + 2);
    units.push({ display: pair.join(""), morae: pair });
  }
  return makeExercise(units, []);
}
function transcriptToMorae(raw){
  var hiragana = kataToHira(String(raw));
  var kanaOnly = hiragana.replace(/[^ぁ-ゖー]/g, "");
  if (!kanaOnly) return [];
  return splitMorae(kanaOnly);
}
/* 認識マッチング：1モーラとばし許容、自動通過モーラはブロックしない */
function matchProgress(target, heard, autoPass, base){
  var ti = base, hi = 0, skipped = [];
  while (ti < target.length){
    var current = target[ti];
    if (current === undefined) break;
    if (autoPass[current]){ ti++; continue; }
    if (hi >= heard.length) break;
    var heardNow = heard[hi];
    if (heardNow === current){ ti++; hi++; continue; }
    var probe = ti + 1;
    while (probe < target.length && autoPass[target[probe]]) probe++;
    var afterNext = target[probe];
    if (afterNext !== undefined && heardNow === afterNext){ skipped.push(ti); ti = probe + 1; hi++; continue; }
    hi++;
  }
  return { matched: ti, skipped: skipped };
}
function isHiraganaText(text){ return /^[ぁ-ゖー\s、。，．！？!?]+$/.test(text); }
function vowelStringOf(text){ return toVowelMorae(splitMorae(cleanText(text))).join(""); }
function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

/* ================================================================
   音声入力モード（キーボードのディクテーション）マッチング
   iOSキーボードの音声入力で入力欄に入った文字列を正規化し、
   課題の許容形（モーラ列の配列）と照合して進捗インデックスを返す。
   漢字混じりの音声入力結果は、下の読み替え表でひらがなに戻してから
   照合する（長い表記から順に適用すること）。
   ================================================================ */
var DICT_READINGS = [
  ["有難う御座います","ありがとうございます"],
  ["有難うございます","ありがとうございます"],
  ["宜しくお願いします","よろしくおねがいします"],
  ["自爆少年花子くん","じばくしょうねんはなこくん"],
  ["自爆少年花子君","じばくしょうねんはなこくん"],
  ["お願いします","おねがいします"],
  ["御座います","ございます"],
  ["有難う","ありがとう"],
  ["有り難う","ありがとう"],
  ["助かる","たすかる"],
  ["宜しく","よろしく"],
  ["お願い","おねがい"],
  ["花子くん","はなこくん"],
  ["花子君","はなこくん"],
  ["少年","しょうねん"],
  ["自爆","じばく"],
  ["花子","はなこ"],
  ["赤い","あかい"],
  ["雨んぼ","あめんぼ"]
];
function dictToMorae(raw){
  var s = String(raw);
  DICT_READINGS.forEach(function(pair){
    s = s.split(pair[0]).join(pair[1]);
  });
  /* カタカナ→ひらがな・句読点/空白の除去・モーラ分割は transcriptToMorae が担う。
     長音「ー」はモーラとして残るが、matchProgress 側で余分なモーラとして
     読み飛ばされるため、表記揺れを吸収できる */
  return transcriptToMorae(s);
}
/* 課題の許容形：基本は課題のモーラ列そのもの。原文ステップ（母音モードの
   ステップ2・3）では母音列でも進められるよう、母音形も許容形に加える。
   どの許容形も課題のモーラ列と位置が1対1で対応する（同じ長さ）。 */
function dictTargetForms(exercise, job, step){
  var forms = [exercise.flat];
  if (job && job.sourceText && job.mode === "vowel" && step !== 1){
    forms.push(toVowelMorae(splitMorae(cleanText(job.sourceText))));
  }
  return forms;
}
/* 入力文字列から到達できる最大の進捗インデックスを返す（純粋関数） */
function dictMatchProgress(forms, autoPass, base, rawText){
  var heard = dictToMorae(rawText);
  if (!heard.length) return base;
  var best = base;
  for (var i = 0; i < forms.length; i++){
    var res = matchProgress(forms[i], heard, autoPass, base);
    if (res.matched > best) best = res.matched;
  }
  return best;
}

/* ============ 口の形ガイド（Muse版 MouthShape の移植） ============ */
var MOUTH_HINTS = {
  a:{ kana:"あ", hint:"口を縦に大きく開けて、下あごを下げて" },
  i:{ kana:"い", hint:"口を横に広げて、唇の両端を意識して" },
  u:{ kana:"う", hint:"唇を軽く突き出して、丸めて" },
  e:{ kana:"え", hint:"口角を上げて、笑顔の形で" },
  o:{ kana:"お", hint:"唇を少し突き出して、小さく丸めて" }
};
var MOUTH_GRIDS = {
  a:["...######...","..########..",".##......##.","##..RRRR..##","#...RRRR...#","#...RRRR...#","##..RRRR..##",".##......##.","..########..","...######..."],
  i:["............","##........##",".##########.","############","#WWWWWWWWWW#","############",".##########.","............","............","............"],
  u:["............","............",".....##.....","....#RR#....","....#RR#....",".....##.....","............","............","............","............"],
  e:["............","##........##",".##......##.","..########..","...######...","....#WW#....",".....##.....","............","............","............"],
  o:["............","....####....","...#....#...","...#.RR.#...","...#.RR.#...","...#....#...","....####....","............","............","............"]
};
function mouthSVG(vowel, size){
  size = size || 42;
  var grid = MOUTH_GRIDS[vowel], rects = "";
  for (var y = 0; y < grid.length; y++){
    var row = grid[y];
    for (var x = 0; x < row.length; x++){
      var ch = row.charAt(x);
      if (ch === ".") continue;
      var fill = ch === "#" ? "var(--ink)" : ch === "R" ? "var(--done)" : "var(--surface)";
      rects += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + fill + '"/>';
    }
  }
  return '<svg width="' + size + '" height="' + Math.round(size * 10 / 12) + '" viewBox="0 0 12 10" aria-hidden="true" style="image-rendering:pixelated; flex-shrink:0">' + rects + "</svg>";
}

/* ============ データ ============ */
var VOWEL_PRESETS = [
  { label:"おはようございます", text:"おはようございます" },
  { label:"ありがとうございます", text:"ありがとうございます" },
  { label:"ありがとう、助かるよ", text:"ありがとうたすかるよ" },
  { label:"あめんぼあかいな あいうえお", text:"あめんぼあかいなあいうえお" },
  { label:"よろしくお願いします", text:"よろしくおねがいします" }
];
var SLOW_PRESETS = [
  { label:"自爆少年花子くん", text:"じばくしょうねんはなこくん" },
  { label:"おはようございます", text:"おはようございます" },
  { label:"あめんぼあかいな", text:"あめんぼあかいな" },
  { label:"ありがとうございます", text:"ありがとうございます" }
];
var RA_ROWS = [
  { name:"さ行", kana:["さ","し","す","せ","そ"] },
  { name:"た行", kana:["た","ち","つ","て","と"] },
  { name:"か行", kana:["か","き","く","け","こ"] },
  { name:"な行", kana:["な","に","ぬ","ね","の"] },
  { name:"は行", kana:["は","ひ","ふ","へ","ほ"] },
  { name:"ま行", kana:["ま","み","む","め","も"] },
  { name:"や行", kana:["や","ゆ","よ"] },
  { name:"ら行", kana:["ら","り","る","れ","ろ"] },
  { name:"わ行", kana:["わ","を","ん"] },
  { name:"が行", kana:["が","ぎ","ぐ","げ","ご"] },
  { name:"ざ行", kana:["ざ","じ","ず","ぜ","ぞ"] },
  { name:"だ行", kana:["だ","ぢ","づ","で","ど"] },
  { name:"ば行", kana:["ば","び","ぶ","べ","ぼ"] },
  { name:"ぱ行", kana:["ぱ","ぴ","ぷ","ぺ","ぽ"] }
];
var DRILL_PRESETS = [
  { label:"だらだら くり返し", text:"だらだらだらだらだらだら" },
  { label:"たたら くり返し", text:"たたらたらたらたらたらたら" }
];
var MODE_LABELS = { vowel:"母音読み", slow:"遅読み", ra:"ら付け" };
var EMOTIONS = [
  { name:"丁寧に", tip:"一文字ずつ、相手に届けるように読んでみよう" },
  { name:"嬉しそうに", tip:"口角を上げて、明るい声で読んでみよう" },
  { name:"落ち着いて", tip:"ゆっくり、静かな声で読んでみよう" }
];
var WARMUP_JOB = { mode:"vowel", title:"あいうえおロングトーン", sessionBase:"あいうえおロングトーン", warmup:true };

/* ============ 保存（localStorage：既存キーを継続） ============ */
var LS_H = "katsuzetsu_history_v1", LS_C = "katsuzetsu_custom_v1";
var LS_MOTION = "katsuzetsu-motion", LS_VERDICT = "katsuzetsu-recognition-verdict";
function loadJSON(key, fallback){
  try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch(e){ return fallback; }
}
function saveJSON(key, val){ try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){} }
function todayKey(d){
  d = d || new Date();
  var m = ("0" + (d.getMonth() + 1)).slice(-2), dd = ("0" + d.getDate()).slice(-2);
  return d.getFullYear() + "-" + m + "-" + dd;
}
/* 認識不可の判定はアプリのバージョンとセットで保存する。バージョンが
   変わったら旧判定は無効化し、まず認識を試せる状態で開始する
   （旧判定が残っていると、開き直しても最初から声モードになってしまい
   クリーンな認識テストができないため）。 */
var APP_VERSION = "2026-12-09-v7";
function loadVerdict(){
  try {
    var raw = localStorage.getItem(LS_VERDICT);
    if (!raw) return false;
    var data = null;
    try { data = JSON.parse(raw); } catch(e){}
    if (!data || data.version !== APP_VERSION || data.verdict !== "unusable"){
      try { localStorage.removeItem(LS_VERDICT); } catch(e){}
      return false;
    }
    return true;
  } catch(e){ return false; }
}
function saveVerdict(unusable){
  try {
    if (unusable) localStorage.setItem(LS_VERDICT, JSON.stringify({ version: APP_VERSION, verdict: "unusable" }));
    else localStorage.removeItem(LS_VERDICT);
  } catch(e){}
}

/* ============ 録音（IndexedDB：端末内のみ） ============ */
var IDB_NAME = "katsuzetsu-recordings-db", IDB_STORE = "recordings";
function idbOpen(){
  return new Promise(function(resolve, reject){
    if (!window.indexedDB){ reject(new Error("no idb")); return; }
    var req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = function(){
      var db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE, { keyPath:"id", autoIncrement:true });
    };
    req.onsuccess = function(){ resolve(req.result); };
    req.onerror = function(){ reject(req.error); };
  });
}
function idbAdd(rec){
  return idbOpen().then(function(db){
    return new Promise(function(resolve, reject){
      var tx = db.transaction(IDB_STORE, "readwrite");
      var req = tx.objectStore(IDB_STORE).add(rec);
      req.onsuccess = function(){ resolve(req.result); };
      req.onerror = function(){ reject(req.error); };
    });
  });
}
function idbAll(){
  return idbOpen().then(function(db){
    return new Promise(function(resolve, reject){
      var req = db.transaction(IDB_STORE, "readonly").objectStore(IDB_STORE).getAll();
      req.onsuccess = function(){ resolve(req.result || []); };
      req.onerror = function(){ reject(req.error); };
    });
  }).catch(function(){ return []; });
}
function idbDelete(id){
  return idbOpen().then(function(db){
    return new Promise(function(resolve, reject){
      var tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = function(){ resolve(); };
      tx.onerror = function(){ reject(tx.error); };
    });
  }).catch(function(){});
}

/* ================================================================
   録音の再生：Web Audio API 経由（AudioContext + decodeAudioData +
   BufferSource）。audio 要素（HTMLAudioElement）は使わない。
   iOS Safari では HTMLAudioElement の再生が OS のオーディオ
   セッションを占有し、SpeechRecognition のマイク入力と競合して
   「audiostart は出るのに結果が来ない」状態になるため。
   AudioContext は再生ボタンが押されたときにだけ遅延生成する
   （認識を試すセッションでは、認識開始前に生成しない）。
   ================================================================ */
var playbackCtx = null, playbackSource = null, playbackBtn = null;
function stopPlayback(){
  if (playbackSource){ try { playbackSource.stop(); } catch(e){} playbackSource = null; }
  if (playbackBtn){ playbackBtn.textContent = "▶ 再生する"; playbackBtn = null; }
}
function playWithWebAudio(arrayBuffer, btn){
  if (playbackBtn === btn && playbackSource){ stopPlayback(); return; }
  stopPlayback();
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !arrayBuffer) return;
  if (!playbackCtx) playbackCtx = new AC();
  if (playbackCtx.state === "suspended"){ try { playbackCtx.resume(); } catch(e){} }
  /* decodeAudioData は渡したバッファを detach するのでコピーを渡す */
  playbackCtx.decodeAudioData(arrayBuffer.slice(0)).then(function(audioBuf){
    var src = playbackCtx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(playbackCtx.destination);
    src.onended = function(){
      if (playbackSource === src){
        playbackSource = null;
        if (playbackBtn === btn){ btn.textContent = "▶ 再生する"; playbackBtn = null; }
      }
    };
    playbackSource = src; playbackBtn = btn;
    btn.textContent = "⏹ とめる";
    src.start(0);
  }).catch(function(){
    if (playbackBtn === btn) playbackBtn = null;
    btn.textContent = "▶ 再生する";
  });
}
function blobToArrayBuffer(blob){
  if (blob.arrayBuffer) return blob.arrayBuffer();
  return new Promise(function(resolve, reject){
    var fr = new FileReader();
    fr.onload = function(){ resolve(fr.result); };
    fr.onerror = function(){ reject(fr.error); };
    fr.readAsArrayBuffer(blob);
  });
}

/* ============ うごき ON/OFF（保存対応） ============ */
var motionOn = true;
try { motionOn = localStorage.getItem(LS_MOTION) !== "off"; } catch(e){}
function applyMotion(){
  document.getElementById("app").classList.toggle("motion-off", !motionOn);
  var img = document.getElementById("scene-img");
  img.src = motionOn ? "./room-anim.gif" : "./room-poster.webp";
  var t = document.getElementById("motion-toggle");
  t.textContent = "うごき：" + (motionOn ? "ON" : "OFF");
  t.setAttribute("aria-pressed", motionOn ? "true" : "false");
}
document.getElementById("motion-toggle").addEventListener("click", function(){
  motionOn = !motionOn;
  try { localStorage.setItem(LS_MOTION, motionOn ? "on" : "off"); } catch(e){}
  applyMotion();
});

/* ================================================================
   音声エンジン：タップ直結開始＋第2次修正（2026-12-09 実機証拠）
   - マイクボタンのタップハンドラ内で await を挟まず同期的に
     SpeechRecognition を生成・start() する（ジェスチャー直結）。
     getUserMedia の声レベル確認は認識開始の前提にしない
     （同一セッションで先に getUserMedia を使うと認識に音が
     届かなくなる可能性への対策。声モード等で使った後は、
     再読み込みしてから認識を試すよう案内する）。
   - iOS Safari では interimResults=false（interim=true だと
     結果が返らない既知の問題への対策）。他では従来どおり true。
   - 認識インスタンスは再利用しない。開始・自動再開・再試行の
     たびに新しいインスタンスを生成し、進捗は committed に保持。
   - soundstart 無しで終わった／3秒来ない場合は、自動で1回だけ
     新インスタンスで再試行し、それでもダメなら声モードへ。
   - 判定保存は「タップ直結の再試行まで失敗した場合」のみ。
   ================================================================ */
function isStandalone(){
  if (window.navigator && window.navigator.standalone === true) return true;
  try { return !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches); }
  catch(e){ return false; }
}
function getRecognitionCtor(){
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}
/* iOS Safari 判定（UA）。iPadOS のデスクトップ表示UAもタッチ点数で拾う */
function isIOSDevice(){
  var ua = (window.navigator && window.navigator.userAgent) || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  if (/Macintosh/.test(ua) && window.navigator && window.navigator.maxTouchPoints > 1) return true;
  return false;
}
var IS_IOS = isIOSDevice();
var FATAL_ERRORS = { "not-allowed":1, "service-not-allowed":1, "network":1, "audio-capture":1, "language-not-supported":1 };
var VOICE_RMS_THRESHOLD = 0.045;
var PHASE_A_VOICE_MS = 500, PHASE_A_TIMEOUT_MS = 15000, RELEASE_SETTLE_MS = 350;
var SOUNDSTART_DEADLINE_MS = 3000, NO_SIGNAL_DEADLINE_MS = 3000, RESULT_AFTER_SPEECH_MS = 6000;
var VOICE_OFF_HYSTERESIS_MS = 600;

function createEngine(){
  var E = {
    mode: "tap", phase: "idle", active: false,
    heardText: "", heardMorae: [],
    level: 0, voiceOn: false, notice: null,
    recognitionUnavailable: false,
    diagnostics: freshDiag(),
    onState: null, onLevel: null, onHeard: null
  };
  function freshDiag(){
    return { micPermission:"unknown", voiceLevelOk:null, audioStart:false, soundStart:false, speechStart:false, resultCount:0, lastError:null, startMethod:"―", interim: IS_IOS ? "off" : "on", lastEvent:"―" };
  }
  var recog = null, wantActive = false, errorCount = 0;
  var noSoundRetryUsed = false, sessionStartAt = 0;
  var recogStartAt = 0, audioStartAt = null, speechStartAt = null;
  var gotSound = false, gotResult = false, deadTimer = null, restartTimer = null;
  var stream = null, audioCtx = null, rafId = null;
  var aboveSince = null, lastAboveAt = 0, sustainedMs = 0;
  var heardBase = 0, lastFullMorae = [];
  var committedMorae = [], committedText = "";
  var awaitingRetap = false, diagnosing = false;

  function emit(){ if (E.onState) E.onState(); }
  function patchDiag(p){ for (var k in p) E.diagnostics[k] = p[k]; emit(); }
  /* 診断用：最後に起きたイベント名と開始からの経過秒を記録する */
  function noteEvent(name){
    var t = sessionStartAt ? (Date.now() - sessionStartAt) / 1000 : 0;
    E.diagnostics.lastEvent = name + "（開始から" + t.toFixed(1) + "秒）";
  }
  function setMode(m){ E.mode = m; emit(); }

  function stopMonitor(){
    if (rafId !== null){ cancelAnimationFrame(rafId); rafId = null; }
    if (stream){ stream.getTracks().forEach(function(t){ t.stop(); }); stream = null; }
    if (audioCtx){ try { audioCtx.close(); } catch(e){} audioCtx = null; }
    aboveSince = null; sustainedMs = 0;
    E.level = 0; E.voiceOn = false;
    if (E.onLevel) E.onLevel();
  }
  function ensureMonitor(){
    if (stream) return Promise.resolve("ok");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve("unavailable");
    return navigator.mediaDevices.getUserMedia({ audio:true }).then(function(st){
      if (!wantActive){ st.getTracks().forEach(function(t){ t.stop(); }); return "denied"; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC){ st.getTracks().forEach(function(t){ t.stop(); }); return "unavailable"; }
      stream = st;
      audioCtx = new AC();
      var src = audioCtx.createMediaStreamSource(st);
      var analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      var data = new Uint8Array(analyser.fftSize);
      function tick(){
        analyser.getByteTimeDomainData(data);
        var sum = 0;
        for (var i = 0; i < data.length; i++){ var v = (data[i] - 128) / 128; sum += v * v; }
        var rms = Math.sqrt(sum / data.length);
        E.level = Math.min(1, rms * 4);
        var now = Date.now();
        if (rms > VOICE_RMS_THRESHOLD){
          if (aboveSince === null) aboveSince = now;
          lastAboveAt = now;
          sustainedMs = now - aboveSince;
          if (!E.voiceOn){ E.voiceOn = true; emit(); }
        } else if (now - lastAboveAt > VOICE_OFF_HYSTERESIS_MS){
          aboveSince = null; sustainedMs = 0;
          if (E.voiceOn){ E.voiceOn = false; emit(); }
        }
        if (E.onLevel) E.onLevel();
        rafId = requestAnimationFrame(tick);
      }
      tick();
      return "ok";
    }).catch(function(){ return "denied"; });
  }
  function clearDead(){ if (deadTimer !== null){ clearInterval(deadTimer); deadTimer = null; } }
  function stopRecognition(){
    clearDead();
    if (restartTimer !== null){ clearTimeout(restartTimer); restartTimer = null; }
    var r = recog; recog = null;
    if (r){
      r.onresult = null; r.onerror = null; r.onend = null;
      r.onaudiostart = null; r.onsoundstart = null; r.onspeechstart = null;
      try { r.stop(); } catch(e){}
    }
  }
  function startVoice(){
    return ensureMonitor().then(function(res){
      if (!wantActive) return;
      if (res === "ok"){
        patchDiag({ micPermission:"granted" });
        setMode("voice"); E.phase = "voice"; E.active = true; emit(); return;
      }
      patchDiag({ micPermission: res === "denied" ? "denied" : "unavailable" });
      setMode("tap"); E.phase = "tap"; E.active = false;
      E.notice = res === "denied"
        ? "マイクの許可が得られませんでした。ブラウザの設定でマイクを許可するか、「タップで次へ」で練習してね。"
        : "このブラウザではマイクが使えませんでした。「タップで次へ」ボタンで練習できます。";
      emit();
    });
  }
  function fallbackToVoice(reason){
    stopRecognition();
    /* 判定保存は handleRecognitionFailure（タップ直結の自動再試行まで失敗した場合）のみ。ここでは保存しない */
    E.recognitionUnavailable = true;
    E.notice = reason === "no-sound"
      ? "この環境では音声認識に声が届いていません。声で進むモードで練習できます。声を出すと文字が進むよ。"
      : reason === "dead"
        ? "音声認識が応答しなかったので、声で進むモードに切り替えたよ。この環境では声の大きさで文字が進みます。"
        : "この環境では音声認識が使えなかったので、声で進むモードに切り替えたよ。声を出すと文字が進みます。";
    emit();
    startVoice();
  }
  /* 認識が soundstart 無しで終わった／3秒来なかったときの処理：
     まず自動で1回だけ新しいインスタンスで再試行する（getUserMedia は
     呼ばない）。それでもダメなら判定を保存して声モードへ切り替える。
     声モードは getUserMedia を使うため、その後の認識再試行は
     ページを再読み込みしてから行うよう案内し、再読み込みボタンを出す。 */
  function handleRecognitionFailure(){
    if (diagnosing || !wantActive) return;
    stopRecognition();
    if (!noSoundRetryUsed){
      noSoundRetryUsed = true;
      E.notice = "音声認識が応答しなかったので、新しい認識でもう一度試しているよ…";
      emit();
      startRecognition(true);
      return;
    }
    /* 判定保存：タップ直結の自動再試行まで失敗した場合のみ */
    saveVerdict(true);
    E.recognitionUnavailable = true;
    E.notice = "音声認識に声が届かなかったよ。声で進むモードに切り替えるね。もう一度認識を試すときは、タブを閉じて開き直し、最初にマイクボタンを押して試してね（先に声で進むモードや録音の再生を使うと、音の仕組みが競合して認識が効かなくなることがあるよ）。";
    emit();
    startVoice();
  }
  /* 認識開始：毎回かならず新しいインスタンスを生成する（再利用しない）。
     preserve=true のときは committed の進捗を引き継ぐ（自動再開・再試行用）。
     この関数から start() までの経路で getUserMedia は呼ばない。 */
  function startRecognition(preserve){
    clearDead();
    var Ctor = getRecognitionCtor();
    if (!Ctor){ E.recognitionUnavailable = true; emit(); startVoice(); return; }
    if (!preserve){
      committedMorae = []; committedText = "";
      E.heardText = ""; E.heardMorae = [];
    } else {
      E.heardText = committedText;
      E.heardMorae = committedMorae.slice();
    }
    var r = new Ctor();
    recog = r;
    r.lang = "ja-JP";
    /* iOS Safari では interimResults=true だと結果が返らない既知の問題があるため off */
    r.interimResults = !IS_IOS;
    r.continuous = false; r.maxAlternatives = 1;
    recogStartAt = Date.now(); audioStartAt = null; speechStartAt = null;
    gotSound = false; gotResult = false; heardBase = 0; lastFullMorae = [];
    E.diagnostics.startMethod = "タップ直結";
    E.diagnostics.interim = IS_IOS ? "off" : "on";
    r.onaudiostart = function(){
      if (audioStartAt === null) audioStartAt = Date.now();
      noteEvent("audiostart");
      patchDiag({ audioStart:true, micPermission:"granted" });
    };
    r.onsoundstart = function(){ gotSound = true; noteEvent("soundstart"); patchDiag({ soundStart:true }); };
    r.onspeechstart = function(){
      if (speechStartAt === null) speechStartAt = Date.now();
      gotSound = true;
      noteEvent("speechstart");
      patchDiag({ speechStart:true, soundStart:true });
    };
    r.onresult = function(ev){
      /* interim / final どちらでもマッチングする。iOSは interim=false で final のみ来るため、
         isFinal を問わず全結果を集約して即座に onHeard へ渡す */
      gotSound = true; gotResult = true; errorCount = 0;
      noteEvent("result");
      E.diagnostics.resultCount += 1;
      var text = "";
      for (var i = 0; i < ev.results.length; i++){
        var alt = ev.results[i] && ev.results[i][0];
        if (alt) text += alt.transcript;
      }
      var full = transcriptToMorae(text);
      lastFullMorae = full;
      E.heardText = committedText + text;
      E.heardMorae = committedMorae.concat(full);
      emit();
      if (E.onHeard) E.onHeard();
    };
    r.onerror = function(ev){
      var err = (ev && ev.error) || "";
      noteEvent("error:" + (err || "unknown"));
      patchDiag({ lastError: err || null });
      if (err === "aborted" || err === "no-speech") return;
      if (FATAL_ERRORS[err]){ fallbackToVoice("error"); return; }
      errorCount++;
      if (errorCount >= 3) fallbackToVoice("error");
    };
    r.onend = function(){
      noteEvent("end");
      emit();
      if (!wantActive || recog !== r || diagnosing) return;
      recog = null;
      /* iOSは continuous=false で発話ごとに終了する。進捗（committed）を保持する */
      committedMorae = committedMorae.concat(lastFullMorae);
      committedText = E.heardText || committedText;
      lastFullMorae = [];
      if (!gotSound){
        /* soundstart 無しで終わった → 自動再試行（1回だけ）または声モードへ */
        handleRecognitionFailure();
        return;
      }
      if (restartTimer !== null) clearTimeout(restartTimer);
      restartTimer = setTimeout(function(){
        restartTimer = null;
        if (!wantActive || diagnosing) return;
        /* 再開も新しいインスタンスで行う */
        startRecognition(true);
      }, 200);
    };
    try { r.start(); }
    catch(e){ fallbackToVoice("error"); return; }
    setMode("recognition"); E.phase = "recognition"; E.active = true; emit();
    deadTimer = setInterval(function(){
      if (!wantActive || recog !== r || E.mode !== "recognition" || gotResult || diagnosing) return;
      var now = Date.now();
      if (!gotSound && now - recogStartAt >= SOUNDSTART_DEADLINE_MS){ handleRecognitionFailure(); return; }
      if (speechStartAt !== null && now - speechStartAt >= RESULT_AFTER_SPEECH_MS){ handleRecognitionFailure(); }
    }, 250);
  }
  /* 旧・直列化プローブの互換名：今はタップ直結開始そのもの */
  function runProbe(){ startRecognition(); }
  E.start = function(){
    /* 重要：この関数はマイクボタンのタップハンドラから同期的に呼ばれる。
       認識開始までの間に await / Promise / getUserMedia を挟まないこと。
       ここから startRecognition() までの経路はすべて同期でなければならない。 */
    E.notice = null;
    E.diagnostics = freshDiag();
    errorCount = 0;
    noSoundRetryUsed = false;
    sessionStartAt = Date.now();
    diagnosing = false;
    wantActive = true;
    if (isStandalone()){
      E.notice = "ホーム画面に追加したアプリ表示では、音声認識が動かないことがあるよ💦 認識を使いたいときはSafariのタブで開いてね。今回は「声で進むモード」で練習しよう。";
      emit();
      startVoice();
      return;
    }
    if (!getRecognitionCtor()){ E.recognitionUnavailable = true; emit(); startVoice(); return; }
    if (loadVerdict() && !awaitingRetap){
      E.recognitionUnavailable = true;
      E.notice = "前回の確認で、この環境では音声認識に声が届かなかったので、声で進むモードで始めるよ。環境が変わったら「音声認識をもう一度試す」で再確認できるよ。";
      emit();
      startVoice();
      return;
    }
    awaitingRetap = false;
    /* タップ直結：同期的に生成・start() する */
    startRecognition();
  };
  E.stop = function(){
    wantActive = false;
    diagnosing = false;
    stopRecognition();
    stopMonitor();
    E.active = false; E.phase = "idle"; emit();
  };
  E.restartListening = function(){
    heardBase = 0;
    committedMorae = []; committedText = ""; lastFullMorae = [];
    E.heardText = ""; E.heardMorae = [];
    errorCount = 0; emit();
  };
  E.switchToVoice = function(){
    E.notice = null;
    wantActive = true;
    diagnosing = false;
    awaitingRetap = false;
    stopRecognition();
    stopMonitor();
    committedMorae = []; committedText = ""; lastFullMorae = [];
    E.heardText = ""; E.heardMorae = [];
    emit();
    startVoice();
  };
  E.useTap = function(){
    E.stop();
    setMode("tap"); E.phase = "tap"; E.notice = null; emit();
  };
  /* 音声入力モード：認識もマイク監視も使わない。入力欄の input イベントで
     アプリ側（onDictInput）が進捗を進める。マイク許可は不要。 */
  E.useDictation = function(){
    E.notice = null;
    wantActive = false;
    diagnosing = false;
    awaitingRetap = false;
    stopRecognition();
    stopMonitor();
    committedMorae = []; committedText = ""; lastFullMorae = [];
    E.heardText = ""; E.heardMorae = [];
    E.active = false;
    setMode("dictation"); E.phase = "dictation"; emit();
  };
  E.retryRecognition = function(){
    /* このリンクのタップも新しいジェスチャー：同期的に直結再プローブする */
    saveVerdict(false);
    E.recognitionUnavailable = false;
    E.notice = null;
    E.diagnostics = freshDiag();
    errorCount = 0;
    noSoundRetryUsed = false;
    sessionStartAt = Date.now();
    diagnosing = false;
    awaitingRetap = false;
    stopRecognition();
    stopMonitor();
    committedMorae = []; committedText = ""; lastFullMorae = [];
    E.heardText = ""; E.heardMorae = [];
    wantActive = true;
    if (!getRecognitionCtor()){ E.recognitionUnavailable = true; emit(); startVoice(); return; }
    startRecognition();
  };
  return E;
}

/* ================================================================
   練習ステージ＋ラッパー（Muse版 Practice.tsx の移植）
   ================================================================ */
function $(id){ return document.getElementById(id); }
var VOICE_PACE_MS = { slow:700, normal:400, fast:250 };
var CONFETTI = [
  { left:"6%", color:"var(--teal)", delay:"0ms" }, { left:"18%", color:"var(--accent)", delay:"200ms" },
  { left:"30%", color:"#f2b950", delay:"450ms" }, { left:"44%", color:"var(--guide)", delay:"100ms" },
  { left:"57%", color:"var(--accent)", delay:"600ms" }, { left:"68%", color:"var(--teal)", delay:"300ms" },
  { left:"79%", color:"#f2b950", delay:"50ms" }, { left:"90%", color:"var(--guide)", delay:"500ms" }
];
function formatSeconds(total){
  var m = Math.floor(total / 60), s = total % 60;
  return m > 0 ? m + "分" + s + "秒" : s + "秒";
}

/* ---- アプリ全体の状態 ---- */
var App = {
  screen: null,          /* {queue, index, fromMenu} */
  job: null,
  step: 1,
  stageKey: 0,
  done: null,            /* StageStats | null */
  paceSec: 1.2,
  raSpeed: "normal",
  tempoLevel: 0,
  emotion: EMOTIONS[0],
  /* stage */
  engine: null,
  exercise: null,
  progress: 0, skipped: [], weak: {},
  started: false, startTime: null, elapsed: 0,
  guideIndex: 0, base: 0, completed: false, lastVowel: null,
  voicePace: "normal", lastVoiceAdvance: 0, verdictPending: false,
  timers: [],
  /* recorder */
  take: null, isRecording: false, recError: null, recSaved: false,
  mediaRecorder: null, recChunks: [], recStream: null
};
function stageTimer(fn, ms){ var id = setInterval(fn, ms); App.timers.push(id); return id; }
function clearStageTimers(){ App.timers.forEach(function(id){ clearInterval(id); }); App.timers = []; }

function currentExercise(){
  var job = App.job;
  if (!job || job.warmup) return null;
  if (job.mode === "vowel" && job.sourceText){
    if (App.step === 1) return vowelExercise(job.sourceText);
    if (App.step === 2) return originalExercise(job.sourceText);
    return emotionExercise(job.sourceText);
  }
  if (job.mode === "slow" && job.sourceText) return slowExercise(job.sourceText);
  return job.exercise || null;
}
function guidePaceMs(){
  var job = App.job;
  if (!job) return null;
  if (job.mode === "slow") return Math.round(App.paceSec * 1000);
  if (job.mode === "ra"){
    var base = App.raSpeed === "slow" ? 1400 : App.raSpeed === "fast" ? 550 : 900;
    return Math.round(base * Math.pow(0.9, App.tempoLevel));
  }
  return null;
}
function stageLabel(){
  var job = App.job;
  if (job.mode === "vowel" && !job.warmup){
    if (App.step === 1) return job.sessionBase + "（母音）";
    if (App.step === 2) return job.sessionBase + "（原文）";
    return job.sessionBase + "（感情：" + App.emotion.name + "）";
  }
  return job.sessionBase;
}

/* ---- 画面遷移 ---- */
function showView(name){
  $("view-home").classList.toggle("hidden", name !== "home");
  $("view-practice").classList.toggle("hidden", name !== "practice");
  $("view-test").classList.toggle("hidden", name !== "test");
  window.scrollTo(0, 0);
}
function startScreen(queue, fromMenu){
  App.screen = { queue: queue, index: 0, fromMenu: !!fromMenu };
  setupJob();
  showView("practice");
}
function setupJob(){
  teardownStage();
  stopPlayback();
  stopBreatheTimer();
  stopRecordingInternal();
  discardTake();
  App.job = App.screen.queue[App.screen.index];
  App.step = 1;
  App.done = null;
  App.tempoLevel = 0;
  App.emotion = EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)];
  App.stageKey++;
  $("complete-area").classList.add("hidden");
  $("complete-area").innerHTML = "";
  var chip = $("p-mode-chip");
  chip.textContent = App.job.warmup ? "ウォームアップ" : App.job.mode === "vowel" ? "① 母音読み" : App.job.mode === "slow" ? "② 遅読み" : "③ ら付け";
  renderBreathing();
  if (App.job.warmup){
    $("stage-area").classList.add("hidden");
    $("record-bar").classList.add("hidden");
    $("breathe-area").innerHTML = "";
    $("warmup-area").classList.remove("hidden");
    startWarmup();
  } else {
    $("warmup-area").classList.add("hidden");
    $("warmup-area").innerHTML = "";
    $("stage-area").classList.remove("hidden");
    $("record-bar").classList.remove("hidden");
    setupStage();
  }
}
function goHome(){
  teardownStage();
  stopPlayback();
  stopBreatheTimer();
  stopWarmup();
  stopRecordingInternal();
  App.screen = null; App.job = null;
  renderHome();
  showView("home");
}

/* ---- ステージ ---- */
function setupStage(){
  App.exercise = currentExercise();
  App.progress = 0; App.skipped = []; App.weak = {};
  App.started = false; App.startTime = null; App.elapsed = 0;
  App.guideIndex = 0; App.base = 0; App.completed = false; App.lastVowel = null;
  App.lastVoiceAdvance = 0;
  $("dict-input").value = ""; /* 入力欄は課題ごとにクリアする */
  /* 保存済みの認識不可判定があれば、マイク未使用のうちから案内と
     再試行ボタンを出す（マイク開始→停止を経ないと消せない導線にしない） */
  App.verdictPending = loadVerdict();
  App.engine = createEngine();
  var E = App.engine;
  E.onState = renderEngineUI;
  E.onLevel = renderMeters;
  E.onHeard = onHeard;
  renderHeader();
  applyProgress(0);
  renderTarget();
  renderEngineUI();
  /* 経過時間 */
  stageTimer(function(){
    if (App.started && !App.completed && App.startTime !== null){
      App.elapsed = Math.floor((Date.now() - App.startTime) / 1000);
      renderProgMeta();
    }
  }, 500);
  /* 声モード進行：声が出ている間、約0.4秒/モーラ */
  stageTimer(function(){
    if (!E || E.mode !== "voice" || !E.active || !E.voiceOn || App.completed) return;
    var now = Date.now();
    if (now - App.lastVoiceAdvance < VOICE_PACE_MS[App.voicePace]) return;
    App.lastVoiceAdvance = now;
    beginTimer();
    applyProgress(App.progress + 1);
    renderTarget();
    checkComplete();
  }, 160);
  /* カラオケガイド（遅読み・ら付け） */
  var gp = guidePaceMs();
  if (gp !== null){
    stageTimer(function(){
      if (!App.started || App.completed) return;
      App.guideIndex = Math.min(App.guideIndex + 1, Math.max(0, App.exercise.flat.length - 1));
      renderTarget();
    }, gp);
  }
}
function teardownStage(){
  clearStageTimers();
  if (App.engine){ App.engine.stop(); App.engine = null; }
}
function beginTimer(){
  if (App.startTime === null){ App.startTime = Date.now(); App.started = true; }
}
function applyProgress(desired){
  var ex = App.exercise, total = ex.flat.length, next = desired, guard = 0;
  while (next < total && guard++ < 10000){
    var m = ex.flat[next];
    if (m !== undefined && ex.autoPass[m] && next !== App.progress) next++;
    else break;
  }
  guard = 0;
  while (next < total && guard++ < 10000){
    var m2 = ex.flat[next];
    if (m2 !== undefined && ex.autoPass[m2]) next++;
    else break;
  }
  if (next <= App.progress) return;
  App.progress = next;
}
function onHeard(){
  var E = App.engine;
  if (!E || E.mode !== "recognition" || App.completed) return;
  if (!E.heardMorae.length) return;
  var res = matchProgress(App.exercise.flat, E.heardMorae, App.exercise.autoPass, App.base);
  if (res.matched > App.progress){
    beginTimer();
    App.progress = res.matched;
    renderTarget();
    checkComplete();
  }
}
/* 音声入力モード：入力欄の文字列を許容形と照合して進める。
   進捗は前進のみ（入力を消しても戻らない）。不一致はスキップに数えない。 */
function onDictInput(){
  var E = App.engine;
  if (!E || E.mode !== "dictation" || App.completed || App.done) return;
  var best = dictMatchProgress(
    dictTargetForms(App.exercise, App.job, App.step),
    App.exercise.autoPass, App.base, $("dict-input").value
  );
  if (best > App.progress){
    beginTimer();
    App.progress = best;
    renderTarget();
    checkComplete();
  }
}
function checkComplete(){
  var ex = App.exercise;
  if (App.progress >= ex.flat.length && ex.flat.length > 0 && !App.completed){
    App.completed = true;
    if (App.engine) App.engine.stop();
    var secs = App.startTime !== null ? Math.max(1, Math.round((Date.now() - App.startTime) / 1000)) : 0;
    var weakArr = Object.keys(App.weak);
    finishStage({ seconds: secs, skips: App.skipped.length, weakMorae: weakArr });
  }
}
function advanceOne(){
  if (App.completed || App.done) return;
  beginTimer();
  applyProgress(App.progress + 1);
  renderTarget();
  checkComplete();
}
/* スキップと苦手な音は、この手動ボタンからだけ記録する */
function skipOne(){
  if (App.completed || App.done) return;
  beginTimer();
  var cur = App.progress;
  if (cur < App.exercise.flat.length){
    var m = App.exercise.flat[cur];
    if (m !== undefined) App.weak[m] = true;
    if (App.skipped.indexOf(cur) < 0) App.skipped.push(cur);
    applyProgress(cur + 1);
    renderTarget();
    checkComplete();
  }
}
function backOne(){
  if (App.completed || App.done) return;
  var target = Math.max(0, App.progress - 1);
  App.progress = target;
  var si = App.skipped.indexOf(target);
  if (si >= 0){
    App.skipped.splice(si, 1);
    var m = App.exercise.flat[target];
    if (m !== undefined && !App.skipped.some(function(s){ return App.exercise.flat[s] === m; })) delete App.weak[m];
  }
  App.base = target;
  if (App.engine) App.engine.restartListening();
  renderTarget();
}

/* ---- ステージ描画 ---- */
function renderHeader(){
  var job = App.job, el = $("p-header"), html = "";
  if (job.mode === "vowel" && !job.warmup && job.sourceText){
    html += '<div class="px-card-flat head-card"><div class="dither-band"></div>';
    html += '<p class="step-lbl font-pixel">' + (App.step === 1 ? "ステップ1：母音だけで読もう" : App.step === 2 ? "ステップ2：原文で挑戦" : "ステップ3：感情を込めて原文を読む") + "</p>";
    html += '<p class="ttl">' + esc(job.title) + "</p>";
    if (App.step === 1){
      html += '<p class="romaji">ローマ字：' + esc(romajiBreakdown(job.sourceText)) + "</p>";
      html += '<p class="desc">母音（a i u e o）だけを声に出してね。「ん」は「ん」のまま、「っ」は息をつく小さな「っ」のまま。きゃ・しゅなどの拗音は母音ひとつ分だよ。いまの文字の母音に合わせて、下に口の形ガイドが出るよ。</p>';
    } else if (App.step === 2){
      html += '<p class="desc">こんどは原文のまま、はっきり読んでみよう。口の形ガイドも続けて出るよ。</p>';
    } else {
      html += '<span class="emotion-chip font-pixel">' + esc(App.emotion.name) + "</span>";
      html += '<p class="desc">' + esc(App.emotion.tip) + '。「、」のあとの<span class="font-pixel" style="color:var(--teal-deep); font-weight:700">◯</span>は一呼吸おく合図だよ。文の切れ目でも一呼吸おいてね。</p>';
    }
    html += "</div>";
  } else if (job.mode === "slow"){
    html += '<div class="px-card-flat head-card"><div class="dither-band"></div>';
    html += '<p class="step-lbl font-pixel">遅読み：ゆーっくり丁寧に</p>';
    html += '<p class="ttl">' + esc(job.title) + "</p>";
    html += '<p class="desc">ティールのガイドに合わせて、ひと文字ずつ伸ばして読んでね。</p>';
    html += '<label class="pace-ctl">ガイドのペース：1モーラ <span id="pace-val">' + App.paceSec.toFixed(1) + '</span> 秒<input type="range" id="pace-slider" min="0.6" max="2.0" step="0.1" value="' + App.paceSec + '" aria-label="ガイドのペース（1モーラあたりの秒数）" /></label>';
    html += "</div>";
  } else if (job.mode === "ra"){
    html += '<div class="px-card-flat head-card"><div class="dither-band"></div>';
    html += '<p class="step-lbl font-pixel">ら付け：先頭に「ら」を付けて</p>';
    html += '<p class="ttl">' + esc(job.title) + "</p>";
    html += '<div class="seg3" role="group" aria-label="ガイドの速さ">';
    [["slow","ゆっくり"],["normal","ふつう"],["fast","はやい"]].forEach(function(pair){
      html += '<button type="button" class="px-btn' + (App.raSpeed === pair[0] ? " selected" : "") + '" data-raspeed="' + pair[0] + '">' + pair[1] + "</button>";
    });
    html += "</div>";
    if (App.tempoLevel > 0) html += '<p style="margin-top:8px; font-size:.88rem; font-weight:700; color:var(--done)">テンポアップ中（Lv.' + (App.tempoLevel + 1) + "）— その調子！</p>";
    html += "</div>";
  }
  el.innerHTML = html;
  var slider = $("pace-slider");
  if (slider){
    slider.addEventListener("input", function(){
      App.paceSec = Number(slider.value);
      $("pace-val").textContent = App.paceSec.toFixed(1);
      /* ガイド間隔はステージ再構築で反映（現在位置は保持） */
      restartGuideTimer();
    });
  }
  var segBtns = el.querySelectorAll("[data-raspeed]");
  for (var i = 0; i < segBtns.length; i++){
    segBtns[i].addEventListener("click", function(){
      App.raSpeed = this.getAttribute("data-raspeed");
      renderHeader();
      restartGuideTimer();
    });
  }
}
function restartGuideTimer(){
  /* ペース変更時：タイマーを作り直すためステージのタイマーだけ再登録 */
  clearStageTimers();
  var E = App.engine;
  stageTimer(function(){
    if (App.started && !App.completed && App.startTime !== null){
      App.elapsed = Math.floor((Date.now() - App.startTime) / 1000);
      renderProgMeta();
    }
  }, 500);
  stageTimer(function(){
    if (!E || E.mode !== "voice" || !E.active || !E.voiceOn || App.completed) return;
    var now = Date.now();
    if (now - App.lastVoiceAdvance < VOICE_PACE_MS[App.voicePace]) return;
    App.lastVoiceAdvance = now;
    beginTimer();
    applyProgress(App.progress + 1);
    renderTarget();
    checkComplete();
  }, 160);
  var gp = guidePaceMs();
  if (gp !== null){
    stageTimer(function(){
      if (!App.started || App.completed || !App.exercise) return;
      App.guideIndex = Math.min(App.guideIndex + 1, Math.max(0, App.exercise.flat.length - 1));
      renderTarget();
    }, gp);
  }
}
function renderTarget(){
  var ex = App.exercise;
  if (!ex) return;
  var progress = App.progress, total = ex.flat.length;
  var charByChar = App.job.mode === "ra";
  var pauseMarks = App.job.mode === "vowel" && App.step === 3;
  var guideUnit = ex.unitOf[Math.min(Math.max(App.guideIndex, progress), Math.max(0, total - 1))] || 0;
  var gp = guidePaceMs();
  var html = "", cursor = 0;
  ex.units.forEach(function(unit, ui){
    var start = cursor; cursor += unit.morae.length; var end = cursor;
    var isDone = end <= progress, isCurrent = start <= progress && progress < end;
    var isGuide = gp !== null && ui === guideUnit && !isCurrent && !isDone;
    if (charByChar){
      html += '<span class="unit' + (isGuide ? " guide" : "") + '">';
      unit.morae.forEach(function(_m, ci){
        var idx = start + ci;
        var cls = idx < progress ? "ch done" : idx === progress ? "ch char-current" : "ch todo";
        html += '<span class="' + cls + '">' + esc(unit.display.charAt(ci)) + "</span>";
      });
      html += "</span>";
    } else {
      var cls2 = isDone ? "unit done" : isCurrent ? "unit char-current" : isGuide ? "unit guide" : "unit todo";
      html += '<span class="' + cls2 + '">' + esc(unit.display);
      if (pauseMarks && unit.morae.length === 0) html += '<span class="pause-mark font-pixel">◯</span>';
      html += "</span>";
    }
  });
  $("target").innerHTML = html;
  $("hp-fill").style.width = (total ? (progress / total) * 100 : 0) + "%";
  renderProgMeta();
  /* 口の形ガイド：現在のモーラの母音に連動 */
  var m = ex.flat[progress];
  var v = m !== undefined ? vowelOf(m) : null;
  if (v) App.lastVowel = v;
  var showGuide = App.job.mode === "vowel" && App.lastVowel;
  $("mouth-guide").classList.toggle("hidden", !showGuide);
  $("mascot-msg").classList.toggle("hidden", !!showGuide);
  if (showGuide){
    $("mouth-svg").innerHTML = mouthSVG(App.lastVowel, 42);
    $("mouth-title").textContent = "「" + MOUTH_HINTS[App.lastVowel].kana + "」の口";
    $("mouth-hint").textContent = MOUTH_HINTS[App.lastVowel].hint;
  }
  updateMascotState();
}
function renderProgMeta(){
  var ex = App.exercise;
  if (!ex) return;
  var txt = App.progress + " / " + ex.flat.length + " モーラ";
  if (App.started) txt += " ・ " + formatSeconds(App.elapsed);
  if (App.skipped.length > 0) txt += " ・ とばした音 " + App.skipped.length + "つ";
  $("prog-meta").textContent = txt;
}
function updateMascotState(){
  var E = App.engine, img = $("p-mascot");
  var singing = !!(E && E.active && (E.voiceOn || (E.mode === "recognition" && E.heardMorae.length > 0)));
  img.className = "pixelated " + (singing ? "mascot-sing" : "mascot-bob");
  $("mascot-notes").classList.toggle("hidden", !singing);
  if (!($("mouth-guide").classList.contains("hidden"))){ /* ガイド表示中はメッセージ不要 */ }
  else $("mascot-msg").textContent = singing ? "いい感じ！そのまま読み進めてね。" : "マイクをはじめて、声に出して読んでみよう。";
}
function renderMeters(){
  var E = App.engine;
  if (!E) return;
  var pct = Math.round(E.level * 100) + "%";
  $("check-meter").style.width = pct;
  $("voice-meter").style.width = pct;
  $("check-note").textContent = E.voiceOn ? "声が届いてるよ！そのまま少し続けてね" : "声を出すとメーターが動くよ";
}
function renderEngineUI(){
  var E = App.engine;
  if (!E) return;
  var badge = $("engine-badge");
  badge.textContent = E.phase === "checking" ? "マイク確認中"
    : E.phase === "needs-retap" ? "再タップ待ち（タップ直結で再開）"
    : E.mode === "recognition" ? "音声認識モード"
    : E.mode === "voice" ? (E.recognitionUnavailable ? "声で進むモード（この環境では音声認識が使えません）" : "声で進むモード")
    : E.mode === "dictation" ? "音声入力モード（キーボードの音声入力で進むよ）"
    : "タップモード";
  $("live-badge").classList.toggle("hidden", !E.active);
  $("check-panel").classList.toggle("hidden", E.phase !== "checking");
  /* 診断表示 */
  var d = E.diagnostics;
  var showDiag = E.phase === "checking" || E.phase === "needs-retap" || E.mode === "recognition" || E.mode === "voice" || E.recognitionUnavailable || d.micPermission !== "unknown" || d.lastError !== null || (d.startMethod && d.startMethod !== "―");
  var diag = $("diag-line");
  diag.classList.toggle("hidden", !showDiag);
  if (showDiag){
    diag.textContent = "エンジン状態：マイク許可 " + (d.micPermission === "granted" ? "○" : d.micPermission === "denied" ? "×" : d.micPermission === "unavailable" ? "―" : "…")
      + " ・ 声レベル確認 " + (d.voiceLevelOk === null ? "―" : d.voiceLevelOk ? "○" : "×")
      + " ・ audiostart " + (d.audioStart ? "○" : "×")
      + " ・ soundstart " + (d.soundStart ? "○" : "×")
      + " ・ speechstart " + (d.speechStart ? "○" : "×")
      + " ・ 認識結果 " + d.resultCount + "件"
      + " ・ 開始方法: " + (d.startMethod || "―")
      + " ・ interim: " + (d.interim || "―")
      + " ・ 最後のイベント: " + (d.lastEvent || "―")
      + (d.lastError ? " ・ エラー：" + d.lastError : "");
  }
  /* 声モードUI */
  $("voice-ctl").classList.toggle("hidden", E.mode !== "voice");
  if (E.mode === "voice"){
    $("voice-note").textContent = E.active
      ? "声が出ているあいだ、1モーラ約" + (VOICE_PACE_MS[App.voicePace] / 1000).toFixed(2).replace(/0$/, "") + "秒のペースで文字が進むよ。声が止まると少し待ってから止まります"
      : "マイクをはじめると、声の大きさがここに出るよ";
  }
  /* 音声入力モード */
  $("dict-ctl").classList.toggle("hidden", E.mode !== "dictation");
  /* 認識結果 */
  $("recog-box").classList.toggle("hidden", E.mode !== "recognition");
  if (E.mode === "recognition") $("recog-text").textContent = E.heardText || "（まだ聞き取っていません）";
  /* お知らせ */
  var nb = $("notice-box");
  nb.classList.toggle("hidden", !E.notice);
  if (E.notice) nb.textContent = E.notice;
  /* マイクボタン */
  var mb = $("btn-mic");
  if (E.active){ mb.textContent = "⏹ とめる"; mb.classList.remove("accent"); }
  else { mb.textContent = "🎤 マイクをはじめる"; mb.classList.add("accent"); }
  $("btn-back1").disabled = App.progress === 0;
  /* モード切替リンク */
  $("link-to-voice").classList.toggle("hidden", !(E.mode === "recognition" || E.mode === "dictation" || E.phase === "needs-retap"));
  $("link-to-dict").classList.toggle("hidden", E.mode === "dictation");
  $("link-retry-recog").classList.toggle("hidden", !(E.recognitionUnavailable && E.mode !== "recognition"));
  /* 判定が残っている場合は、開いた時点から目立つボタンで再試行できるようにする */
  $("verdict-banner").classList.toggle("hidden", !App.verdictPending);
  $("btn-retry-recog-big").classList.toggle("hidden", !((E.recognitionUnavailable || App.verdictPending) && E.mode !== "recognition"));
  $("link-to-tap").classList.toggle("hidden", E.mode === "tap" && E.phase !== "needs-retap");
  /* 声レベル確認（getUserMedia）を使った後は、再読み込みしてからの認識再試行が確実 */
  $("btn-reload-page").classList.toggle("hidden", !(E.recognitionUnavailable && E.mode === "voice"));
  renderMeters();
  updateMascotState();
}

/* ---- ステージ完了 → 記録＆完了パネル ---- */
function saveSessionRecord(mode, label, stats){
  var history = loadJSON(LS_H, []);
  history.push({ date: todayKey(), ts: Date.now(), mode: mode, label: label, seconds: stats.seconds, skips: stats.skips, weak: stats.weakMorae.slice() });
  saveJSON(LS_H, history);
}
function finishStage(stats){
  App.done = stats;
  if (App.isRecording) stopRecording();
  saveSessionRecord(App.job.mode, stageLabel(), stats);
  renderComplete();
}
function renderComplete(){
  var stats = App.done, job = App.job;
  teardownStage();
  $("stage-area").classList.add("hidden");
  $("record-bar").classList.add("hidden");
  $("breathe-area").innerHTML = "";
  var isVowelStep1 = job.mode === "vowel" && !job.warmup && App.step === 1;
  var isVowelStep2 = job.mode === "vowel" && !job.warmup && App.step === 2;
  var isFinalStage = !isVowelStep1 && !isVowelStep2;
  var scr = App.screen;
  var hasNext = scr && scr.index < scr.queue.length - 1;
  var isMenuFinal = scr && scr.fromMenu && !hasNext;
  var confetti = CONFETTI.map(function(c){
    return '<span class="confetti-piece" style="left:' + c.left + "; background:" + c.color + "; animation-delay:" + c.delay + '"></span>';
  }).join("");
  var weakHtml = "";
  if (stats.weakMorae.length){
    weakHtml = '<div style="margin-top:16px"><p class="font-pixel" style="font-size:.85rem; color:var(--dim)">あと少しだった音</p><div class="chips" style="justify-content:center">'
      + stats.weakMorae.map(function(m){ return '<span class="px-chip chip-weak">' + esc(m) + "</span>"; }).join("") + "</div></div>";
  }
  var takeHtml = "";
  if (App.take || App.recError){
    takeHtml = '<div class="px-card-flat take-box"><p class="font-pixel" style="font-size:.85rem; color:var(--teal-deep)">今日の声を聞いてみよう</p>';
    if (App.recError) takeHtml += '<p style="font-size:.9rem; margin-top:4px">' + esc(App.recError) + "</p>";
    if (App.take){
      takeHtml += '<div style="margin-top:8px"><button type="button" class="px-btn" id="btn-play-take" style="font-size:.9rem; padding:10px 16px">▶ 再生する</button></div>';
      if (App.recSaved){
        takeHtml += '<p class="saved-line">✓ 保存したよ。ホームの「録音ききくらべ」でいつでも聞けるよ</p>';
      } else {
        takeHtml += '<div class="tb-btns"><button type="button" class="px-btn teal" id="btn-save-take" style="font-size:.9rem; padding:10px 16px">💾 保存する</button>'
          + '<button type="button" class="px-btn" id="btn-discard-take" style="font-size:.9rem; padding:10px 16px">🗑 保存しない</button></div>'
          + '<p class="tb-note">保存先はこの端末のブラウザ内（IndexedDB）だよ。「保存する」を押さなければ残らないよ。</p>';
      }
    }
    takeHtml += "</div>";
  }
  var html = '<div class="px-card complete-card"><div class="dither-band"></div><div class="confetti-zone">' + confetti + "</div>"
    + '<img class="joy pixelated mascot-joy" src="./mascot-joy.webp" alt="" />'
    + '<p class="stars"><span class="celebrate-star" style="color:var(--done)">★</span> <span class="celebrate-star" style="color:var(--guide); animation-delay:120ms">★</span> <span class="celebrate-star" style="color:var(--done); animation-delay:240ms">★</span></p>'
    + '<h2 class="font-pixel">クリア！おつかれさま</h2>'
    + '<p style="color:var(--dim)">' + esc(stageLabel()) + " ・ " + formatSeconds(stats.seconds)
    + (stats.skips > 0 ? " ・ とばした音 " + stats.skips + "つ（あと少しの音だね）" : " ・ とばさず全部読めたね") + "</p>"
    + weakHtml + takeHtml;
  if (isFinalStage && isMenuFinal){
    html += '<div class="px-card-flat" style="margin:20px auto 0; max-width:440px; padding:12px 16px; background:var(--lav); font-weight:700">今日の3分メニューはここまで。今日はここまででOKだよ。よくがんばったね。</div>';
  }
  html += '<div style="margin:24px auto 0; max-width:440px; display:flex; flex-direction:column; gap:12px">';
  if (isVowelStep1){
    html += '<button type="button" class="px-btn accent big" id="btn-next-step">ステップ2：原文で挑戦する ›</button>';
  } else if (isVowelStep2){
    html += '<button type="button" class="px-btn accent big" id="btn-next-step">ステップ3：感情を込めて読む ›</button>';
  } else {
    if (hasNext) html += '<button type="button" class="px-btn accent big" id="btn-menu-next">つぎの練習へ ›</button>';
    html += '<button type="button" class="px-btn big" id="btn-retry">🔁 ' + (job.mode === "ra" ? "もう一度（テンポアップ）" : "もう一度") + "</button>";
  }
  html += '<button type="button" class="link-btn" id="btn-done-home" style="justify-content:center">🏠 ホームへもどる</button>';
  html += '<p style="font-size:.85rem; color:var(--dim)">✓ 練習を記録したよ</p>';
  html += "</div></div>";
  var area = $("complete-area");
  area.innerHTML = html;
  area.classList.remove("hidden");
  area.scrollIntoView({ behavior:"smooth", block:"center" });
  var ns = $("btn-next-step");
  if (ns) ns.addEventListener("click", function(){ goNextStep(App.step + 1); });
  var mn = $("btn-menu-next");
  if (mn) mn.addEventListener("click", function(){
    App.screen.index++;
    setupJob();
  });
  var rt = $("btn-retry");
  if (rt) rt.addEventListener("click", function(){
    if (App.job.mode === "ra") App.tempoLevel++;
    var keepTempo = App.tempoLevel;
    setupJob();
    App.tempoLevel = keepTempo;
    renderHeader();
    restartGuideTimer();
  });
  $("btn-done-home").addEventListener("click", goHome);
  var pt = $("btn-play-take");
  if (pt) pt.addEventListener("click", function(){
    if (!App.take || !App.take.blob) return;
    blobToArrayBuffer(App.take.blob).then(function(buf){ playWithWebAudio(buf, pt); }).catch(function(){});
  });
  var sv = $("btn-save-take");
  if (sv) sv.addEventListener("click", saveTake);
  var dc = $("btn-discard-take");
  if (dc) dc.addEventListener("click", function(){ discardTake(); renderCompleteRefreshTake(); });
}
function renderCompleteRefreshTake(){
  /* 保存/破棄後に完了パネルだけ再描画（記録は二重保存しない） */
  var area = $("complete-area");
  if (!App.done || area.classList.contains("hidden")) return;
  var stats = App.done;
  /* take部分のみ差し替える簡易処理：パネル全体を再描画するが finishStage は呼ばない */
  var keepDone = App.done;
  renderComplete();
  App.done = keepDone;
}
function goNextStep(nextStep){
  discardTake();
  App.step = nextStep;
  App.done = null;
  $("complete-area").classList.add("hidden");
  $("complete-area").innerHTML = "";
  $("stage-area").classList.remove("hidden");
  $("record-bar").classList.remove("hidden");
  renderBreathing();
  setupStage();
}

/* ---- 腹式呼吸ガイド ---- */
var breatheState = { open:false, running:false, phaseIndex:0, remain:4, finished:false, timer:null, endAt:0 };
var BREATHE_PHASES = [
  { label:"吸う", sub:"お腹をふくらませながら", out:false },
  { label:"吐く", sub:"お腹をへこませながら、ゆっくり", out:true },
  { label:"吸う", sub:"お腹をふくらませながら", out:false },
  { label:"吐く", sub:"お腹をへこませながら、ゆっくり", out:true }
];
function renderBreathing(){
  var area = $("breathe-area");
  stopBreatheTimer();
  breatheState = { open:false, running:false, phaseIndex:0, remain:4, finished:false, timer:null, endAt:0 };
  area.innerHTML = '<div class="px-card-flat breathe-card" style="display:flex; align-items:center; gap:12px">'
    + '<span style="font-size:1.4rem">🌬️</span>'
    + '<p style="flex:1; min-width:0; font-size:.88rem; line-height:1.6; margin:0"><span class="font-pixel" style="font-weight:700">練習の前に：腹式呼吸</span><span style="display:block; color:var(--dim)">お腹から声を出すと、響きと安定感が増すよ。4秒吸って4秒吐く×2回。</span></p>'
    + '<button type="button" class="px-btn teal" id="btn-breathe-start" style="flex-shrink:0; padding:8px 16px">はじめる</button></div>';
  $("btn-breathe-start").addEventListener("click", openBreathing);
}
function stopBreatheTimer(){ if (breatheState.timer){ clearInterval(breatheState.timer); breatheState.timer = null; } }
function openBreathing(){
  breatheState.open = true; breatheState.finished = false; breatheState.phaseIndex = 0; breatheState.running = true;
  drawBreathing();
  breatheState.endAt = Date.now() + 4000;
  breatheState.remain = 4;
  breatheState.timer = setInterval(function(){
    var left = breatheState.endAt - Date.now();
    if (left <= 0){
      var next = breatheState.phaseIndex + 1;
      if (next >= BREATHE_PHASES.length){
        breatheState.running = false; breatheState.finished = true;
        stopBreatheTimer(); drawBreathing(); return;
      }
      breatheState.phaseIndex = next;
      breatheState.endAt = Date.now() + 4000;
      breatheState.remain = 4;
      drawBreathing();
    } else {
      var r = Math.ceil(left / 1000);
      if (r !== breatheState.remain){ breatheState.remain = r; drawBreathing(); }
      else drawBreathingCircle();
    }
  }, 200);
  drawBreathingCircle();
}
function drawBreathingCircle(){
  var c = $("breathe-circle");
  if (!c) return;
  var phase = BREATHE_PHASES[breatheState.phaseIndex];
  var elapsed = 4000 - (breatheState.endAt - Date.now());
  var t = Math.max(0, Math.min(1, elapsed / 4000));
  var stepped = Math.round(t * 10) / 10;
  var scale = phase.out ? 1 - 0.45 * stepped : 0.55 + 0.45 * stepped;
  c.style.transform = "scale(" + scale + ")";
}
function drawBreathing(){
  var area = $("breathe-area");
  if (breatheState.finished){
    area.innerHTML = '<div class="px-card-flat breathe-open"><div style="display:flex; justify-content:space-between; align-items:center"><p class="font-pixel" style="font-size:.85rem; color:var(--teal-deep)">腹式呼吸ガイド</p><button type="button" class="del-btn" id="btn-breathe-close" aria-label="呼吸ガイドをとじる">✕</button></div><p style="font-weight:700; padding:12px 0">OK！お腹の力で、この調子で声を出してみよう。</p></div>';
  } else {
    var phase = BREATHE_PHASES[breatheState.phaseIndex];
    area.innerHTML = '<div class="px-card-flat breathe-open"><div style="display:flex; justify-content:space-between; align-items:center"><p class="font-pixel" style="font-size:.85rem; color:var(--teal-deep)">腹式呼吸ガイド</p><button type="button" class="del-btn" id="btn-breathe-close" aria-label="呼吸ガイドをとじる">✕</button></div>'
      + '<div class="breathe-circle-wrap"><div class="breathe-circle" id="breathe-circle"></div><div class="breathe-txt"><span class="font-pixel" style="font-size:1.4rem">' + phase.label + '</span><span class="font-pixel" style="font-size:1.1rem" id="breathe-remain">' + breatheState.remain + "</span></div></div>"
      + '<p style="font-size:.88rem; font-weight:700">' + phase.sub + '</p>'
      + '<p class="font-pixel" style="font-size:.72rem; color:var(--dim)">' + (breatheState.phaseIndex + 1) + " / " + BREATHE_PHASES.length + "</p>"
      + '<button type="button" class="link-btn" id="btn-breathe-skip">スキップして練習へ</button></div>';
    drawBreathingCircle();
    var rem = $("breathe-remain");
    if (rem) rem.textContent = breatheState.remain;
  }
  var close = $("btn-breathe-close");
  if (close) close.addEventListener("click", function(){ stopBreatheTimer(); renderBreathing(); });
  var skip = $("btn-breathe-skip");
  if (skip) skip.addEventListener("click", function(){ stopBreatheTimer(); renderBreathing(); });
}

/* ---- 録音（任意・保存は明示タップ時のみIndexedDB） ---- */
function discardTake(){
  if (App.take){ try { URL.revokeObjectURL(App.take.url); } catch(e){} App.take = null; }
  App.recSaved = false;
}
function stopRecStream(){
  if (App.recStream){ App.recStream.getTracks().forEach(function(t){ t.stop(); }); App.recStream = null; }
}
function stopRecordingInternal(){
  var rec = App.mediaRecorder;
  if (rec && rec.state !== "inactive"){ rec.onstop = null; try { rec.stop(); } catch(e){} }
  App.mediaRecorder = null;
  stopRecStream();
  App.isRecording = false;
  updateRecordBar();
}
function updateRecordBar(){
  var btn = $("btn-record"), note = $("record-note"), err = $("record-err");
  if (!btn) return;
  if (App.isRecording){
    btn.textContent = "⏹ 録音をとめる";
    btn.classList.add("btn-rec-on"); btn.classList.add("px-btn");
    btn.style.background = "var(--done)"; btn.style.color = "#fff";
    note.textContent = "録音中…終わったら自動で止まるよ";
  } else {
    btn.textContent = "● 録音する";
    btn.style.background = ""; btn.style.color = "";
    note.textContent = App.take ? "録音できたよ。クリア後の画面で聞いて、保存するか選んでね" : "声を残したいときだけ。保存はクリア後に選べるよ";
  }
  err.classList.toggle("hidden", !App.recError);
  if (App.recError) err.textContent = App.recError;
}
function startRecording(){
  App.recError = null; updateRecordBar();
  if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    App.recError = "この環境では録音が使えなかったよ。練習はそのまま続けられるよ。";
    updateRecordBar(); return;
  }
  navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
    App.recStream = stream;
    var mime = "";
    try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4")) mime = "audio/mp4"; } catch(e){}
    var recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    App.recChunks = [];
    recorder.ondataavailable = function(e){ if (e.data && e.data.size > 0) App.recChunks.push(e.data); };
    recorder.onstop = function(){
      var blob = new Blob(App.recChunks, { type: recorder.mimeType || "audio/mp4" });
      stopRecStream();
      App.isRecording = false;
      if (blob.size > 0){
        discardTake();
        App.take = { url: URL.createObjectURL(blob), blob: blob, mimeType: blob.type };
      }
      if (App.done) renderCompleteRefreshTake();
      else updateRecordBar();
    };
    App.mediaRecorder = recorder;
    recorder.start();
    App.isRecording = true;
    updateRecordBar();
  }).catch(function(){
    stopRecStream();
    App.recError = "マイクの許可が得られなくて録音できなかったよ。練習はそのまま続けられるよ。";
    updateRecordBar();
  });
}
function stopRecording(){
  var rec = App.mediaRecorder;
  if (rec && rec.state !== "inactive") rec.stop();
  else { stopRecStream(); App.isRecording = false; updateRecordBar(); }
}
function saveTake(){
  var t = App.take;
  if (!t) return;
  var label = stageLabel();
  var bufPromise;
  if (t.blob.arrayBuffer) bufPromise = t.blob.arrayBuffer();
  else bufPromise = new Promise(function(resolve, reject){
    var fr = new FileReader();
    fr.onload = function(){ resolve(fr.result); };
    fr.onerror = function(){ reject(fr.error); };
    fr.readAsArrayBuffer(t.blob);
  });
  bufPromise.then(function(buf){
    return idbAdd({ label: label, day: todayKey(), ts: Date.now(), mimeType: t.mimeType, data: buf });
  }).then(function(){
    App.recSaved = true;
    renderCompleteRefreshTake();
  }).catch(function(){
    App.recError = "保存できなかったよ。もう一度試してみてね。";
    renderCompleteRefreshTake();
  });
}

/* ---- ウォームアップ：あいうえお各3秒ロングトーン ---- */
var WU = { active:false, phase:"ready", index:0, progressMs:0, level:0, voiceOn:false, micError:null, holding:false,
           stream:null, ctx:null, raf:null, voiceRef:false, holdRef:false, progRef:0, idxRef:0, startAt:null, doneFlag:false, timer:null };
var WU_VOWELS = ["a","i","u","e","o"], WU_HOLD_MS = 3000;
function stopWarmup(){
  if (WU.raf !== null){ cancelAnimationFrame(WU.raf); WU.raf = null; }
  if (WU.timer){ clearInterval(WU.timer); WU.timer = null; }
  if (WU.stream){ WU.stream.getTracks().forEach(function(t){ t.stop(); }); WU.stream = null; }
  if (WU.ctx){ try { WU.ctx.close(); } catch(e){} WU.ctx = null; }
  WU.active = false; WU.voiceRef = false;
}
function startWarmup(){
  stopWarmup();
  WU = { active:true, phase:"ready", index:0, progressMs:0, level:0, voiceOn:false, micError:null, holding:false,
         stream:null, ctx:null, raf:null, voiceRef:false, holdRef:false, progRef:0, idxRef:0, startAt:null, doneFlag:false, timer:null };
  drawWarmup();
}
function wuStartMic(){
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    WU.micError = "この環境ではマイクが使えなかったので、ボタンを押し続けて進める形にしたよ。";
    drawWarmup(); return;
  }
  navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
    WU.stream = stream;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error("no ctx");
    var ctx = new AC(); WU.ctx = ctx;
    var src = ctx.createMediaStreamSource(stream);
    var analyser = ctx.createAnalyser(); analyser.fftSize = 512;
    src.connect(analyser);
    var data = new Uint8Array(analyser.fftSize);
    (function tick(){
      analyser.getByteTimeDomainData(data);
      var sum = 0;
      for (var i = 0; i < data.length; i++){ var v = (data[i] - 128) / 128; sum += v * v; }
      var rms = Math.sqrt(sum / data.length);
      WU.level = Math.min(1, rms * 4);
      var on = rms > VOICE_RMS_THRESHOLD;
      WU.voiceRef = on; WU.voiceOn = on;
      drawWarmupMeter();
      WU.raf = requestAnimationFrame(tick);
    })();
  }).catch(function(){
    WU.micError = "マイクの許可が得られなかったので、ボタンを押し続けて進める形にしたよ。";
    drawWarmup();
  });
}
function wuBegin(){
  WU.startAt = Date.now();
  WU.phase = "running";
  wuStartMic();
  drawWarmup();
  WU.timer = setInterval(function(){
    if (WU.doneFlag) return;
    if (!WU.voiceRef && !WU.holdRef) return;
    WU.progRef += 100;
    if (WU.progRef >= WU_HOLD_MS){
      WU.progRef = 0; WU.progressMs = 0;
      var next = WU.idxRef + 1;
      if (next >= WU_VOWELS.length){
        WU.doneFlag = true;
        WU.phase = "done";
        var secs = WU.startAt !== null ? Math.max(1, Math.round((Date.now() - WU.startAt) / 1000)) : 15;
        stopWarmup();
        drawWarmup();
        setTimeout(function(){
          App.done = { seconds: secs, skips: 0, weakMorae: [] };
          saveSessionRecord("vowel", WARMUP_JOB.sessionBase, App.done);
          $("warmup-area").classList.add("hidden");
          $("warmup-area").innerHTML = "";
          renderComplete();
        }, 700);
        return;
      }
      WU.idxRef = next; WU.index = next;
    } else {
      WU.progressMs = WU.progRef;
    }
    drawWarmup();
  }, 100);
}
function drawWarmupMeter(){
  var fill = $("wu-meter");
  if (fill) fill.style.width = Math.round(WU.level * 100) + "%";
  var note = $("wu-voice-note");
  if (note) note.textContent = WU.voiceOn ? "声が届いてるよ、そのままのばしてね" : "声を出すとタイマーが進むよ";
  var img = $("wu-mascot");
  if (img) img.className = "pixelated " + (WU.phase === "running" && WU.voiceOn ? "mascot-sing" : "mascot-bob");
  var notes = $("wu-notes");
  if (notes) notes.classList.toggle("hidden", !(WU.phase === "running" && WU.voiceOn));
}
function drawWarmup(){
  var area = $("warmup-area");
  if (!WU.active && WU.phase !== "done") return;
  var vowel = WU_VOWELS[WU.index] || "a";
  var info = MOUTH_HINTS[vowel];
  var ratio = WU.progressMs / WU_HOLD_MS;
  var circ = 2 * Math.PI * 52;
  var chips = WU_VOWELS.map(function(v, i){
    var cls = i < WU.index ? "wu-chip done" : i === WU.index ? "wu-chip now" : "wu-chip";
    return '<span class="px-chip ' + cls + '">' + MOUTH_HINTS[v].kana + "</span>";
  }).join("");
  var html = '<div class="px-card-flat head-card"><div class="dither-band"></div><p class="step-lbl font-pixel">ウォームアップ：あいうえおロングトーン</p>'
    + '<p class="desc">母音を1つずつ3秒のばす基礎練習だよ。鏡で口の形が変わっていないか見ながらやってみてね。声が出ているあいだだけタイマーが進むよ。</p></div>'
    + '<div class="px-card target-card" style="text-align:center">'
    + '<div class="wu-circle"><svg viewBox="0 0 120 120" style="width:100%; height:100%; transform:rotate(-90deg)"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--lav)" stroke-width="10"/><circle cx="60" cy="60" r="52" fill="none" stroke="var(--teal)" stroke-width="10" stroke-dasharray="' + circ + '" stroke-dashoffset="' + (circ * (1 - ratio)) + '"/></svg>'
    + '<div class="wu-center"><span class="wu-kana">' + info.kana + '</span><span class="font-pixel" style="font-size:.85rem; color:var(--dim)">' + (Math.max(0, WU_HOLD_MS - WU.progressMs) / 1000).toFixed(1) + "秒</span></div></div>"
    + '<div style="display:flex; align-items:center; justify-content:center; gap:12px; margin-top:16px">' + mouthSVG(vowel, 52) + '<p style="text-align:left; font-size:.9rem; font-weight:700; max-width:220px; margin:0">' + info.hint + "</p></div>"
    + '<div style="display:flex; align-items:flex-end; justify-content:center; gap:12px; margin-top:16px"><span class="mascot-wrap"><img id="wu-mascot" class="pixelated mascot-bob" src="./mascot.webp" alt="" style="width:80px; height:80px" /><span class="mascot-notes font-pixel hidden" id="wu-notes"><span class="note-float">♪</span></span></span><span class="wu-chips">' + chips + "</span></div>";
  if (WU.phase === "running" && !WU.micError){
    html += '<div style="max-width:280px; margin:16px auto 0"><div class="hp-track sm"><div class="hp-fill" id="wu-meter"></div><div class="hp-segs"></div></div><p id="wu-voice-note" style="font-size:.72rem; color:var(--dim); margin-top:4px">声を出すとタイマーが進むよ</p></div>';
  }
  if (WU.micError && WU.phase === "running"){
    html += '<p class="notice-box px-card-flat" style="max-width:320px; margin:16px auto 0">' + esc(WU.micError) + "</p>";
  }
  html += '<div style="margin-top:20px; display:flex; flex-direction:column; gap:12px">';
  if (WU.phase === "ready"){
    html += '<button type="button" class="px-btn accent big" id="wu-begin">🎤 マイクではじめる</button>';
  } else if (WU.phase === "running"){
    html += '<button type="button" class="px-btn big" id="wu-hold">' + (WU.holding ? "進んでるよ…！" : "押し続けても進める") + '</button><p style="font-size:.72rem; color:var(--dim)">声が出ているあいだ、または上のボタンを押しているあいだ進むよ</p>';
  } else {
    html += '<p class="font-pixel" style="font-size:1.1rem; color:var(--teal-deep)">ウォームアップ完了！声の準備OKだよ</p>';
  }
  html += '<button type="button" class="link-btn" id="wu-quit" style="justify-content:center">‹ やめてホームへ</button>';
  html += "</div></div>";
  area.innerHTML = html;
  var begin = $("wu-begin");
  if (begin) begin.addEventListener("click", wuBegin);
  var hold = $("wu-hold");
  if (hold){
    hold.addEventListener("pointerdown", function(){ WU.holdRef = true; WU.holding = true; hold.textContent = "進んでるよ…！"; });
    var release = function(){ WU.holdRef = false; WU.holding = false; hold.textContent = "押し続けても進める"; };
    hold.addEventListener("pointerup", release);
    hold.addEventListener("pointerleave", release);
  }
  var quit = $("wu-quit");
  if (quit) quit.addEventListener("click", goHome);
  drawWarmupMeter();
}

/* ---- 練習画面の固定ボタン ---- */
$("btn-quit").addEventListener("click", goHome);
$("btn-mic").addEventListener("click", function(){
  var E = App.engine;
  if (!E || App.done) return;
  if (E.active){ E.stop(); }
  else { App.base = App.progress; beginTimer(); App.verdictPending = false; E.start(); }
});
$("btn-tapnext").addEventListener("click", advanceOne);
$("btn-skip1").addEventListener("click", skipOne);
$("btn-back1").addEventListener("click", backOne);
$("dict-input").addEventListener("input", onDictInput);
$("btn-dict-clear").addEventListener("click", function(){
  $("dict-input").value = "";
  $("dict-input").focus();
});
$("link-to-dict").addEventListener("click", function(){ if (App.engine) App.engine.useDictation(); });
$("link-to-voice").addEventListener("click", function(){ if (App.engine) App.engine.switchToVoice(); });
/* 「音声認識をもう一度試す」：マイク未使用で判定だけ残っているときは、
   判定を消すだけにとどめる（getUserMedia を一切動かさない）。
   次にマイクボタンを押したとき、判定なしで直結認識が始まる。
   練習中（声モード等）に押した場合は、その場で直結の再試行に入る。 */
function onRetryRecogTap(){
  var E = App.engine;
  if (!E) return;
  if (App.verdictPending && !E.active && E.mode === "tap"){
    saveVerdict(false);
    App.verdictPending = false;
    E.notice = "判定を消したよ。このまま下のマイクボタンを押すと、最初から音声認識を試せるよ。";
    renderEngineUI();
    return;
  }
  E.retryRecognition();
}
$("link-retry-recog").addEventListener("click", onRetryRecogTap);
$("btn-retry-recog-big").addEventListener("click", onRetryRecogTap);
$("link-to-tap").addEventListener("click", function(){ if (App.engine) App.engine.useTap(); });
$("btn-reload-page").addEventListener("click", function(){ window.location.reload(); });
$("voice-pace-seg").addEventListener("click", function(e){
  var b = e.target.closest("[data-vpace]");
  if (!b) return;
  App.voicePace = b.getAttribute("data-vpace");
  var btns = $("voice-pace-seg").querySelectorAll("[data-vpace]");
  for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("selected", btns[i] === b);
  renderEngineUI();
});
$("btn-record").addEventListener("click", function(){
  if (App.isRecording) stopRecording();
  else startRecording();
});

/* ================================================================
   マイクテスト（ホームから開く専用画面）
   ①認識テスト：タップ直結で認識を開始し、イベントをライブ表示する。
     認識開始前に getUserMedia / AudioContext は一切使わない。
   ②声レベルテスト：認識テストの後に getUserMedia でレベルを見る。
   ③判定まとめ＋診断テキストのコピー。
   テスト結果は練習履歴に記録しない。判定（localStorage）も書き換えない。
   ================================================================ */
function mtFreshRecog(){
  return { started:false, audioStart:false, soundStart:false, speechStart:false, resultText:"", resultCount:0, lastError:null, lastEvent:"―", startedAt:0, ended:false };
}
var MT = {
  recog: mtFreshRecog(), recogObj: null,
  voice: { perm:"unknown", ok:false, level:0, running:false },
  stream: null, ctx: null, raf: null
};
function mtRecogJudge(){
  var r = MT.recog;
  if (r.resultCount > 0) return "ok";
  if (r.ended) return "ng";
  return "pending";
}
function mtSummaryLine(){
  var j = mtRecogJudge(), v = MT.voice;
  if (j === "ok") return "音声認識が使えます。そのまま練習で使ってね。";
  if (j === "ng" && v.ok) return "認識は届かなかったよ。声で進むモードがおすすめです。";
  if (j === "ng") return "認識は届かなかったよ。音声入力モードがおすすめです（②で声レベルも確認してね）。";
  if (v.ok) return "声レベルはOK。①の認識テストも試してね。";
  return "まだテストしていないよ。①から順番に試してね。";
}
function mtDiagText(){
  var r = MT.recog, v = MT.voice;
  var perm = v.perm === "granted" ? "○" : v.perm === "denied" ? "×" : r.audioStart ? "○（認識側で確認）" : "未確認";
  var level = v.ok ? "○" : (v.perm !== "unknown" ? "×" : "未実施");
  return "【マイクテスト診断】\n"
    + "マイク許可 " + perm
    + " ・ audiostart " + (r.audioStart ? "○" : "×")
    + " ・ soundstart " + (r.soundStart ? "○" : "×")
    + " ・ speechstart " + (r.speechStart ? "○" : "×")
    + " ・ 認識結果 " + r.resultCount + "件"
    + " ・ interim: " + (IS_IOS ? "off" : "on")
    + " ・ 最後のイベント: " + r.lastEvent
    + (r.lastError ? " ・ エラー：" + r.lastError : "")
    + "\n認識結果テキスト：" + (r.resultText || "（なし）")
    + "\n声レベル確認 " + level
    + "\n判定：" + mtSummaryLine();
}
function renderMicTest(){
  var r = MT.recog, v = MT.voice;
  $("mt-recog-status").textContent = !r.started ? "まだ開始していないよ"
    : "audiostart " + (r.audioStart ? "○" : "×")
    + " ・ soundstart " + (r.soundStart ? "○" : "×")
    + " ・ speechstart " + (r.speechStart ? "○" : "×")
    + " ・ 認識結果 " + r.resultCount + "件"
    + " ・ 最後のイベント: " + r.lastEvent
    + (r.lastError ? " ・ エラー：" + r.lastError : "");
  $("mt-recog-text").textContent = r.resultText || "（まだ聞き取っていません）";
  var j = mtRecogJudge();
  $("mt-recog-verdict").textContent = j === "ok" ? "✓ 認識OK！声が文字になったよ"
    : j === "ng" ? "今回は認識に声が届かなかったよ"
    : (r.started && !r.ended) ? "聞き取り中…「おはようございます」と言ってね" : "";
  $("btn-mt-recog").textContent = (r.started && !r.ended) ? "🎙️ テスト中…（とめる）" : "🎙️ テスト開始";
  $("mt-voice-perm").textContent = "マイク許可：" + (v.perm === "granted" ? "○ 許可されているよ" : v.perm === "denied" ? "× 許可が得られなかったよ" : v.perm === "unavailable" ? "― この環境では使えないよ" : "未確認（②を開始すると確認できるよ）");
  $("btn-mt-voice").textContent = v.running ? "🔊 確認中…（とめる）" : "🔊 レベル確認開始";
  $("mt-summary").textContent = mtSummaryLine();
  renderMicTestMeter();
}
function renderMicTestMeter(){
  var m = $("mt-voice-meter");
  if (m) m.style.width = Math.round(MT.voice.level * 100) + "%";
  var n = $("mt-voice-note");
  if (n) n.textContent = MT.voice.ok ? "声が届いているよ！その調子。" : MT.voice.running ? "声を出すとメーターが動くよ" : "「レベル確認開始」を押すと、声の大きさがここに出るよ";
}
function mtStopRecog(){
  var r = MT.recogObj; MT.recogObj = null;
  if (r){
    r.onresult = null; r.onerror = null; r.onend = null;
    r.onaudiostart = null; r.onsoundstart = null; r.onspeechstart = null;
    try { r.stop(); } catch(e){}
  }
}
function mtStartRecog(){
  /* タップ直結：この関数から start() まで同期。getUserMedia は呼ばない */
  if (MT.recogObj){ mtStopRecog(); MT.recog.ended = true; renderMicTest(); return; }
  mtStopVoice();
  var Ctor = getRecognitionCtor();
  MT.recog = mtFreshRecog();
  if (!Ctor){ MT.recog.started = true; MT.recog.ended = true; MT.recog.lastEvent = "未対応ブラウザ"; renderMicTest(); return; }
  var st = MT.recog;
  st.started = true; st.startedAt = Date.now();
  var r = new Ctor();
  MT.recogObj = r;
  r.lang = "ja-JP";
  r.interimResults = !IS_IOS;
  r.continuous = false; r.maxAlternatives = 1;
  function note(name){ st.lastEvent = name + "（開始から" + ((Date.now() - st.startedAt) / 1000).toFixed(1) + "秒）"; }
  r.onaudiostart = function(){ st.audioStart = true; note("audiostart"); renderMicTest(); };
  r.onsoundstart = function(){ st.soundStart = true; note("soundstart"); renderMicTest(); };
  r.onspeechstart = function(){ st.speechStart = true; st.soundStart = true; note("speechstart"); renderMicTest(); };
  r.onresult = function(ev){
    st.resultCount += 1; st.soundStart = true;
    var text = "";
    for (var i = 0; i < ev.results.length; i++){
      var alt = ev.results[i] && ev.results[i][0];
      if (alt) text += alt.transcript;
    }
    st.resultText = text;
    note("result");
    renderMicTest();
  };
  r.onerror = function(ev){ st.lastError = (ev && ev.error) || "unknown"; note("error:" + st.lastError); renderMicTest(); };
  r.onend = function(){
    st.ended = true; note("end");
    if (MT.recogObj === r) MT.recogObj = null;
    renderMicTest();
  };
  try { r.start(); }
  catch(e){ st.lastError = "start-failed"; st.ended = true; }
  renderMicTest();
}
function mtStopVoice(){
  if (MT.raf !== null){ cancelAnimationFrame(MT.raf); MT.raf = null; }
  if (MT.stream){ MT.stream.getTracks().forEach(function(t){ t.stop(); }); MT.stream = null; }
  if (MT.ctx){ try { MT.ctx.close(); } catch(e){} MT.ctx = null; }
  MT.voice.running = false; MT.voice.level = 0;
}
function mtStartVoice(){
  if (MT.voice.running){ mtStopVoice(); renderMicTest(); return; }
  mtStopRecog();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ MT.voice.perm = "unavailable"; renderMicTest(); return; }
  navigator.mediaDevices.getUserMedia({ audio:true }).then(function(stream){
    MT.voice.perm = "granted";
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC){ stream.getTracks().forEach(function(t){ t.stop(); }); renderMicTest(); return; }
    MT.stream = stream;
    var ctx = new AC(); MT.ctx = ctx;
    var src = ctx.createMediaStreamSource(stream);
    var analyser = ctx.createAnalyser(); analyser.fftSize = 512;
    src.connect(analyser);
    var data = new Uint8Array(analyser.fftSize);
    MT.voice.running = true;
    (function tick(){
      analyser.getByteTimeDomainData(data);
      var sum = 0;
      for (var i = 0; i < data.length; i++){ var v = (data[i] - 128) / 128; sum += v * v; }
      var rms = Math.sqrt(sum / data.length);
      MT.voice.level = Math.min(1, rms * 4);
      if (rms > VOICE_RMS_THRESHOLD) MT.voice.ok = true;
      renderMicTestMeter();
      MT.raf = requestAnimationFrame(tick);
    })();
    renderMicTest();
  }).catch(function(){ MT.voice.perm = "denied"; renderMicTest(); });
}
function openMicTest(){
  renderMicTest();
  showView("test");
}
function closeMicTest(){
  mtStopRecog();
  mtStopVoice();
  renderHome();
  showView("home");
}
$("menu-mictest").addEventListener("click", openMicTest);
$("btn-test-back").addEventListener("click", closeMicTest);
$("btn-mt-recog").addEventListener("click", mtStartRecog);
$("btn-mt-voice").addEventListener("click", mtStartVoice);
$("btn-mt-copy").addEventListener("click", function(){
  var text = mtDiagText();
  var note = $("mt-copy-note");
  function fallback(){
    var ta = $("mt-diag-text");
    ta.value = text;
    ta.classList.remove("hidden");
    ta.focus();
    try { ta.select(); } catch(e){}
    note.textContent = "コピーできなかったので、テキストを表示したよ。長押しで選んでコピーしてね。";
  }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){
      note.textContent = "コピーしたよ。そのまま貼り付けて送れるよ。";
    }, fallback);
  } else fallback();
});

/* ================================================================
   練習履歴のリセット
   消すのは localStorage の履歴・苦手な音のもと・認識判定だけ。
   録音（IndexedDB）は消さない。自分の文は選択制（既定は残す）。
   ================================================================ */
var resetDeleteCustoms = false;
function performHistoryReset(deleteCustoms){
  try { localStorage.removeItem(LS_H); } catch(e){}
  try { localStorage.removeItem(LS_VERDICT); } catch(e){}
  if (deleteCustoms){ try { localStorage.removeItem(LS_C); } catch(e){} }
}
$("btn-reset-open").addEventListener("click", function(){
  $("reset-done").classList.add("hidden");
  $("reset-panel").classList.toggle("hidden");
});
$("reset-keep-custom").addEventListener("click", function(){
  resetDeleteCustoms = false;
  $("reset-keep-custom").classList.add("selected");
  $("reset-del-custom").classList.remove("selected");
});
$("reset-del-custom").addEventListener("click", function(){
  resetDeleteCustoms = true;
  $("reset-del-custom").classList.add("selected");
  $("reset-keep-custom").classList.remove("selected");
});
$("btn-reset-cancel").addEventListener("click", function(){
  $("reset-panel").classList.add("hidden");
});
$("btn-reset-do").addEventListener("click", function(){
  performHistoryReset(resetDeleteCustoms);
  customs = loadJSON(LS_C, []);
  $("reset-panel").classList.add("hidden");
  $("reset-done").classList.remove("hidden");
  renderHome();
});

/* ================================================================
   ホーム
   ================================================================ */
var customs = loadJSON(LS_C, []);
var pickerOpen = { vowel:false, slow:false, ra:false };
var customError = "";
var confirmDeleteRecId = null;
var recBuffers = {}; /* 録音一覧の再生用データ（id → ArrayBuffer） */

function computeStats(history){
  var tk = todayKey();
  var todayCount = history.filter(function(h){ return h.date === tk; }).length;
  var days = {};
  history.forEach(function(h){ days[h.date] = true; });
  var streak = 0, d = new Date();
  if (!days[todayKey(d)]) d.setDate(d.getDate() - 1);
  while (days[todayKey(d)]){ streak++; d.setDate(d.getDate() - 1); }
  var counts = {};
  history.forEach(function(h){ (h.weak || []).forEach(function(w){ counts[w] = (counts[w] || 0) + 1; }); });
  var weakTop = Object.keys(counts).map(function(k){ return [k, counts[k]]; })
    .sort(function(a, b){ return b[1] - a[1]; }).slice(0, 5);
  return { todayCount: todayCount, streak: streak, weakTop: weakTop };
}
function suggestionFor(weakTop){
  if (!weakTop.length) return null;
  var mora = weakTop[0][0], i, p;
  for (i = 0; i < VOWEL_PRESETS.length; i++){ p = VOWEL_PRESETS[i]; if (cleanText(p.text).indexOf(mora) >= 0) return { mode:"vowel", title:p.label, sessionBase:p.label, sourceText:p.text }; }
  for (i = 0; i < SLOW_PRESETS.length; i++){ p = SLOW_PRESETS[i]; if (cleanText(p.text).indexOf(mora) >= 0) return { mode:"slow", title:p.label, sessionBase:p.label, sourceText:p.text }; }
  for (i = 0; i < customs.length; i++){ if (cleanText(customs[i].text).indexOf(mora) >= 0) return { mode:"vowel", title:customs[i].text, sessionBase:customs[i].text, sourceText:customs[i].text }; }
  for (i = 0; i < RA_ROWS.length; i++){
    var row = RA_ROWS[i];
    if (row.kana.indexOf(mora) >= 0 || mora === "ら") return { mode:"ra", title: row.name + "（ら付け）", sessionBase: "ら付け " + row.name, exercise: raRowExercise(row.kana) };
  }
  return null;
}
function renderHome(){
  customs = loadJSON(LS_C, []);
  var history = loadJSON(LS_H, []);
  var stats = computeStats(history);
  $("stat-today").textContent = stats.todayCount;
  $("stat-streak").textContent = stats.streak;
  /* 苦手な音 */
  var wc = $("weak-card");
  if (stats.weakTop.length){
    wc.style.display = "";
    $("weak-chips").innerHTML = stats.weakTop.map(function(pair){
      return '<span class="px-chip chip-weak">' + esc(pair[0]) + '<small class="font-pixel">' + pair[1] + "回</small></span>";
    }).join("");
  } else wc.style.display = "none";
  /* おすすめ */
  var sug = suggestionFor(stats.weakTop);
  var sb = $("suggest-btn");
  if (sug){
    sb.style.display = "";
    $("suggest-head").textContent = "「" + stats.weakTop[0][0] + "」の音が入ったおすすめ";
    $("suggest-body").textContent = MODE_LABELS[sug.mode] + "：" + sug.title;
    sb.onclick = function(){ startScreen([sug], false); };
  } else sb.style.display = "none";
  /* 履歴 */
  var hs = $("history-sec");
  if (history.length){
    hs.style.display = "";
    $("history-list").innerHTML = history.slice(-8).reverse().map(function(h){
      return '<div class="px-card-flat hist-item"><span style="min-width:0"><span class="hl" style="display:block">' + esc(h.label) + '</span><span class="hm">' + esc(MODE_LABELS[h.mode] || h.mode) + " ・ " + esc(h.date) + '</span></span><span class="hr font-pixel">' + h.seconds + "秒" + (h.skips > 0 ? " ・ とばし" + h.skips : "") + "</span></div>";
    }).join("");
  } else hs.style.display = "none";
  renderPickers();
  renderRecordings();
}
function customRowsHTML(mode){
  return customs.map(function(c, i){
    return '<div class="px-card-flat custom-row"><button type="button" class="go" data-custom-start="' + mode + ":" + i + '">' + esc(c.text) + '</button><button type="button" class="del-btn" data-custom-del="' + i + '" aria-label="「' + esc(c.text) + '」を削除">🗑</button></div>';
  }).join("");
}
function addFormHTML(){
  return '<div class="px-card-flat add-form"><label class="font-pixel" for="custom-input">自分の文を追加（ひらがな）</label>'
    + '<div class="row"><input id="custom-input" class="px-inset" type="text" placeholder="れもんをたべる" autocomplete="off" /><button type="button" class="px-btn accent" id="custom-add" style="flex-shrink:0">＋ 追加</button></div>'
    + (customError ? '<p class="err">' + esc(customError) + "</p>" : "")
    + '<p class="hint">追加すると、母音変換や引き伸ばし表示が自動で作られるよ</p></div>';
}
function renderPickers(){
  /* 母音読み */
  var vb = $("picker-vowel-body");
  vb.classList.toggle("hidden", !pickerOpen.vowel);
  $("picker-vowel").classList.toggle("open", pickerOpen.vowel);
  $("picker-vowel").setAttribute("aria-expanded", pickerOpen.vowel ? "true" : "false");
  if (pickerOpen.vowel){
    var vh = '<button type="button" class="px-btn preset-btn" data-warmup="1" style="background:var(--guide-soft)"><span><span class="font-pixel" style="display:block; font-size:.78rem; color:var(--teal-deep)">ウォームアップ</span>あいうえおロングトーン（各3秒）</span></button>';
    vh += VOWEL_PRESETS.map(function(p, i){ return '<button type="button" class="px-btn preset-btn" data-vowel="' + i + '">' + esc(p.label) + "</button>"; }).join("");
    vh += customRowsHTML("vowel");
    vh += addFormHTML();
    vb.innerHTML = vh;
    bindAddForm();
  } else vb.innerHTML = "";
  /* 遅読み */
  var sb2 = $("picker-slow-body");
  sb2.classList.toggle("hidden", !pickerOpen.slow);
  $("picker-slow").classList.toggle("open", pickerOpen.slow);
  $("picker-slow").setAttribute("aria-expanded", pickerOpen.slow ? "true" : "false");
  if (pickerOpen.slow){
    var sh = SLOW_PRESETS.map(function(p, i){ return '<button type="button" class="px-btn preset-btn" data-slow="' + i + '">' + esc(p.label) + "</button>"; }).join("");
    sh += customRowsHTML("slow");
    sh += addFormHTML();
    sb2.innerHTML = sh;
    bindAddForm();
  } else sb2.innerHTML = "";
  /* ら付け */
  var rb = $("picker-ra-body");
  rb.classList.toggle("hidden", !pickerOpen.ra);
  $("picker-ra").classList.toggle("open", pickerOpen.ra);
  $("picker-ra").setAttribute("aria-expanded", pickerOpen.ra ? "true" : "false");
  if (pickerOpen.ra){
    var rh = '<div class="ra-grid">' + RA_ROWS.map(function(r, i){ return '<button type="button" class="px-btn" data-ra-row="' + i + '">' + esc(r.name) + "</button>"; }).join("") + "</div>";
    rh += '<p class="font-pixel" style="font-size:.85rem; color:var(--dim); margin-top:6px">反復ドリル</p>';
    rh += DRILL_PRESETS.map(function(p, i){ return '<button type="button" class="px-btn preset-btn" data-ra-drill="' + i + '">' + esc(p.text) + "</button>"; }).join("");
    rb.innerHTML = rh;
  } else rb.innerHTML = "";
}
function bindAddForm(){
  var add = $("custom-add");
  if (!add) return;
  add.addEventListener("click", function(){
    var inp = $("custom-input");
    var text = kataToHira(inp.value.trim());
    if (!text){ customError = "ひらがなで文を入れてね"; renderPickers(); return; }
    if (!isHiraganaText(text)){ customError = "ひらがなだけで入れてね（漢字やカタカナは変換できないの）"; renderPickers(); return; }
    if (cleanText(text).length > 40){ customError = "40文字までにしてね"; renderPickers(); return; }
    customError = "";
    customs.push({ text: text });
    saveJSON(LS_C, customs);
    renderPickers();
  });
}
["vowel","slow","ra"].forEach(function(mode){
  $("picker-" + mode).addEventListener("click", function(){
    pickerOpen[mode] = !pickerOpen[mode];
    renderPickers();
  });
});
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-vowel],[data-slow],[data-ra-row],[data-ra-drill],[data-custom-start],[data-custom-del],[data-warmup]");
  if (!t) return;
  if (t.dataset.warmup !== undefined){ startScreen([WARMUP_JOB], false); }
  else if (t.dataset.vowel !== undefined){ var p = VOWEL_PRESETS[Number(t.dataset.vowel)]; startScreen([{ mode:"vowel", title:p.label, sessionBase:p.label, sourceText:p.text }], false); }
  else if (t.dataset.slow !== undefined){ var p2 = SLOW_PRESETS[Number(t.dataset.slow)]; startScreen([{ mode:"slow", title:p2.label, sessionBase:p2.label, sourceText:p2.text }], false); }
  else if (t.dataset.raRow !== undefined){
    var row = RA_ROWS[Number(t.dataset.raRow)];
    startScreen([{ mode:"ra", title: row.name + "（ら付け）", sessionBase: "ら付け " + row.name, exercise: raRowExercise(row.kana) }], false);
  }
  else if (t.dataset.raDrill !== undefined){ var p3 = DRILL_PRESETS[Number(t.dataset.raDrill)]; startScreen([{ mode:"ra", title:p3.label, sessionBase:p3.label, exercise: drillExercise(p3.text) }], false); }
  else if (t.dataset.customStart !== undefined){
    var parts = t.dataset.customStart.split(":");
    var c = customs[Number(parts[1])];
    if (c) startScreen([{ mode: parts[0], title: c.text, sessionBase: c.text, sourceText: c.text }], false);
  }
  else if (t.dataset.delCustom !== undefined){
    customs.splice(Number(t.dataset.delCustom), 1);
    saveJSON(LS_C, customs);
    renderPickers();
  }
});
$("menu-start").addEventListener("click", function(){
  var vowel = VOWEL_PRESETS[0], slow = SLOW_PRESETS[3], row = RA_ROWS[0];
  startScreen([
    WARMUP_JOB,
    { mode:"vowel", title:vowel.label, sessionBase:vowel.label, sourceText:vowel.text },
    { mode:"slow", title:slow.label, sessionBase:slow.label, sourceText:slow.text },
    { mode:"ra", title: row.name + "（ら付け）", sessionBase: "ら付け " + row.name, exercise: raRowExercise(row.kana) }
  ], true);
});

/* ---- 録音一覧（IndexedDB） ---- */
function renderRecordings(){
  var list = $("recordings-list");
  idbAll().then(function(recs){
    recs.sort(function(a, b){ return a.ts - b.ts; }); /* 古い順：一番最初が「はじめての録音」 */
    if (!recs.length){
      list.innerHTML = '<div class="px-card-flat" style="padding:14px 16px; font-size:.9rem; color:var(--dim)">まだ保存した録音はないよ。練習画面の「録音する」から残せるよ。</div>';
      return;
    }
    var firstId = recs[0].id;
    var disp = recs.slice().reverse(); /* 表示は新しい順 */
    recBuffers = {};
    list.innerHTML = disp.map(function(r){
      recBuffers[r.id] = r.data; /* 再生用に音声データを保持（Web Audioで再生） */
      var badge = r.id === firstId ? '<span class="px-chip first-badge">はじめての録音</span>' : "";
      var del = confirmDeleteRecId === r.id
        ? '<span style="display:inline-flex; align-items:center; gap:8px"><span style="font-size:.85rem; font-weight:700; color:var(--done)">本当に削除する？</span><button type="button" class="px-btn" data-rec-del-yes="' + r.id + '" style="background:var(--done); color:#fff; font-size:.85rem; padding:6px 12px">削除する</button><button type="button" class="link-btn" data-rec-del-no="1">やめる</button></span>'
        : '<button type="button" class="link-btn" data-rec-del="' + r.id + '">🗑 削除</button>';
      return '<div class="px-card-flat rec-item"><div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px"><span style="font-weight:900; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap">' + esc(r.label) + "</span>" + badge + '</div><p class="font-pixel" style="font-size:.72rem; color:var(--dim)">' + esc(r.day) + '</p><div style="margin-top:8px"><button type="button" class="px-btn" data-rec-play="' + r.id + '" style="font-size:.9rem; padding:8px 16px">▶ 再生する</button></div><div style="display:flex; justify-content:flex-end; margin-top:4px">' + del + "</div></div>";
    }).join("");
  });
}
document.addEventListener("click", function(e){
  var play = e.target.closest("[data-rec-play]");
  if (play){
    var buf = recBuffers[Number(play.getAttribute("data-rec-play"))];
    if (buf) playWithWebAudio(buf, play);
    return;
  }
  var yes = e.target.closest("[data-rec-del-yes]");
  if (yes){
    idbDelete(Number(yes.getAttribute("data-rec-del-yes"))).then(function(){
      confirmDeleteRecId = null;
      renderRecordings();
    });
    return;
  }
  var no = e.target.closest("[data-rec-del-no]");
  if (no){ confirmDeleteRecId = null; renderRecordings(); return; }
  var del = e.target.closest("[data-rec-del]");
  if (del){ confirmDeleteRecId = Number(del.getAttribute("data-rec-del")); renderRecordings(); }
});

/* ---- 初期化 ---- */
applyMotion();
renderHome();
