/* =========================================================
   ÔN BÀI CỦA LỚP — theo phiếu ôn tập giáo viên gửi
   Mỗi bài: từ vựng (học bằng trò chơi hình), hỏi – đáp với cô giáo ảo, thi thử in được.
   Thêm bài mới: thêm một phần tử vào LESSONS.
   ========================================================= */

const LESSONS = [
  {
    id: "u4", title: "Unit 4", exam: "2026-12-15",
    name: E("Khuôn mặt, cơ thể, cảm xúc, màu sắc, con vật, số đếm", "Face, body, feelings, colours, animals, numbers"),
    // [hình, tiếng Anh, phiên âm (theo phiếu của lớp), nghĩa, nhóm]
    words: [
      ["👀", "eyes", "/aɪz/", "đôi mắt", "face"], ["👃", "nose", "/noʊz/", "cái mũi", "face"],
      ["👄", "mouth", "/maʊθ/", "cái miệng", "face"], ["2*👂", "ears", "/ɪərz/", "đôi tai", "face"],
      ["🤨", "eyebrows", "/ˈaɪbraʊz/", "chân mày", "face"], ["👩‍🦰", "hair", "/heər/", "tóc", "face"],
      ["📖", "open", "/ˈoʊpən/", "mở", "action"], ["📕", "close", "/kloʊz/", "đóng", "action"],
      ["😀", "happy", "/ˈhæpi/", "vui vẻ", "feel"], ["😢", "sad", "/sæd/", "buồn bã", "feel"], ["😠", "angry", "/ˈæŋɡri/", "tức giận", "feel"],
      ["#22c55e", "green", "/ɡriːn/", "màu xanh lá cây", "color"], ["#facc15", "yellow", "/ˈjeloʊ/", "màu vàng", "color"],
      ["#ef4444", "red", "/red/", "màu đỏ", "color"], ["#3b82f6", "blue", "/bluː/", "màu xanh dương", "color"],
      ["🐱", "cat", "/kæt/", "con mèo", "animal"], ["🐰", "rabbit", "/ˈræbɪt/", "con thỏ", "animal"], ["🐻", "bear", "/ber/", "con gấu", "animal"],
      ["1*🍎", "one", "/wʌn/", "số một", "num"], ["2*🍎", "two", "/tuː/", "số hai", "num"], ["3*🍎", "three", "/θriː/", "số ba", "num"],
      ["4*🍎", "four", "/fɔːr/", "số bốn", "num"], ["5*🍎", "five", "/faɪv/", "số năm", "num"],
      ["✋", "hand", "/hænd/", "bàn tay", "body"], ["🦶", "foot", "/fʊt/", "bàn chân", "body"],
      ["5*☝️", "fingers", "/ˈfɪŋɡərz/", "các ngón tay", "body"], ["👣", "toes", "/toʊz/", "các ngón chân", "body"]
    ],
    // Câu hỏi “How many … do you have?”
    parts: [
      { pl: "eyes", sg: "eye", n: 2, pic: "👀", vi: "mắt" }, { pl: "ears", sg: "ear", n: 2, pic: "👂", vi: "tai" },
      { pl: "noses", sg: "nose", n: 1, pic: "👃", vi: "mũi" }, { pl: "mouths", sg: "mouth", n: 1, pic: "👄", vi: "miệng" },
      { pl: "hands", sg: "hand", n: 2, pic: "✋", vi: "bàn tay" }, { pl: "feet", sg: "foot", n: 2, pic: "🦶", vi: "bàn chân" },
      { pl: "fingers", sg: "finger", n: 10, pic: "🖐️", vi: "ngón tay" }, { pl: "toes", sg: "toe", n: 10, pic: "👣", vi: "ngón chân" }
    ]
  }
];

const LS_NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
let lq = null; // phiên hỏi – đáp đang chạy
let lt = null; // bài thi thử đang làm

const curLesson = () => LESSONS.find(l => l.id === state.lessonId) || LESSONS[0];
const lessonWords = L => L.words.map(([pic, en, ipa, vi, g]) => ({ pic, en, ipa, vi, g, topic: L.title }));
function daysLeft(L) {
  if (!L.exam) return null;
  const d = new Date(L.exam + "T00:00:00"), now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.round((d - now) / 864e5);
}
function examText(L) {
  const n = daysLeft(L);
  if (n == null) return "";
  const date = new Date(L.exam + "T00:00:00").toLocaleDateString(tr("vi-VN", "en-GB"), { day: "numeric", month: "numeric", year: "numeric" });
  if (n > 1) return tr(`⏳ Còn <b>${n} ngày</b> đến bài kiểm tra (${date})`, `⏳ <b>${n} days</b> until the test (${date})`);
  if (n === 1) return tr(`⏳ <b>Ngày mai</b> kiểm tra (${date}) — ôn lần cuối nhé!`, `⏳ Test is <b>tomorrow</b> (${date}) — one last review!`);
  if (n === 0) return tr(`🍀 <b>Hôm nay</b> kiểm tra — chúc con làm bài thật tốt!`, `🍀 Test is <b>today</b> — good luck!`);
  return tr(`✅ Bài kiểm tra đã qua (${date}) — vẫn ôn lại được.`, `✅ The test was on ${date} — you can still review.`);
}
// Thẻ nhắc trên trang chủ khi sắp đến ngày kiểm tra
function lessonBannerHTML() {
  const L = LESSONS.find(x => { const n = daysLeft(x); return n != null && n >= 0 && n <= 30; });
  if (!L) return "";
  return `<button class="card lesson-banner" data-go="lesson"><span class="ic">📚</span><span class="grow">${tr("Ôn bài", "Review")} <b>${esc(L.title)}</b> — ${examText(L)}</span><b>→</b></button>`;
}

/* ---------- Màn hình bài học ---------- */
function lessonView() {
  lessonPool = null; lq = null; lt = null;
  const L = curLesson();
  const best = (state.lessonBest || {})[L.id] || {};
  render(`
    <h1>📚 ${tr("Ôn bài của lớp", "Class review")}</h1>
    ${LESSONS.length > 1 ? `<div class="chips">${LESSONS.map(x => `<button class="chip ${x.id === L.id ? "active" : ""}" data-ls="${x.id}">${esc(x.title)}</button>`).join("")}</div>` : ""}
    <div class="card lesson-head">
      <div class="lesson-title">${esc(L.title)}</div>
      <div class="muted">${esc(T2(L.name))}</div>
      ${L.exam ? `<div class="lesson-exam">${examText(L)}</div>` : ""}
    </div>
    <div class="lesson-parts">
      <button class="card lesson-part c1" data-lp="words"><span class="ic">📖</span><b>1. ${tr("Học từ", "Words")}</b><small>${L.words.length} ${tr("từ có hình, nghe đọc, chơi trò chơi", "picture words, listen, play games")}</small></button>
      <button class="card lesson-part c3" data-lp="qa"><span class="ic">👩‍🏫</span><b>2. ${tr("Hỏi – đáp với cô", "Talk with the teacher")}</b><small>${tr("Cô hỏi, con trả lời bằng giọng nói", "The teacher asks, you answer out loud")}${best.qa != null ? ` · ${tr("tốt nhất", "best")} ${best.qa}` : ""}</small></button>
      <button class="card lesson-part c2" data-lp="test"><span class="ic">📝</span><b>3. ${tr("Thi thử", "Practice test")}</b><small>${tr("Chấm điểm, có giải thích, in được", "Scored, explained, printable")}${best.test != null ? ` · ${tr("tốt nhất", "best")} ${best.test}/10` : ""}</small></button>
    </div>
    <h2>${tr("Từ vựng của bài", "Words in this unit")} <small class="muted" style="font-weight:400;font-size:13px">— ${tr("chạm để nghe", "tap to listen")}</small></h2>
    <div class="lesson-words">${lessonWords(L).map((w, i) => `
      <button class="card lw" data-lw="${i}">${picHTML(w, "sm")}<b>${esc(w.en)}</b><small>${esc(w.ipa)}</small><span>${esc(w.vi)}</span></button>`).join("")}
    </div>
    <h2>${tr("Mẫu câu hỏi – đáp", "Question & answer patterns")}</h2>
    <div class="card lesson-qa">${[
      ["What's your name?", "My name is …", "Tên con là gì?"],
      ["How are you today?", "I'm good / great / wonderful.", "Hôm nay con thấy thế nào?"],
      ["How old are you?", "I am … years old.", "Con bao nhiêu tuổi?"],
      ["How many eyes do you have?", "I have two eyes.", "Con có mấy con mắt? — nhiều hơn 1 thì thêm “s”"]
    ].map(([q, a, vi]) => `<div class="lqa-row"><button class="btn icon" data-say="${esc(q)}">🔊</button><div><b>${esc(q)}</b><div>→ ${esc(a)} <button class="btn icon mini" data-say="${esc(a.replace("…", state.userName || "Lan").replace(" / great / wonderful", ""))}">🔊</button></div><small class="muted">${esc(vi)}</small></div></div>`).join("")}
    </div>`);
  document.querySelectorAll("[data-ls]").forEach(b => b.onclick = () => { state.lessonId = b.dataset.ls; save(); lessonView(); });
  document.querySelectorAll("[data-lw]").forEach(b => b.onclick = () => speak(lessonWords(L)[+b.dataset.lw].en, 0.8));
  document.querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say, 0.8));
  document.querySelectorAll("[data-lp]").forEach(b => b.onclick = () => {
    const p = b.dataset.lp;
    if (p === "words") { lessonPool = lessonWords(L); lessonPool.title = L.title; startGame("learn"); }
    if (p === "qa") startQA(L);
    if (p === "test") startLessonTest(L);
  });
}

/* =========================================================
   PHẦN 2: HỎI – ĐÁP VỚI CÔ GIÁO ẢO
   ========================================================= */
function qaNorm(t, howMany) {
  let s = " " + String(t).toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, " ") + " ";
  s = s.replace(/\b(\d{1,2})\b/g, (m, d) => LS_NUM[+d] || m)
    .replace(/\bi'm\b|\bim\b|\bi m\b/g, "i am").replace(/\bname's\b/g, "name is").replace(/\bwhats\b/g, "what is");
  if (howMany) s = s.replace(/ (to|too) (?=\w+s |feet |teeth )/g, " two ").replace(/ for (?=\w+s )/g, " four ").replace(/ won /g, " one ");
  return s.replace(/\s+/g, " ").trim();
}
function qaQuestions(L) {
  const parts = shuffle(L.parts).slice(0, 5);
  return [
    { k: "name", q: "What's your name?", vi: "Tên con là gì?", pic: "🙋", model: `My name is ${state.userName || "Lan"}.` },
    { k: "feel", q: "How are you today?", vi: "Hôm nay con cảm thấy thế nào?", pic: "😊", model: "I'm good, thank you." },
    { k: "age", q: "How old are you?", vi: "Con bao nhiêu tuổi?", pic: "🎂", model: "I am six years old." },
    ...parts.map(p => ({ k: "many", p, q: `How many ${p.pl} do you have?`, vi: `Con có bao nhiêu ${p.vi}?`, pic: p.pic, model: `I have ${p.n === 1 ? "one" : LS_NUM[p.n]} ${p.n === 1 ? p.sg : p.pl}.` }))
  ];
}
// Chấm câu trả lời → { lv: "ok" | "half" | "no", notes: [..], fix }
function qaCheck(item, raw) {
  const s = qaNorm(raw, item.k === "many");
  const notes = [];
  if (!s) return { lv: "no", notes: [tr("Cô chưa nghe thấy con nói gì.", "The teacher didn't hear anything.")], fix: item.model };
  if (item.k === "name") {
    const m = s.match(/(?:my name is|i am|name is)\s+([a-z]+)/);
    if (m) return { lv: "ok", notes: [], fix: `My name is ${capF(m[1])}.` };
    if (s.split(" ").length <= 2 && !/\b(hello|hi|yes|no|ok|okay|name|my|what|good|thank|thanks|you)\b/.test(s)) return { lv: "half", notes: [tr("Con nói tên rồi! Nói đủ câu nhé: “My name is …”.", "You said your name! Now say the full sentence: “My name is …”.")], fix: `My name is ${capF(s.split(" ").pop())}.` };
    return { lv: "no", notes: [tr("Trả lời bằng mẫu: My name is + tên của con.", "Use: My name is + your name.")], fix: item.model };
  }
  if (item.k === "feel") {
    const ADJ = "good|great|fine|ok|okay|wonderful|happy|very good|very well|well|excellent|awesome|sad|angry|tired|sleepy|super|amazing|so so|not bad|hungry";
    const re = new RegExp(`\\bi am (?:very |so |really )?(${ADJ})\\b`);
    const m = s.match(re);
    if (m) return { lv: "ok", notes: [], fix: `I'm ${m[1]}.` };
    const a = s.match(new RegExp(`\\b(${ADJ})\\b`));
    if (a && /\bi (?!am)/.test(s)) return { lv: "no", notes: [tr(`Thiếu “am”: phải nói “I am ${a[1]}” (hoặc “I'm ${a[1]}”).`, `Missing “am”: say “I am ${a[1]}” (or “I'm ${a[1]}”).`)], fix: `I'm ${a[1]}.` };
    if (a) return { lv: "half", notes: [tr(`Nói đủ câu nhé: “I'm ${a[1]}.”`, `Now the full sentence: “I'm ${a[1]}.”`)], fix: `I'm ${a[1]}.` };
    return { lv: "no", notes: [tr("Trả lời: I'm good / I'm great / I'm wonderful.", "Answer: I'm good / I'm great / I'm wonderful.")], fix: item.model };
  }
  if (item.k === "age") {
    const num = LS_NUM.slice(1).find(w => new RegExp(`\\b${w}\\b`).test(s));
    if (!num) return { lv: "no", notes: [tr("Con nói số tuổi nhé, ví dụ: I am six years old.", "Say your age, e.g. I am six years old.")], fix: item.model };
    const fix = `I am ${num} ${num === "one" ? "year" : "years"} old.`;
    if (new RegExp(`\\bi am ${num} years? old\\b`).test(s)) {
      if (num !== "one" && /\byear old\b/.test(s)) return { lv: "no", notes: [tr(`Nhiều hơn 1 tuổi thì nói “years”: ${fix}`, `More than one: say “years”: ${fix}`)], fix };
      return { lv: "ok", notes: [], fix };
    }
    if (new RegExp(`\\bi ${num}\\b`).test(s)) return { lv: "no", notes: [tr(`Thiếu “am”: ${fix}`, `Missing “am”: ${fix}`)], fix };
    return { lv: "half", notes: [tr(`Đúng số tuổi rồi! Nói đủ câu: “${fix}”`, `Right age! Full sentence: “${fix}”`)], fix };
  }
  // How many … do you have?
  const p = item.p, want = p.n === 1 ? "one" : LS_NUM[p.n];
  const fix = item.model;
  const num = ["a", "an", ...LS_NUM.slice(1)].find(w => new RegExp(`\\b${w}\\b`).test(s));
  const okNum = num === want || (p.n === 1 && (num === "a" || num === "an"));
  const hasPl = new RegExp(`\\b${p.pl}\\b`).test(s), hasSg = new RegExp(`\\b${p.sg}\\b`).test(s);
  const hasIHave = /\bi have\b/.test(s);
  if (num && !okNum) notes.push(tr(`Đếm lại nhé: con có <b>${want}</b> (${p.n}) ${p.vi}, không phải “${num}”.`, `Count again: you have <b>${want}</b> ${p.n === 1 ? p.sg : p.pl}, not “${num}”.`));
  if (!num) notes.push(tr(`Nhớ nói số: <b>${want}</b>.`, `Remember the number: <b>${want}</b>.`));
  if (p.n > 1 && hasSg && !hasPl) notes.push(p.pl === "feet"
    ? tr("Nhiều bàn chân: <b>foot → feet</b> (không thêm s).", "More than one foot: <b>foot → feet</b> (no s).")
    : tr(`Nhiều hơn 1 thì thêm “s”: <b>${p.sg} → ${p.pl}</b>.`, `More than one: add “s”: <b>${p.sg} → ${p.pl}</b>.`));
  if (p.pl === "feet" && /\bfoots\b/.test(s)) notes.push(tr("Không nói “foots” — nói <b>feet</b>.", "Not “foots” — say <b>feet</b>."));
  if (p.n === 1 && hasPl) notes.push(tr(`Chỉ có 1 thì không thêm s: <b>${p.sg}</b>.`, `Only one: no s: <b>${p.sg}</b>.`));
  if (!hasPl && !hasSg && !/\bfoots\b/.test(s)) notes.push(tr(`Nhớ nói tên bộ phận: <b>${p.n === 1 ? p.sg : p.pl}</b>.`, `Say the body part: <b>${p.n === 1 ? p.sg : p.pl}</b>.`));
  if (/\bi has\b/.test(s)) notes.push(tr("Với “I” dùng <b>have</b>, không dùng “has”.", "With “I” use <b>have</b>, not “has”."));
  if (notes.length) return { lv: "no", notes, fix };
  if (!hasIHave) return { lv: "half", notes: [tr(`Đúng rồi! Nói đủ câu: “${fix}”`, `Correct! Full sentence: “${fix}”`)], fix };
  return { lv: "ok", notes: [], fix };
}

function startQA(L) {
  lessonPool = null;
  lq = { L, list: qaQuestions(L), i: 0, score: 0, tried: false, log: [] };
  drawQA();
}
function drawQA() {
  const me = lq;
  if (me.i >= me.list.length) return qaFinish();
  const it = me.list[me.i];
  me.tried = false;
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:10px;flex-wrap:nowrap">
      <button class="btn icon" id="lqBack">← ${tr("Bài học", "Lesson")}</button>
      <b>👩‍🏫 ${tr("Hỏi – đáp", "Q & A")}</b>
      <span class="muted">${me.i + 1} / ${me.list.length}</span>
    </div>
    <div class="progress" style="margin-bottom:12px"><div style="width:${me.i / me.list.length * 100}%"></div></div>
    <div class="card qa-card">
      <div class="qa-teacher"><span class="qa-avatar">👩‍🏫</span>
        <div class="bubble qa-q"><b>${esc(it.q)}</b><div class="muted" style="font-size:14px">${esc(it.vi)}</div>
          <button class="btn icon mini" id="lqSay">🔊</button> <button class="btn icon mini" id="lqSlow">🐢</button></div>
      </div>
      <div class="qa-pic">${it.k === "many" ? `<span class="emoji md">${it.p.pic}</span>` : `<span class="emoji md">${it.pic}</span>`}</div>
      <div id="lqHear" class="qa-hear muted"></div>
      <div id="lqFb"></div>
      ${Recognition ? `<button class="btn primary qa-mic" id="lqMic">🎤 ${tr("Chạm và trả lời", "Tap and answer")}</button>` : ""}
      <div class="row" style="flex-wrap:nowrap;margin-top:8px">
        <input type="text" id="lqText" placeholder="${tr("…hoặc gõ câu trả lời", "…or type your answer")}" autocomplete="off" style="flex:1;width:auto;min-width:0" enterkeyhint="send">
        <button class="btn" id="lqSend">➤</button>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:10px">
        <button class="btn icon" id="lqHint">💡 ${tr("Nghe câu mẫu", "Hear an example")}</button>
        <button class="btn icon" id="lqSkip">${tr("Câu tiếp", "Next")} →</button>
      </div>
    </div>`);
  const ask = rate => speak(it.q, rate);
  setTimeout(() => { if (lq === me) ask(0.85); }, 300);
  $("#lqSay").onclick = () => ask(0.85);
  $("#lqSlow").onclick = () => ask(0.6);
  $("#lqBack").onclick = () => { stopRecognition(); lessonView(); };
  $("#lqHint").onclick = () => { $("#lqHear").innerHTML = `💡 <b>${esc(it.model)}</b>`; speak(it.model, 0.75); };
  $("#lqSkip").onclick = () => { if (!me.tried) me.log.push({ q: it.q, said: "", lv: "skip", fix: it.model }); me.i++; drawQA(); };
  const send = () => { const v = $("#lqText").value.trim(); if (v) { $("#lqText").value = ""; qaAnswer(v); } };
  $("#lqSend").onclick = send;
  $("#lqText").onkeydown = e => { if (e.key === "Enter") send(); };
  if ($("#lqMic")) $("#lqMic").onclick = qaListen;
}
function qaAnswer(said) {
  const me = lq, it = me.list[me.i];
  const r = qaCheck(it, said);
  const first = !me.tried;
  me.tried = true;
  if (first) me.log.push({ q: it.q, said, lv: r.lv, fix: r.fix });
  else { const l = me.log[me.log.length - 1]; if (l && l.lv !== "ok") { l.said2 = said; l.lv2 = r.lv; } }
  if (r.lv !== "no" && first) { me.score++; addStar(); }
  $("#lqHear").innerHTML = `🎙 ${tr("Con nói", "You said")}: “${esc(said)}”`;
  $("#lqFb").innerHTML = `<div class="qa-fb ${r.lv}">
      <b>${r.lv === "ok" ? "✔ " + tr("Giỏi quá! Đúng rồi!", "Great! That's right!") : r.lv === "half" ? "👍 " + tr("Đúng ý rồi!", "Good idea!") : "✏️ " + tr("Mình sửa lại nhé", "Let's fix it")}</b>
      ${r.notes.map(n => `<div>${n}</div>`).join("")}
      ${r.lv !== "ok" ? `<div class="qa-fix">→ <b>${esc(r.fix)}</b> <button class="btn icon mini" id="lqFix">🔊</button></div>
        <div class="muted" style="font-size:13px">${tr("Nghe rồi nói lại theo nhé (chạm 🎤).", "Listen, then say it again (tap 🎤).")}</div>` : ""}
    </div>`;
  if ($("#lqFix")) $("#lqFix").onclick = () => speak(r.fix, 0.75);
  if (r.lv === "ok") {
    ding(); speak(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
    $("#lqSkip").textContent = tr("Câu tiếp", "Next") + " →"; $("#lqSkip").classList.add("primary");
    setTimeout(() => { if (lq === me && me.list[me.i] === it) { me.i++; drawQA(); } }, 2200);
  } else {
    if (r.lv === "no") buzz(); else ding();
    setTimeout(() => { if (lq === me) speak(r.fix, 0.75); }, 500);
  }
}
function qaListen() {
  if (!Recognition || !lq) return;
  if (rec) { stopRecognition(); return; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  stopAudio();
  const me = lq, r = new Recognition();
  rec = r;
  r.lang = "en-US"; r.interimResults = true; r.maxAlternatives = 1;
  let fin = "";
  const mic = $("#lqMic");
  mic.classList.add("listening"); mic.textContent = "⏺ " + tr("Đang nghe…", "Listening…");
  r.onresult = e => {
    let inter = "";
    for (let i = e.resultIndex; i < e.results.length; i++) e.results[i].isFinal ? fin += e.results[i][0].transcript : inter += e.results[i][0].transcript;
    if ($("#lqHear")) $("#lqHear").textContent = "🎙 " + (fin + inter);
  };
  r.onerror = e => { if (e.error !== "aborted" && e.error !== "no-speech") toast(micError(e.error)); };
  r.onend = () => {
    if (rec === r) rec = null;
    if (lq !== me || !$("#lqMic")) return;
    $("#lqMic").classList.remove("listening"); $("#lqMic").textContent = "🎤 " + tr("Chạm và trả lời", "Tap and answer");
    if (fin.trim()) qaAnswer(fin.trim());
    else if ($("#lqHear")) $("#lqHear").textContent = tr("Cô chưa nghe rõ — chạm 🎤 và nói lại nhé.", "Didn't catch that — tap 🎤 and try again.");
  };
  try { r.start(); } catch (e) { rec = null; }
}
function qaFinish() {
  const me = lq, L = me.L, total = me.list.length;
  state.lessonBest = state.lessonBest || {};
  const b = state.lessonBest[L.id] = state.lessonBest[L.id] || {};
  const sc = `${me.score}/${total}`;
  if (b.qa == null || me.score > parseInt(b.qa)) b.qa = sc;
  markStudied(); save();
  const pct = me.score / total;
  render(`
    <div class="card" style="text-align:center">
      <div class="celebrate">${pct >= 0.8 ? "🏆" : pct >= 0.5 ? "🎉" : "💪"}</div>
      <h1>${pct >= 0.8 ? tr("Con trả lời rất giỏi!", "Excellent answers!") : pct >= 0.5 ? tr("Giỏi lắm!", "Well done!") : tr("Cố lên, luyện thêm nhé!", "Keep practising!")}</h1>
      <p style="font-size:20px">⭐ <b>${sc}</b> ${tr("câu trả lời đúng ngay lần đầu", "right on the first try")}</p>
    </div>
    <h2>${tr("Xem lại", "Review")}</h2>
    ${me.log.map(l => `<div class="card qa-log ${l.lv}">
      <b>${esc(l.q)}</b>
      <div>${l.lv === "ok" ? "✔" : l.lv === "half" ? "👍" : l.lv === "skip" ? "⏭" : "✘"} ${l.said ? `“${esc(l.said)}”` : tr("(bỏ qua)", "(skipped)")}${l.said2 ? ` → ${tr("lần sau", "then")}: “${esc(l.said2)}” ${l.lv2 === "ok" ? "✔" : ""}` : ""}</div>
      ${l.lv !== "ok" ? `<div class="muted">${tr("Câu đúng", "Correct")}: <b>${esc(l.fix)}</b> <button class="btn icon mini" data-say="${esc(l.fix)}">🔊</button></div>` : ""}
    </div>`).join("")}
    <div class="row" style="justify-content:center;margin-top:12px">
      <button class="btn" id="lqHome">← ${tr("Bài học", "Lesson")}</button>
      <button class="btn primary" id="lqAgain">🔁 ${tr("Luyện lại (câu hỏi mới)", "Again (new questions)")}</button>
    </div>`);
  speak(pct >= 0.5 ? "Great job!" : "Good try!"); ding();
  document.querySelectorAll("[data-say]").forEach(x => x.onclick = () => speak(x.dataset.say, 0.75));
  $("#lqHome").onclick = lessonView;
  $("#lqAgain").onclick = () => startQA(L);
}

/* =========================================================
   PHẦN 3: THI THỬ (làm trên máy hoặc in ra)
   ========================================================= */
function makeLessonTest(L) {
  const W = lessonWords(L);
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const others = (w, pool, n) => pickN(pool.filter(x => x.en !== w.en && x.pic !== w.pic), n);
  const qs = [];
  // A. Nghe và chọn hình
  for (const w of pickN(W.filter(x => x.g !== "num"), 5)) {
    const opts = shuffle([w, ...others(w, W.filter(x => x.g !== "num"), 3)]);
    qs.push({ sec: "A", type: "listen", say: w.en, opts: opts.map(o => ({ pic: o.pic })), ans: opts.indexOf(w),
      ex: E(`“${w.en}” nghĩa là ${w.vi}.`, `“${w.en}” means ${w.vi}.`) });
  }
  // B. Nhìn hình, chọn từ
  for (const w of pickN(W, 4)) {
    const opts = shuffle([w, ...others(w, W, 2)]);
    qs.push({ sec: "B", type: "word", pic: w.pic, opts: opts.map(o => ({ text: o.en })), ans: opts.indexOf(w),
      ex: E(`Hình là ${w.vi} → ${w.en}.`, `The picture is ${w.vi} → ${w.en}.`) });
  }
  // C. Đếm và chọn số
  const animals = W.filter(x => x.g === "animal");
  for (let k = 0; k < 3; k++) {
    const a = animals[k % animals.length], n = 1 + Math.floor(Math.random() * 5);
    const nums = shuffle([n, ...shuffle([1, 2, 3, 4, 5].filter(x => x !== n)).slice(0, 2)]);
    const pl = a.en === "bear" ? "bears" : a.en + "s";
    qs.push({ sec: "C", type: "count", pic: `${n}*${a.pic}`, q: `How many ${pl}?`, opts: nums.map(x => ({ text: LS_NUM[x] })), ans: nums.indexOf(n),
      ex: E(`Có ${n} ${a.vi.replace("con ", "con ")} → ${LS_NUM[n]}.`, `There ${n === 1 ? "is" : "are"} ${LS_NUM[n]} → ${LS_NUM[n]}.`) });
  }
  // D. Chọn câu trả lời đúng
  for (const p of pickN(L.parts.filter(x => x.n <= 5), 3)) {
    const nw = p.n === 1 ? "one" : LS_NUM[p.n], noun = p.n === 1 ? p.sg : p.pl;
    const right = `I have ${nw} ${noun}.`;
    const wrongs = [];
    wrongs.push(p.n === 1 ? `I have one ${p.pl}.` : p.pl === "feet" ? "I have two foots." : `I have ${nw} ${p.sg}.`);
    wrongs.push(Math.random() < 0.5 ? `I has ${nw} ${noun}.` : `I have ${LS_NUM[p.n === 1 ? 3 : p.n + 1]} ${p.n === 1 ? p.pl : noun}.`);
    const opts = shuffle([right, ...wrongs]);
    qs.push({ sec: "D", type: "sent", pic: p.pic, q: `How many ${p.pl} do you have?`, opts: opts.map(t => ({ text: t })), ans: opts.indexOf(right),
      ex: E(`Con có ${p.n} ${p.vi} → “${right}” — dùng “I have”; ${p.n > 1 ? (p.pl === "feet" ? "foot → feet" : `nhiều hơn 1 thì thêm s: ${p.sg} → ${p.pl}`) : `chỉ có 1 thì không thêm s`}.`,
        `You have ${p.n} → “${right}” — use “I have”; ${p.n > 1 ? (p.pl === "feet" ? "foot → feet" : `more than one: ${p.sg} → ${p.pl}`) : "only one: no s"}.`) });
  }
  return { L, qs, pick: qs.map(() => null), done: false, code: Math.random().toString(36).slice(2, 7).toUpperCase() };
}
const LT_SEC = {
  A: E("A. Nghe và chọn hình đúng", "A. Listen and choose the right picture"),
  B: E("B. Nhìn hình, chọn từ đúng", "B. Look and choose the word"),
  C: E("C. Đếm và chọn số", "C. Count and choose the number"),
  D: E("D. Chọn câu trả lời đúng", "D. Choose the right answer")
};
function startLessonTest(L) { lessonPool = null; lt = makeLessonTest(L); drawLessonTest(); }
function ltQHTML(q, i, t, mode) {
  const ABC = "ABCD";
  const head = q.type === "listen"
    ? (mode === "print" ? `<span class="lt-say-print">🔊 ${tr("Phụ huynh đọc từ số", "Parent reads word")} ${i + 1}</span>` : `<button class="btn primary lt-say" data-ltsay="${i}">🔊 ${tr("Nghe", "Listen")}</button>`)
    : `<div class="lt-pic">${picHTML(q, "md")}</div>${q.q ? `<b class="lt-q">${esc(q.q)}</b>` : ""}`;
  const opts = q.opts.map((o, k) => {
    let cls = "";
    if (mode === "review") cls = k === q.ans ? "right" : k === t.pick[i] ? "wrong" : "";
    else if (mode === "do" && t.pick[i] === k) cls = "sel";
    const inner = o.pic ? picHTML(o, "md") : esc(o.text);
    return `<button class="lt-opt ${o.pic ? "pic" : ""} ${cls}" data-q="${i}" data-k="${k}" ${mode !== "do" ? "disabled" : ""}><i>${ABC[k]}</i>${inner}</button>`;
  }).join("");
  return `<div class="lt-item" id="ltq${i}"><div class="lt-num">${i + 1}</div><div class="grow">${head}<div class="lt-opts ${q.opts[0].pic ? "pics" : ""}">${opts}</div>
    ${mode === "review" ? `<div class="lt-ex ${t.pick[i] === q.ans ? "ok" : "no"}">${t.pick[i] === q.ans ? "✔" : t.pick[i] == null ? "⏭ " + tr("Chưa làm", "Not answered") + " —" : "✘"} ${esc(T2(q.ex))}</div>` : ""}</div></div>`;
}
function ltSections(t, mode) {
  return ["A", "B", "C", "D"].map(s => {
    const idx = t.qs.map((q, i) => (q.sec === s ? i : -1)).filter(i => i >= 0);
    return `<div class="lt-sec"><h3>${esc(T2(LT_SEC[s]))}</h3>${idx.map(i => ltQHTML(t.qs[i], i, t, mode)).join("")}</div>`;
  }).join("");
}
function drawLessonTest() {
  const t = lt;
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:10px;flex-wrap:nowrap">
      <button class="btn icon" id="ltBack">← ${tr("Bài học", "Lesson")}</button>
      <b>📝 ${tr("Thi thử", "Practice test")} ${esc(t.L.title)}</b>
      <button class="btn icon" id="ltPrint">🖨️ ${tr("In", "Print")}</button>
    </div>
    ${t.done ? ltResultHTML(t) : `<p class="muted" style="margin-top:0">${tr(`${t.qs.length} câu · Mã đề ${t.code} · Chạm 🔊 để nghe ở phần A`, `${t.qs.length} questions · Test ${t.code} · Tap 🔊 to listen in part A`)}</p>`}
    ${ltSections(t, t.done ? "review" : "do")}
    <div class="card t-foot">
      ${t.done
        ? `<button class="btn" id="ltNew">🔁 ${tr("Đề mới", "New test")}</button><button class="btn primary" id="ltHome">${tr("Xong", "Done")}</button>`
        : `<span class="muted" id="ltCount">${t.pick.filter(x => x != null).length}/${t.qs.length}</span><button class="btn primary" id="ltSubmit">✔ ${tr("Nộp bài", "Submit")}</button>`}
    </div>`);
  $("#ltBack").onclick = lessonView;
  $("#ltPrint").onclick = () => ltPrintMenu(t);
  document.querySelectorAll("[data-ltsay]").forEach(b => b.onclick = () => speak(t.qs[+b.dataset.ltsay].say, 0.75));
  if (t.done) {
    $("#ltNew").onclick = () => startLessonTest(t.L);
    $("#ltHome").onclick = lessonView;
    return;
  }
  document.querySelectorAll(".lt-opt").forEach(b => b.onclick = () => {
    const i = +b.dataset.q, k = +b.dataset.k;
    t.pick[i] = k;
    document.querySelectorAll(`.lt-opt[data-q="${i}"]`).forEach(x => x.classList.toggle("sel", x === b));
    const q = t.qs[i];
    if (q.opts[k].text && q.type !== "sent") speak(q.opts[k].text, 0.85);
    $("#ltCount").textContent = `${t.pick.filter(x => x != null).length}/${t.qs.length}`;
  });
  $("#ltSubmit").onclick = () => {
    const miss = t.pick.filter(x => x == null).length;
    if (miss && !confirm(tr(`Còn ${miss} câu chưa làm. Vẫn nộp bài?`, `${miss} questions unanswered. Submit anyway?`))) return;
    t.done = true;
    const right = t.qs.filter((q, i) => t.pick[i] === q.ans).length;
    t.score = Math.round(right / t.qs.length * 100) / 10;
    t.right = right;
    state.lessonBest = state.lessonBest || {};
    const b = state.lessonBest[t.L.id] = state.lessonBest[t.L.id] || {};
    if (b.test == null || t.score > b.test) b.test = t.score;
    state.stats.answered += t.qs.length; state.stats.correct += right;
    addStar(Math.round(t.score / 2));
    drawLessonTest();
    window.scrollTo(0, 0);
    t.score >= 5 ? ding() : buzz();
    speak(t.score >= 8 ? "Excellent!" : t.score >= 5 ? "Good job!" : "Good try!");
  };
}
function ltResultHTML(t) {
  return `<div class="card lt-result">
      <div class="celebrate">${t.score >= 8 ? "🏆" : t.score >= 5 ? "🎉" : "💪"}</div>
      <div class="lt-score">${t.score}<small>/10</small></div>
      <div>${tr(`Đúng ${t.right}/${t.qs.length} câu`, `${t.right}/${t.qs.length} correct`)}</div>
      <div class="muted" style="font-size:14px">${tr("Xem giải thích dưới mỗi câu. Câu sai hiện màu đỏ, đáp án đúng màu xanh.", "See the explanation under each question. Wrong in red, right answer in green.")}</div>
    </div>`;
}
function ltPrintMenu(t) {
  closeInstallGuide();
  const el = document.createElement("div");
  el.className = "sheet-wrap"; el.id = "installSheet";
  el.innerHTML = `<div class="sheet"><div class="row" style="justify-content:space-between"><h2 style="margin:0">🖨️ ${tr("In đề", "Print")}</h2><button class="btn icon" id="igClose">✕</button></div>
    <p class="muted">${tr("Phần A (nghe): phụ huynh đọc to từ cho con — danh sách từ cần đọc nằm ở trang đáp án.", "Part A (listening): a parent reads the words aloud — the list is on the answer page.")}</p>
    <div class="row" style="flex-direction:column;align-items:stretch">
      <button class="btn primary" data-pr="1">${tr("Đề + trang đáp án (khuyên dùng)", "Test + answer page (recommended)")}</button>
      <button class="btn" data-pr="0">${tr("Chỉ đề", "Test only")}</button>
      <button class="btn" data-pr="2">${tr("Chỉ đáp án", "Answers only")}</button>
    </div></div>`;
  document.body.appendChild(el);
  el.onclick = e => { if (e.target === el) el.remove(); };
  $("#igClose").onclick = () => el.remove();
  el.querySelectorAll("[data-pr]").forEach(b => b.onclick = () => { el.remove(); ltPrint(t, +b.dataset.pr); });
}
function ltPrint(t, mode) {
  const ABC = "ABCD";
  const head = `<div class="p-head"><h2 style="margin:0">${tr("BÀI KIỂM TRA THỬ", "PRACTICE TEST")} — ${esc(t.L.title)}</h2>
      <div>${tr("Họ tên", "Name")}: ……………………………… &nbsp; ${tr("Lớp", "Class")}: ………… &nbsp; ${tr("Điểm", "Score")}: ……/10 &nbsp; · ${tr("Mã đề", "Test")} ${t.code}</div></div>`;
  const paper = `${head}${ltSections(t, "print")}`;
  const key = `<div class="p-head"><h2 style="margin:0">${tr("ĐÁP ÁN", "ANSWERS")} — ${esc(t.L.title)} · ${t.code}</h2></div>
    <p><b>${tr("Từ phụ huynh đọc cho phần A", "Words to read aloud for part A")}:</b> ${t.qs.map((q, i) => q.type === "listen" ? `${i + 1}. <b>${esc(q.say)}</b>` : "").filter(Boolean).join(" &nbsp; ")}</p>
    <ol class="lt-key">${t.qs.map(q => `<li><b>${ABC[q.ans]}</b> — ${esc(T2(q.ex))}</li>`).join("")}</ol>`;
  let el = $("#printArea");
  if (!el) { el = document.createElement("div"); el.id = "printArea"; document.body.appendChild(el); }
  el.innerHTML = `<div class="p-paper lt-paper">${mode === 2 ? key : mode === 1 ? paper + `<hr class="p-break">` + key : paper}</div>`;
  document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  setTimeout(() => window.print(), 50);
}
