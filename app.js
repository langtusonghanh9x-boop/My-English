/* =========================================================
   Học Tiếng Anh — logic ứng dụng (không cần server, lưu tiến độ trên máy)
   ========================================================= */

const STORE_KEY = "hoc-tieng-anh-v1";
const DAY = 24 * 60 * 60 * 1000;
// Khoảng cách ôn tập (ngày) theo hộp Leitner 1..6
const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
const MAX_BOX = INTERVALS.length - 1;
const NEW_PER_SESSION = 10;

/* ---------- Lưu trữ ---------- */
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && s.progress) return Object.assign(defaultState(), s);
  } catch (e) { /* bỏ qua */ }
  return defaultState();
}
function defaultState() {
  return { progress: {}, custom: [], streak: { count: 0, last: null }, stats: { reviewed: 0, correct: 0, answered: 0 }, topic: "all", history: [], level: 0, stars: 0, picTopic: "all", uiLang: "vi" };
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* bỏ qua */ }
}
let state = loadState();

/* ---------- Dữ liệu từ ---------- */
function allWords() {
  const list = [];
  for (const [topic, words] of Object.entries(TOPICS)) {
    for (const [en, ipa, vi, ex] of words) list.push({ id: en.toLowerCase(), en, ipa, vi, ex, topic });
  }
  for (const w of state.custom) list.push({ ...w, id: w.en.toLowerCase(), topic: "Của tôi", custom: true });
  return list;
}
function topicNames() {
  const names = Object.keys(TOPICS);
  if (state.custom.length) names.push("Của tôi");
  return names;
}
function wordsInTopic(topic) {
  const all = allWords();
  return topic === "all" ? all : all.filter(w => w.topic === topic);
}
const prog = w => state.progress[w.id];
const isLearned = w => prog(w) && prog(w).box >= 1;
const isDue = w => prog(w) && prog(w).due <= Date.now();

/* ---------- Ôn tập ngắt quãng ---------- */
function grade(word, remembered) {
  const p = state.progress[word.id] || { box: 0, due: 0 };
  if (remembered) {
    p.box = Math.min(MAX_BOX, p.box + 1);
    p.due = Date.now() + INTERVALS[p.box] * DAY;
  } else {
    p.box = 1;
    p.due = Date.now(); // ôn lại ngay
  }
  state.progress[word.id] = p;
  state.stats.reviewed++;
  markStudied();
  save();
}
function markStudied() {
  const today = new Date().toDateString();
  const s = state.streak;
  if (s.last === today) return;
  const yesterday = new Date(Date.now() - DAY).toDateString();
  s.count = s.last === yesterday ? s.count + 1 : 1;
  s.last = today;
}
function currentStreak() {
  const s = state.streak;
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - DAY).toDateString();
  return (s.last === today || s.last === yesterday) ? s.count : 0;
}

/* ---------- Tiện ích ---------- */
const $ = sel => document.querySelector(sel);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, "").replace(/\s+/g, " ").trim();

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1800);
}

let voice = null, viVoice = null;
function pickVoice() {
  const voices = speechSynthesis.getVoices();
  voice = voices.find(v => v.lang === "en-US" && /Google|Natural|Samantha|Aria|Jenny/i.test(v.name))
       || voices.find(v => v.lang === "en-US")
       || voices.find(v => v.lang && v.lang.startsWith("en")) || null;
  viVoice = voices.find(v => /^vi/i.test(v.lang) && /Natural|Online|Google/i.test(v.name))
         || voices.find(v => /^vi/i.test(v.lang)) || null;
}
if ("speechSynthesis" in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

// Giọng đọc dự phòng (Google) khi máy không có sẵn giọng phù hợp, ví dụ tiếng Việt trên Chrome máy tính
let ttsAudio = null;
function stopAudio() { if (ttsAudio) { ttsAudio.pause(); ttsAudio = null; } }
function speakOnline(text, lang, rate, onEnd) {
  stopAudio();
  // Chia câu dài thành các đoạn ≤ 180 ký tự
  const parts = [];
  let cur = "";
  for (const piece of text.split(/(?<=[.!?,;:])\s+/)) {
    if ((cur + " " + piece).trim().length > 180 && cur) { parts.push(cur); cur = piece; }
    else cur = (cur + " " + piece).trim();
  }
  if (cur) parts.push(cur);
  const play = i => {
    if (i >= parts.length) { if (onEnd) onEnd(); return; }
    const a = new Audio(`https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${lang}&q=${encodeURIComponent(parts[i].slice(0, 200))}`);
    a.playbackRate = Math.max(0.6, Math.min(1.2, rate / 0.9));
    a.onended = () => { if (ttsAudio === a) play(i + 1); };
    ttsAudio = a;
    a.play().catch(() => { toast(tr("Không phát được giọng đọc", "Could not play the voice")); if (onEnd) onEnd(); });
  };
  play(0);
}

// onEnd: gọi một lần khi đọc xong (dùng cho chế độ nói chuyện rảnh tay)
let speakSeq = 0;
function speak(text, rate = 0.9, lang = "en-US", onEnd) {
  const isVi = /^vi/i.test(lang);
  const v = isVi ? viVoice : voice;
  const my = ++speakSeq;
  let fired = false;
  const done = onEnd ? () => { if (!fired && my === speakSeq) { fired = true; clearTimeout(timer); onEnd(); } } : null;
  // phòng khi trình duyệt không báo “đọc xong”
  const timer = onEnd ? setTimeout(done, 2500 + text.split(/\s+/).length * 520 / Math.max(rate, 0.5)) : 0;
  stopAudio();
  if (!("speechSynthesis" in window) || (!v && (isVi || !speechSynthesis.getVoices().length))) {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (navigator.onLine) speakOnline(text, isVi ? "vi" : "en", rate, done);
    else { toast(isVi ? tr("Máy chưa có giọng đọc tiếng Việt", "No Vietnamese voice on this device") : tr("Máy chưa có giọng đọc tiếng Anh", "No English voice on this device")); if (done) done(); }
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = isVi ? "vi-VN" : "en-US";
  u.rate = rate;
  if (v) u.voice = v;
  if (done) { u.onend = done; u.onerror = done; }
  speechSynthesis.speak(u);
}

function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function similarity(a, b) {
  a = norm(a); b = norm(b);
  if (!a && !b) return 1;
  return 1 - levenshtein(a, b) / Math.max(a.length, b.length);
}

function topicSelect(onChange) {
  const opts = [["all", tr("Tất cả chủ đề", "All topics")], ...topicNames().map(t => [t, topicLabel(t)])]
    .map(([v, l]) => `<option value="${esc(v)}" ${state.topic === v ? "selected" : ""}>${esc(l)}</option>`).join("");
  setTimeout(() => {
    const el = $("#topicSel");
    if (el) el.onchange = () => { state.topic = el.value; save(); onChange(); };
  });
  return `<select id="topicSel" aria-label="${tr("Chủ đề", "Topic")}">${opts}</select>`;
}
// Nếu chủ đề đã lưu không còn tồn tại (ví dụ đã xoá hết từ của tôi)
if (state.topic !== "all" && !topicNames().includes(state.topic)) state.topic = "all";

/* ---------- Điều hướng ---------- */
const views = { home, dict: dictView, pics: picView, convo: convoView, tests: testsView, interp: interpView, cards, quiz, listen, speakView, words };
const viewAlias = { speak: "speakView" };
function go(name) {
  if (window.speechSynthesis) speechSynthesis.cancel();
  stopAudio();
  stopRecognition();
  $("#view").className = "";
  pg = {}; // huỷ ván chơi hình ảnh đang dở
  tst = null; // huỷ bài kiểm tra đang xem
  document.body.classList.remove("printing");
  cv = null; // huỷ hội thoại đang dở
  ac = null; // huỷ trò chuyện AI đang mở
  document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  location.hash = name;
  views[viewAlias[name] || name]();
  window.scrollTo(0, 0);
}
document.querySelectorAll(".nav button[data-view]").forEach(b => b.onclick = () => go(b.dataset.view));
const render = html => { $("#view").innerHTML = html; };
applyUiLang();

/* =========================================================
   TRANG CHỦ
   ========================================================= */
function home() {
  const all = allWords();
  const learned = all.filter(isLearned).length;
  const due = all.filter(isDue).length;
  const acc = state.stats.answered ? Math.round(state.stats.correct / state.stats.answered * 100) : 0;
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  render(`
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <h1>${greet}! 👋</h1>
      ${langSwitchHTML()}
    </div>
    <p class="sub">${tr("Mỗi ngày một chút — kiên trì là chìa khoá.", "A little every day — consistency is the key.")}</p>

    <div class="stats">
      <div class="card stat"><b>🔥 ${currentStreak()}</b><span>${tr("ngày liên tiếp", "day streak")}</span></div>
      <div class="card stat"><b>${learned}</b><span>${tr("từ đã học", "words learned")}</span></div>
      <div class="card stat"><b>${acc}%</b><span>${tr("trả lời đúng", "correct")}</span></div>
    </div>

    <div class="card" style="margin-top:12px">
      <div class="row" style="justify-content:space-between;margin-bottom:8px">
        <b>${tr("Tiến độ", "Progress")}</b><span class="muted">${learned}/${all.length} ${tr("từ", "words")}</span>
      </div>
      <div class="progress"><div style="width:${all.length ? learned / all.length * 100 : 0}%"></div></div>
      <button class="btn primary block" style="margin-top:14px" id="startBtn">
        ${due ? tr(`Ôn ${due} từ đến hạn`, `Review ${due} due words`) : tr("Học từ mới", "Learn new words")} →
      </button>
    </div>

    <h2>${tr("Chế độ luyện tập", "Practice modes")}</h2>
    <div class="modes">
      <button class="card mode" data-go="pics"><span class="ic">🖼️</span><b>${tr("Học qua hình", "Learn with pictures")}</b><span>${tr("Trò chơi cho bé đến người lớn", "Games for kids to adults")}</span></button>
      <button class="card mode" data-go="tests"><span class="ic">📝</span><b>${tr("Kiểm tra", "Tests")}</b><span>${tr("Đề ngẫu nhiên theo cấp độ, có đáp án & giải thích, in được", "Random tests by level, with answers & explanations, printable")}</span></button>
      <button class="card mode" data-go="convo"><span class="ic">💬</span><b>${tr("Giao tiếp", "Conversation")}</b><span>${tr("Nói chuyện qua lại theo tình huống", "Talk back and forth in real situations")}</span></button>
      <button class="card mode" data-go="interp"><span class="ic">🔁</span><b>${tr("Phiên dịch", "Interpreter")}</b><span>${tr("Nói Việt ↔ Anh, app dịch và đọc to", "Speak VI ↔ EN, the app translates aloud")}</span></button>
      <button class="card mode" data-go="dict"><span class="ic">📖</span><b>${tr("Tra từ điển", "Dictionary")}</b><span>${tr("Tra mọi từ Anh ↔ Việt", "Look up any word EN ↔ VI")}</span></button>
      <button class="card mode" data-go="cards"><span class="ic">🃏</span><b>${tr("Thẻ nhớ", "Flashcards")}</b><span>${tr("Lật thẻ, ôn tập ngắt quãng", "Flip cards, spaced repetition")}</span></button>
      <button class="card mode" data-go="quiz"><span class="ic">✅</span><b>${tr("Trắc nghiệm", "Quiz")}</b><span>${tr("10 câu chọn nghĩa đúng", "10 multiple-choice questions")}</span></button>
      <button class="card mode" data-go="listen"><span class="ic">🎧</span><b>${tr("Nghe viết", "Dictation")}</b><span>${tr("Nghe và gõ lại từ", "Listen and type the word")}</span></button>
      <button class="card mode" data-go="speak"><span class="ic">🎤</span><b>${tr("Phát âm", "Pronunciation")}</b><span>${tr("Nói và được chấm điểm", "Speak and get a score")}</span></button>
      <button class="card mode" data-go="words"><span class="ic">📚</span><b>${tr("Từ vựng", "Word list")}</b><span>${tr("Xem & thêm từ của bạn", "Browse & add your words")}</span></button>
    </div>
  `);
  $("#startBtn").onclick = () => go("cards");
  document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
}

/* =========================================================
   THẺ NHỚ (Flashcards + Leitner)
   ========================================================= */
let deck = [], deckPos = 0, deckDone = 0;
function buildDeck() {
  const pool = wordsInTopic(state.topic);
  const due = shuffle(pool.filter(isDue));
  const fresh = shuffle(pool.filter(w => !prog(w))).slice(0, NEW_PER_SESSION);
  deck = [...due, ...fresh];
  deckPos = 0; deckDone = 0;
}
function cards() { buildDeck(); showCard(); }
function showCard() {
  const header = `
    <h1>${tr("Thẻ nhớ", "Flashcards")}</h1>
    <p class="sub">${tr("Chạm vào thẻ để lật. Từ bạn nhớ sẽ được hẹn ôn lại thưa dần.", "Tap the card to flip it. Words you remember come back less and less often.")}</p>
    ${topicSelect(cards)}`;

  if (deckPos >= deck.length) {
    const pool = wordsInTopic(state.topic);
    const next = pool.filter(w => prog(w) && !isDue(w)).sort((a, b) => prog(a).due - prog(b).due)[0];
    render(`${header}
      <div class="card empty" style="margin-top:16px">
        <div class="ic">🎉</div>
        <h2>${deckDone ? tr(`Xong! Bạn đã ôn ${deckDone} thẻ.`, `Done! You reviewed ${deckDone} cards.`) : tr("Không còn thẻ nào cần ôn.", "No cards to review right now.")}</h2>
        <p class="muted">${next ? `${tr("Lần ôn tiếp theo", "Next review")}: ${new Date(prog(next).due).toLocaleDateString(tr("vi-VN", "en-US"))}` : ""}</p>
        <div class="row" style="justify-content:center">
          <button class="btn" id="moreBtn">${tr("Học thêm 10 từ", "Learn 10 more words")}</button>
          <button class="btn primary" id="quizBtn">${tr("Làm trắc nghiệm", "Take a quiz")}</button>
        </div>
      </div>`);
    $("#quizBtn").onclick = () => go("quiz");
    $("#moreBtn").onclick = () => {
      const pool2 = wordsInTopic(state.topic);
      let extra = shuffle(pool2.filter(w => !prog(w))).slice(0, NEW_PER_SESSION);
      if (!extra.length) extra = shuffle(pool2).slice(0, NEW_PER_SESSION); // đã học hết → ôn ngẫu nhiên
      deck = extra; deckPos = 0; deckDone = 0; showCard();
    };
    return;
  }

  const w = deck[deckPos];
  const isNew = !prog(w);
  render(`${header}
    <div class="row" style="justify-content:space-between;margin-top:14px">
      <span class="muted">${deckPos + 1} / ${deck.length} ${isNew ? `· <b style='color:var(--warn)'>${tr("Từ mới", "New word")}</b>` : ""}</span>
      <span class="muted">${esc(topicLabel(w.topic))}</span>
    </div>
    <div class="flash" id="flash">
      <div class="flash-inner">
        <div class="card face front">
          <div class="word">${esc(w.en)}</div>
          <div class="ipa">${esc(w.ipa || "")}</div>
          <div class="hint">${tr("Chạm để xem nghĩa", "Tap to see the meaning")}</div>
        </div>
        <div class="card face back">
          <div class="word" style="font-size:24px">${esc(w.en)}</div>
          <div class="mean">${esc(w.vi)}</div>
          ${w.ex ? `<div class="ex">“${esc(w.ex)}”</div>` : ""}
        </div>
      </div>
    </div>
    <div class="row" style="justify-content:center;margin-bottom:14px">
      <button class="btn icon" id="sayWord">🔊 ${tr("Nghe từ", "Word")}</button>
      ${w.ex ? `<button class="btn icon" id="sayEx">🔊 ${tr("Câu ví dụ", "Example")}</button>` : ""}
    </div>
    <div class="answer-row">
      <button class="btn bad" id="forgot">😕 ${tr("Chưa nhớ", "Forgot")}</button>
      <button class="btn good" id="knew">😀 ${tr("Đã nhớ", "Got it")}</button>
    </div>
  `);
  speak(w.en);
  $("#flash").onclick = () => $("#flash").classList.toggle("flipped");
  $("#sayWord").onclick = () => speak(w.en);
  if (w.ex) $("#sayEx").onclick = () => speak(w.ex);
  $("#knew").onclick = () => { grade(w, true); deckPos++; deckDone++; showCard(); };
  $("#forgot").onclick = () => {
    grade(w, false);
    deck.push(w); // gặp lại cuối phiên
    deckPos++; deckDone++; showCard();
  };
}

/* =========================================================
   TRẮC NGHIỆM
   ========================================================= */
let qList = [], qPos = 0, qScore = 0;
function quiz() {
  const pool = wordsInTopic(state.topic);
  if (pool.length < 4) {
    render(`<h1>${tr("Trắc nghiệm", "Quiz")}</h1>${topicSelect(quiz)}<div class="card empty" style="margin-top:16px">${tr("Cần ít nhất 4 từ trong chủ đề này.", "This topic needs at least 4 words.")}</div>`);
    return;
  }
  // Ưu tiên từ đã học để kiểm tra lại, bổ sung từ khác cho đủ 10 câu
  const learned = shuffle(pool.filter(isLearned));
  const others = shuffle(pool.filter(w => !isLearned(w)));
  qList = [...learned, ...others].slice(0, 10).map(w => ({ w, reverse: Math.random() < 0.4 }));
  qPos = 0; qScore = 0;
  showQuestion();
}
function showQuestion() {
  const header = `<h1>${tr("Trắc nghiệm", "Quiz")}</h1><p class="sub">${tr("Chọn đáp án đúng.", "Choose the correct answer.")}</p>${topicSelect(quiz)}`;
  if (qPos >= qList.length) {
    const pct = Math.round(qScore / qList.length * 100);
    render(`${header}
      <div class="card" style="margin-top:16px;text-align:center">
        <div class="result-big">${qScore}/${qList.length}</div>
        <p>${pct >= 80 ? tr("Xuất sắc! 🌟", "Excellent! 🌟") : pct >= 50 ? tr("Khá tốt, cố lên! 💪", "Good job, keep going! 💪") : tr("Ôn lại thẻ nhớ rồi thử lại nhé 📖", "Review your flashcards and try again 📖")}</p>
        <div class="row" style="justify-content:center">
          <button class="btn" id="toCards">${tr("Ôn thẻ nhớ", "Review flashcards")}</button>
          <button class="btn primary" id="again">${tr("Làm lại", "Try again")}</button>
        </div>
      </div>`);
    $("#again").onclick = quiz;
    $("#toCards").onclick = () => go("cards");
    return;
  }
  const { w, reverse } = qList[qPos];
  const pool = wordsInTopic(state.topic).filter(x => x.id !== w.id);
  const wrong = shuffle(pool).slice(0, 3);
  const options = shuffle([w, ...wrong]);
  const label = x => reverse ? x.en : x.vi;

  render(`${header}
    <div class="card" style="margin-top:16px">
      <div class="row" style="justify-content:space-between">
        <span class="muted">${tr("Câu", "Question")} ${qPos + 1}/${qList.length}</span><span class="muted">${tr("Điểm", "Score")}: ${qScore}</span>
      </div>
      <div class="progress" style="margin:10px 0 16px"><div style="width:${qPos / qList.length * 100}%"></div></div>
      <p class="muted" style="text-align:center;margin:0">${reverse ? tr("Từ tiếng Anh nào có nghĩa là:", "Which English word means:") : tr("Nghĩa của từ:", "What does this word mean?")}</p>
      <div class="q-word">${esc(reverse ? w.vi : w.en)}</div>
      ${!reverse ? `<div style="text-align:center"><button class="btn icon" id="say">🔊 ${esc(w.ipa || tr("Nghe", "Listen"))}</button></div>` : ""}
      <div class="options">
        ${options.map((o, i) => `<button class="btn option" data-i="${i}">${String.fromCharCode(65 + i)}. ${esc(label(o))}</button>`).join("")}
      </div>
      <button class="btn primary block" id="next" style="margin-top:14px;display:none">${tr("Tiếp tục", "Next")} →</button>
    </div>`);
  if (!reverse) { $("#say").onclick = () => speak(w.en); speak(w.en); }

  document.querySelectorAll(".option").forEach(btn => btn.onclick = () => {
    const chosen = options[+btn.dataset.i];
    const ok = chosen.id === w.id;
    document.querySelectorAll(".option").forEach(b => {
      b.disabled = true;
      if (options[+b.dataset.i].id === w.id) b.classList.add("correct");
    });
    if (!ok) btn.classList.add("wrong");
    state.stats.answered++;
    if (ok) { qScore++; state.stats.correct++; }
    else { const p = state.progress[w.id]; if (p) { p.box = 1; p.due = Date.now(); } }
    markStudied(); save();
    if (reverse) speak(w.en);
    $("#next").style.display = "flex";
    $("#next").focus();
  });
  $("#next").onclick = () => { qPos++; showQuestion(); };
}

/* =========================================================
   NGHE VIẾT (Dictation)
   ========================================================= */
let lWord = null;
function listen() {
  const pool = wordsInTopic(state.topic);
  const learned = pool.filter(isLearned);
  lWord = shuffle(learned.length >= 3 ? learned : pool)[0];
  render(`
    <h1>${tr("Nghe viết", "Dictation")}</h1>
    <p class="sub">${tr("Nghe từ được đọc rồi gõ lại cho đúng chính tả.", "Listen to the word and type it with the correct spelling.")}</p>
    ${topicSelect(listen)}
    <div class="card" style="margin-top:16px;text-align:center">
      <button class="btn primary big-play" id="play" aria-label="${tr("Phát âm thanh", "Play")}">🔊</button>
      <div class="row" style="justify-content:center;margin-bottom:14px">
        <button class="btn icon" id="slow">🐢 ${tr("Đọc chậm", "Slow")}</button>
        <button class="btn icon" id="hint">💡 ${tr("Gợi ý", "Hint")}</button>
      </div>
      <div class="row">
        <input type="text" id="ans" class="grow" placeholder="${tr("Gõ từ bạn nghe được...", "Type the word you hear...")}" autocomplete="off" autocapitalize="off" spellcheck="false" style="flex:1;width:auto">
        <button class="btn primary" id="check">${tr("Kiểm tra", "Check")}</button>
      </div>
      <div id="fb"></div>
      <button class="btn block" id="nextL" style="margin-top:12px">${tr("Từ khác", "Another word")} →</button>
    </div>`);
  setTimeout(() => speak(lWord.en), 300);
  $("#play").onclick = () => speak(lWord.en);
  $("#slow").onclick = () => speak(lWord.en, 0.55);
  $("#hint").onclick = () => toast(tr(`Nghĩa: ${lWord.vi} · ${lWord.en.length} ký tự`, `Meaning: ${lWord.vi} · ${lWord.en.length} letters`));
  $("#nextL").onclick = listen;
  const check = () => {
    const val = $("#ans").value;
    if (!val.trim()) return;
    const ok = norm(val) === norm(lWord.en);
    state.stats.answered++;
    if (ok) state.stats.correct++;
    markStudied(); save();
    $("#fb").innerHTML = ok
      ? `<div class="feedback ok">✔ ${tr("Chính xác!", "Correct!")} <b>${esc(lWord.en)}</b> — ${esc(lWord.vi)}</div>`
      : `<div class="feedback no">✘ ${tr("Đáp án", "Answer")}: <b>${esc(lWord.en)}</b> ${esc(lWord.ipa || "")} — ${esc(lWord.vi)}</div>`;
    if (ok) setTimeout(listen, 1400);
  };
  $("#check").onclick = check;
  $("#ans").onkeydown = e => { if (e.key === "Enter") check(); };
}

/* =========================================================
   PHÁT ÂM (Speech recognition)
   ========================================================= */
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, sWord = null, sMode = "word";
function stopRecognition() { if (rec) { try { rec.abort(); } catch (e) {} rec = null; } }
function micError(code) {
  return ({
    "not-allowed": tr("Bạn cần cho phép dùng micro", "Please allow microphone access"),
    "no-speech": tr("Không nghe thấy gì, thử lại nhé", "Didn't hear anything, try again"),
    "network": tr("Cần kết nối mạng để nhận diện giọng nói", "Speech recognition needs an internet connection"),
    "language-not-supported": tr("Trình duyệt chưa hỗ trợ nghe ngôn ngữ này", "This browser can't recognise that language")
  })[code] || tr("Lỗi micro: ", "Microphone error: ") + code;
}
function speakView() {
  const pool = wordsInTopic(state.topic);
  sWord = shuffle(pool)[0];
  const target = sMode === "word" || !sWord.ex ? sWord.en : sWord.ex;
  render(`
    <h1>${tr("Luyện phát âm", "Pronunciation")}</h1>
    <p class="sub">${tr("Nghe mẫu, sau đó bấm micro và đọc to.", "Listen to the model, then tap the mic and read it aloud.")}</p>
    <div class="row">
      <div class="grow">${topicSelect(speakView)}</div>
      <select id="sMode" style="width:auto">
        <option value="word" ${sMode === "word" ? "selected" : ""}>${tr("Từ", "Word")}</option>
        <option value="sentence" ${sMode === "sentence" ? "selected" : ""}>${tr("Câu", "Sentence")}</option>
      </select>
    </div>
    <div class="card" style="margin-top:16px;text-align:center">
      <div class="q-word" style="font-size:${target.length > 20 ? 22 : 32}px">${esc(target)}</div>
      <div class="ipa">${sMode === "word" ? esc(sWord.ipa || "") : ""}</div>
      <p class="muted" style="margin:4px 0 16px">${esc(sWord.vi)}</p>
      <div class="row" style="justify-content:center">
        <button class="btn" id="model">🔊 ${tr("Nghe mẫu", "Listen")}</button>
        <button class="btn primary mic" id="mic">🎤 ${tr("Bấm để nói", "Tap to speak")}</button>
      </div>
      <div id="fb"></div>
      <button class="btn block" id="nextS" style="margin-top:12px">${tr("Câu khác", "Next one")} →</button>
    </div>
    ${Recognition ? "" : `<p class="muted" style="margin-top:12px">⚠ ${tr("Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy dùng Chrome hoặc Edge (máy tính / Android), hoặc Safari trên iPhone đời mới.", "This browser does not support speech recognition. Use Chrome or Edge (computer / Android), or Safari on a recent iPhone.")}</p>`}
  `);
  $("#sMode").onchange = e => { sMode = e.target.value; speakView(); };
  $("#model").onclick = () => speak(target, 0.85);
  $("#nextS").onclick = speakView;
  $("#mic").onclick = () => {
    if (!Recognition) { toast(tr("Trình duyệt không hỗ trợ micro", "This browser does not support the microphone")); return; }
    if (rec) { stopRecognition(); $("#mic").classList.remove("listening"); $("#mic").textContent = "🎤 " + tr("Bấm để nói", "Tap to speak"); return; }
    speechSynthesis.cancel();
    rec = new Recognition();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    const mic = $("#mic");
    mic.classList.add("listening"); mic.textContent = "⏺ " + tr("Đang nghe...", "Listening...");
    rec.onresult = e => {
      const alts = Array.from(e.results[0]).map(a => a.transcript);
      const best = alts.reduce((b, a) => similarity(a, target) > similarity(b, target) ? a : b, alts[0]);
      const score = Math.round(similarity(best, target) * 100);
      state.stats.answered++;
      if (score >= 80) state.stats.correct++;
      markStudied(); save();
      const cls = score >= 80 ? "ok" : "no";
      const msg = score >= 90 ? tr("Tuyệt vời! 🌟", "Excellent! 🌟") : score >= 80 ? tr("Tốt lắm! 👍", "Well done! 👍") : score >= 50 ? tr("Gần đúng rồi, thử lại nhé", "Almost there, try again") : tr("Chưa đúng, nghe mẫu rồi thử lại", "Not quite — listen to the model and try again");
      $("#fb").innerHTML = `<div class="feedback ${cls}">${msg} — ${score} ${tr("điểm", "points")}<br><span style="font-weight:400">${tr("Máy nghe được", "Heard")}: “${esc(best)}”</span></div>`;
    };
    rec.onerror = e => {
      const m = micError(e.error);
      if (e.error !== "aborted") toast(m);
    };
    rec.onend = () => { rec = null; if ($("#mic")) { mic.classList.remove("listening"); mic.textContent = "🎤 " + tr("Bấm để nói", "Tap to speak"); } };
    rec.start();
  };
}

/* =========================================================
   TỪ VỰNG (danh sách + thêm từ)
   ========================================================= */
let wFilter = "all", wSearch = "";
function words() {
  const names = ["all", ...topicNames()];
  if (!names.includes(wFilter)) wFilter = "all";
  render(`
    <h1>${tr("Từ vựng", "Word list")}</h1>
    <p class="sub">${allWords().length} ${tr("từ · Cột xanh thể hiện mức độ ghi nhớ.", "words · Green bars show how well you remember each one.")}</p>

    <details class="card" style="margin-bottom:16px">
      <summary style="cursor:pointer;font-weight:700">➕ ${tr("Thêm từ của bạn", "Add your own word")}</summary>
      <div class="form-grid" style="margin-top:12px">
        <input type="text" id="nEn" placeholder="${tr("Từ tiếng Anh (vd: sunshine)", "English word (e.g. sunshine)")}" autocapitalize="off">
        <input type="text" id="nVi" placeholder="${tr("Nghĩa tiếng Việt (vd: ánh nắng)", "Vietnamese meaning (e.g. ánh nắng)")}">
        <input type="text" id="nEx" placeholder="${tr("Câu ví dụ (không bắt buộc)", "Example sentence (optional)")}">
        <button class="btn primary" id="addBtn">${tr("Lưu từ", "Save word")}</button>
      </div>
    </details>

    <input type="text" id="search" placeholder="🔍 ${tr("Tìm từ...", "Search...")}" value="${esc(wSearch)}" style="margin-bottom:12px">
    <div class="chips">
      ${names.map(n => `<button class="chip ${wFilter === n ? "active" : ""}" data-t="${esc(n)}">${n === "all" ? tr("Tất cả", "All") : esc(topicLabel(n))}</button>`).join("")}
    </div>
    <div class="word-list" id="list"></div>

    <h2>${tr("Dữ liệu", "Data")}</h2>
    <div class="row">
      <button class="btn" id="exportBtn">⬇ ${tr("Sao lưu tiến độ", "Back up progress")}</button>
      <label class="btn" style="margin:0">⬆ ${tr("Khôi phục", "Restore")}<input type="file" id="importFile" accept=".json" hidden></label>
      <button class="btn bad" id="resetBtn">${tr("Xoá tiến độ", "Reset progress")}</button>
    </div>
    <p class="muted" style="font-size:13px">${tr("Tiến độ được lưu trên từng thiết bị. Dùng “Sao lưu” rồi “Khôi phục” để chuyển sang máy khác.", "Progress is saved on each device. Use “Back up” then “Restore” to move it to another device.")}</p>
  `);

  const drawList = () => {
    const q = wSearch.toLowerCase().trim();
    const list = wordsInTopic(wFilter).filter(w => !q || w.en.toLowerCase().includes(q) || w.vi.toLowerCase().includes(q));
    $("#list").innerHTML = list.length ? list.map(w => {
      const box = prog(w)?.box || 0;
      return `<div class="card word-item">
        <button class="btn icon" data-say="${esc(w.en)}" aria-label="${tr("Nghe", "Listen")}">🔊</button>
        <div class="grow"><div class="en">${esc(w.en)} <span class="ipa" style="font-weight:400;font-size:14px">${esc(w.ipa || "")}</span></div><div class="vi">${esc(w.vi)}</div></div>
        <div class="level" title="${tr("Mức", "Level")} ${box}/${MAX_BOX}">${Array.from({ length: MAX_BOX }, (_, i) => `<i class="${i < box ? "on" : ""}"></i>`).join("")}</div>
        ${w.custom ? `<button class="btn icon bad" data-del="${esc(w.id)}" aria-label="${tr("Xoá", "Delete")}">✕</button>` : ""}
      </div>`;
    }).join("") : `<div class="card empty muted">${tr("Không tìm thấy từ nào.", "No words found.")}</div>`;
    document.querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
    document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      if (!confirm(tr("Xoá từ này?", "Delete this word?"))) return;
      state.custom = state.custom.filter(c => c.en.toLowerCase() !== b.dataset.del);
      delete state.progress[b.dataset.del];
      save(); words();
    });
  };
  drawList();

  $("#search").oninput = e => { wSearch = e.target.value; drawList(); };
  document.querySelectorAll(".chip").forEach(c => c.onclick = () => { wFilter = c.dataset.t; words(); });

  $("#addBtn").onclick = () => {
    const en = $("#nEn").value.trim(), vi = $("#nVi").value.trim(), ex = $("#nEx").value.trim();
    if (!en || !vi) { toast(tr("Nhập cả từ và nghĩa nhé", "Please enter both the word and its meaning")); return; }
    if (allWords().some(w => w.id === en.toLowerCase())) { toast(tr("Từ này đã có rồi", "This word is already in the list")); return; }
    state.custom.push({ en, vi, ex, ipa: "" });
    save(); wFilter = "Của tôi"; toast(tr("Đã thêm “", "Added “") + en + "”"); words();
  };

  $("#exportBtn").onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `hoc-tieng-anh-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  $("#importFile").onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    f.text().then(t => {
      const data = JSON.parse(t);
      if (!data.progress) throw new Error();
      state = Object.assign(defaultState(), data);
      uiLang = state.uiLang === "en" ? "en" : "vi"; applyUiLang(); save(); toast(tr("Đã khôi phục dữ liệu", "Data restored")); words();
    }).catch(() => toast(tr("File không hợp lệ", "Invalid file")));
  };
  $("#resetBtn").onclick = () => {
    if (!confirm(tr("Xoá toàn bộ tiến độ học? (Từ bạn tự thêm vẫn được giữ)", "Reset all learning progress? (Words you added are kept)"))) return;
    state.progress = {}; state.stats = { reviewed: 0, correct: 0, answered: 0 }; state.streak = { count: 0, last: null };
    save(); toast(tr("Đã xoá tiến độ", "Progress reset")); words();
  };
}

/* ---------- Khởi động ---------- */
const start = location.hash.slice(1);
go(["home", "dict", "pics", "convo", "tests", "interp", "cards", "quiz", "listen", "speak", "words"].includes(start) ? start : "home");

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
