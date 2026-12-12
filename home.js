/* =========================================================
   TRANG CHỦ theo lứa tuổi + câu chào theo giờ thật của máy người dùng
   Lứa tuổi dùng chung state.level: 1 = Bé, 2 = Thiếu nhi, 3 = Người lớn
   ========================================================= */

let homeTimer = null;

// Áp giao diện theo lứa tuổi cho toàn app (màu, cỡ chữ, menu)
function applyAge() {
  document.body.dataset.age = state.level || 0;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = { 1: "#f97316", 2: "#0891b2", 3: "#4f46e5" }[state.level] || "#4f46e5";
}
function setAge(l) {
  state.level = l;
  state.picTopic = "all";
  state.testLevel = l;
  state.aiChatCfg = { ...(state.aiChatCfg || { partner: l === 1 ? "teacher" : "friend", topic: "", correct: true, hands: false }), level: l };
  save();
  applyAge();
}

/* ---------- Câu chào theo giờ ---------- */
function greetInfo(d = new Date()) {
  const h = d.getHours();
  if (h >= 4 && h < 12) return {
    key: "morning", ic: h < 7 ? "🌅" : "☀️", en: "Good morning", vi: "Chào buổi sáng",
    kid: E("Bé ăn sáng chưa? Cùng học vài từ mới nhé!", "Had breakfast? Let's learn some new words!"),
    tip: E("Buổi sáng đầu óc minh mẫn nhất — học 10 phút là đủ!", "Your mind is fresh in the morning — 10 minutes is enough!")
  };
  if (h >= 12 && h < 18) return {
    key: "afternoon", ic: h < 14 ? "🌞" : "🌤️", en: "Good afternoon", vi: h < 14 ? "Chào buổi trưa" : "Chào buổi chiều",
    kid: E("Chiều rồi! Chơi trò chơi tiếng Anh nào!", "It's the afternoon! Time for an English game!"),
    tip: E(h < 14 ? "Nghỉ trưa rồi học một chút cho tỉnh táo nhé." : "Một bài kiểm tra ngắn buổi chiều giúp nhớ lâu hơn.", h < 14 ? "Have a rest, then a quick lesson to stay sharp." : "A short afternoon test helps you remember longer.")
  };
  if (h >= 18 && h < 22) return {
    key: "evening", ic: "🌆", en: "Good evening", vi: "Chào buổi tối",
    kid: E("Tối rồi! Học cùng bố mẹ nhé!", "It's evening! Learn together with mum and dad!"),
    tip: E("Buổi tối hợp để ôn lại — lật vài thẻ nhớ trước khi ngủ.", "Evenings are good for review — flip a few flashcards before bed.")
  };
  return {
    key: "night", ic: "🌙", en: "Good evening", vi: "Khuya rồi",
    kid: E("Khuya rồi, bé đi ngủ thôi! Mai mình học tiếp nhé 😴", "It's late — bedtime! Let's learn more tomorrow 😴"),
    tip: E("Khuya rồi — ôn nhanh vài từ rồi nghỉ ngơi, ngủ đủ giúp nhớ bài lâu hơn.", "It's late — a quick review, then rest. Good sleep helps memory.")
  };
}
const two = n => String(n).padStart(2, "0");
function clockText(d) { return `${two(d.getHours())}:${two(d.getMinutes())}<span class="sec">:${two(d.getSeconds())}</span>`; }
function dateText(d) { return d.toLocaleDateString(tr("vi-VN", "en-GB"), { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
function greetTitle(g) { return `${g.en}${state.userName ? ", " + esc(state.userName) : ""}!`; }

function heroHTML(age) {
  const d = new Date(), g = greetInfo(d);
  return `<div class="hero hero-${g.key}" id="hero">
      <div class="hero-ic" id="hIc">${g.ic}</div>
      <div class="grow">
        <h1 class="hero-title" id="hTitle">${greetTitle(g)}</h1>
        <div class="hero-sub" id="hSub">${uiLang === "vi" ? `${esc(g.vi)}${state.userName ? " " + esc(state.userName) : ""}! ` : ""}${esc(T2(age === 1 ? g.kid : g.tip))}</div>
        <div class="hero-clock"><b id="hTime">${clockText(d)}</b> <span id="hDate">${esc(dateText(d))}</span></div>
      </div>
      <button class="btn icon hero-say" id="hSay" aria-label="${tr("Nghe lời chào", "Hear the greeting")}">🔊</button>
    </div>`;
}
// Đồng hồ chạy theo giờ máy; sang buổi mới thì đổi câu chào
function startHomeClock(age) {
  clearInterval(homeTimer);
  let key = greetInfo().key, day = new Date().getDate();
  homeTimer = setInterval(() => {
    if (!$("#hTime")) { clearInterval(homeTimer); return; }
    const d = new Date();
    $("#hTime").innerHTML = clockText(d);
    const g = greetInfo(d);
    if (g.key !== key || d.getDate() !== day) {
      key = g.key; day = d.getDate();
      $("#hero").outerHTML = heroHTML(age);
      bindHero();
    }
  }, 1000);
}
function bindHero() {
  $("#hSay").onclick = () => {
    const g = greetInfo();
    speak(`${g.en}${state.userName ? ", " + state.userName : ""}!`, 0.9);
  };
}

/* ---------- Chọn lứa tuổi ---------- */
function agePickerHTML(first) {
  return `
    <div class="row" style="justify-content:space-between;align-items:flex-start">
      <h1>${first ? "👋 " + tr("Chào mừng bạn!", "Welcome!") : tr("Ai đang học?", "Who is learning?")}</h1>
      ${langSwitchHTML()}
    </div>
    <p class="sub">${tr("Chọn lứa tuổi để app hiển thị giao diện và bài học phù hợp. Có thể đổi bất cứ lúc nào ở trang chủ.", "Choose an age group so the app shows a matching look and lessons. You can change it any time on the home page.")}</p>
    <div class="level-grid">
      ${[1, 2, 3].map(k => `
        <button class="card level-card age-card age-c${k} ${state.level === k ? "active" : ""}" data-age="${k}">
          <span class="lv-icon">${LV[k].icon}</span>
          <b>${T(LV[k].name)}</b><span class="muted">${T(LV[k].age)}</span>
          <small>${esc(T2(AGE_LOOK[k]))}</small>
        </button>`).join("")}
    </div>
    <label class="muted" style="display:block;margin-top:16px;font-size:14px">${tr("Tên của bạn (không bắt buộc) — để app chào bạn", "Your name (optional) — so the app can greet you")}
      <input type="text" id="uName" value="${esc(state.userName || "")}" maxlength="20" placeholder="${tr("vd: Lan, Minh…", "e.g. Lan, Minh…")}" autocomplete="off" style="margin-top:6px">
    </label>
    ${first ? "" : `<button class="btn block" id="ageCancel" style="margin-top:12px">${tr("Giữ nguyên", "Keep current")}</button>`}`;
}
const AGE_LOOK = {
  1: E("Màu sắc vui tươi, chữ to, ít chữ, nhiều hình và âm thanh. Chỉ hiện các trò chơi dễ.", "Bright colours, big text, few words, lots of pictures and sound. Only easy games."),
  2: E("Sinh động, có sao thưởng và chuỗi ngày học, đủ các chế độ luyện tập.", "Lively, with stars and streaks, all practice modes."),
  3: E("Gọn gàng, nhiều thông tin: tiến độ, độ chính xác, từ cần ôn.", "Clean and detailed: progress, accuracy, words to review.")
};
function showAgePicker(first) {
  clearInterval(homeTimer);
  render(agePickerHTML(first));
  const saveName = () => { state.userName = $("#uName").value.trim().slice(0, 20); save(); };
  document.querySelectorAll("button[data-age]").forEach(b => b.onclick = () => { saveName(); setAge(+b.dataset.age); home(); });
  if ($("#ageCancel")) $("#ageCancel").onclick = () => { saveName(); home(); };
}

/* ---------- Các ô chế độ ---------- */
const MODES = [
  { go: "lesson", ic: "📚", c: "c6", t: E("Ôn bài của lớp", "Class review"), d: E("Ôn đúng bài trên lớp: từ vựng, hỏi – đáp, thi thử", "Review your class unit: words, Q&A, practice test"), kid: E("Ôn bài", "Review") },
  { go: "pics", ic: "🖼️", c: "c1", t: E("Học qua hình", "Learn with pictures"), d: E("Trò chơi hình ảnh vui nhộn", "Fun picture games"), kid: E("Xem hình học từ", "Picture words") },
  { go: "tests", ic: "📝", c: "c2", t: E("Kiểm tra", "Tests"), d: E("Đề ngẫu nhiên, có đáp án & giải thích, in được", "Random tests with answers & explanations, printable"), kid: E("Đố vui", "Quiz time") },
  { go: "convo", ic: "💬", c: "c3", t: E("Giao tiếp", "Conversation"), d: E("Tình huống có sẵn & trò chuyện tự do với AI", "Ready-made situations & free chat with AI"), kid: E("Nói chuyện", "Let's talk") },
  { go: "cards", ic: "🃏", c: "c4", t: E("Thẻ nhớ", "Flashcards"), d: E("Lật thẻ, ôn tập ngắt quãng", "Flip cards, spaced repetition"), kid: E("Lật thẻ", "Flip cards") },
  { go: "speak", ic: "🎤", c: "c5", t: E("Phát âm", "Pronunciation"), d: E("Nói và được chấm điểm", "Speak and get a score"), kid: E("Tập nói", "Say it") },
  { go: "interp", ic: "🔁", c: "c6", t: E("Phiên dịch", "Interpreter"), d: E("Nói Việt ↔ Anh, app dịch và đọc to", "Speak VI ↔ EN, the app translates aloud") },
  { go: "dict", ic: "📖", c: "c7", t: E("Tra từ điển", "Dictionary"), d: E("Tra mọi từ Anh ↔ Việt", "Look up any word EN ↔ VI") },
  { go: "quiz", ic: "✅", c: "c8", t: E("Trắc nghiệm", "Quiz"), d: E("10 câu chọn nghĩa đúng", "10 multiple-choice questions") },
  { go: "listen", ic: "🎧", c: "c9", t: E("Nghe viết", "Dictation"), d: E("Nghe và gõ lại từ", "Listen and type the word") },
  { go: "words", ic: "📚", c: "c10", t: E("Từ vựng", "Word list"), d: E("Xem & thêm từ của bạn", "Browse & add your words") }
];
const KID_MODES = ["lesson", "pics", "tests", "convo", "cards", "speak"];

/* ---------- Trang chủ ---------- */
function home() {
  applyAge();
  if (!state.level) return showAgePicker(true);
  const age = state.level;
  const all = allWords();
  const learned = all.filter(isLearned).length;
  const due = all.filter(isDue).length;
  const acc = state.stats.answered ? Math.round(state.stats.correct / state.stats.answered * 100) : 0;
  const top = `<div class="row home-top">
      <button class="chip age-chip" id="ageBtn">${LV[age].icon} ${T(LV[age].name)} ▾</button>
      <span class="row" style="gap:6px;flex-wrap:nowrap">${isStandalone() ? "" : `<button class="btn icon" id="installOpen" title="${tr("Cài app", "Install the app")}">📲</button>`}${langSwitchHTML()}${acctBtnHTML()}</span>
    </div>`;

  if (age === 1) {
    render(`${top}${heroHTML(1)}${installCardHTML()}${lessonBannerHTML()}
      <div class="kid-badges">
        <span class="kid-badge">⭐ <b>${state.stars || 0}</b> ${tr("sao", "stars")}</span>
        <span class="kid-badge">🔥 <b>${currentStreak()}</b> ${tr("ngày", "days")}</span>
      </div>
      <div class="kid-tiles">${MODES.filter(m => KID_MODES.includes(m.go)).map(m => `
        <button class="kid-tile ${m.c}" data-go="${m.go}"><span class="ic">${m.ic}</span><b>${esc(T2(m.kid))}</b></button>`).join("")}
      </div>`);
  } else if (age === 2) {
    render(`${top}${heroHTML(2)}${installCardHTML()}${lessonBannerHTML()}
      <div class="stats">
        <div class="card stat"><b>🔥 ${currentStreak()}</b><span>${tr("ngày liên tiếp", "day streak")}</span></div>
        <div class="card stat"><b>⭐ ${state.stars || 0}</b><span>${tr("sao thưởng", "stars")}</span></div>
        <div class="card stat"><b>📚 ${learned}</b><span>${tr("từ đã học", "words learned")}</span></div>
      </div>
      <button class="btn primary block big-cta" id="startBtn">${due ? tr(`🃏 Ôn ${due} từ đến hạn`, `🃏 Review ${due} due words`) : tr("🚀 Học từ mới", "🚀 Learn new words")}</button>
      <h2>${tr("Chọn hoạt động", "Pick an activity")}</h2>
      <div class="modes fun">${MODES.map(m => `
        <button class="card mode ${m.c}" data-go="${m.go}"><span class="ic">${m.ic}</span><b>${esc(T2(m.t))}</b><span>${esc(T2(m.d))}</span></button>`).join("")}
      </div>`);
  } else {
    render(`${top}${heroHTML(3)}${installCardHTML()}${lessonBannerHTML()}
      <div class="stats stats4">
        <div class="card stat"><b>${currentStreak()}</b><span>${tr("ngày liên tiếp", "day streak")}</span></div>
        <div class="card stat"><b>${learned}</b><span>${tr("từ đã học", "words learned")}</span></div>
        <div class="card stat"><b>${acc}%</b><span>${tr("trả lời đúng", "correct")}</span></div>
        <div class="card stat"><b>${due}</b><span>${tr("từ đến hạn ôn", "due for review")}</span></div>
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
      <div class="modes">${MODES.map(m => `
        <button class="card mode" data-go="${m.go}"><span class="ic">${m.ic}</span><b>${esc(T2(m.t))}</b><span>${esc(T2(m.d))}</span></button>`).join("")}
      </div>`);
  }
  if ($("#startBtn")) $("#startBtn").onclick = () => go("cards");
  document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
  $("#ageBtn").onclick = () => showAgePicker(false);
  bindHero();
  bindInstallCard();
  if ($("#installOpen")) $("#installOpen").onclick = () => showInstallGuide();
  if ($("#acctBtn")) $("#acctBtn").onclick = () => go("account");
  startHomeClock(age);
}
