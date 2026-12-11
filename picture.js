/* =========================================================
   HỌC QUA HÌNH ẢNH — 3 cấp độ: Bé / Thiếu nhi / Người lớn
   ========================================================= */

const LV = {
  1: { name: ["Bé", "Little kids"], age: ["3–7 tuổi", "ages 3–7"], icon: "🧒", opts: 3, pairs: 3, desc: ["Hình to, chỉ cần nghe và chạm. Không cần biết đọc.", "Big pictures — just listen and tap. No reading needed."] },
  2: { name: ["Thiếu nhi", "Kids"], age: ["8–12 tuổi", "ages 8–12"], icon: "👦", opts: 4, pairs: 6, desc: ["Thêm chữ, phiên âm, trò xếp chữ.", "Adds words, IPA and a spelling game."] },
  3: { name: ["Người lớn", "Teens & adults"], age: ["13 tuổi trở lên", "13 and up"], icon: "🧑", opts: 4, pairs: 8, desc: ["Đủ chủ đề, xem ảnh thật, thử thách khó hơn.", "All topics, real photos, harder challenges."] }
};
const GAMES = [
  { id: "learn", icon: "👀", name: ["Xem & học", "Look & learn"], desc: ["Xem hình, nghe đọc từ", "See pictures, hear the words"], min: 1 },
  { id: "listen", icon: "👂", name: ["Nghe & chọn hình", "Listen & tap"], desc: ["Nghe từ, chạm vào hình đúng", "Hear a word, tap the right picture"], min: 1 },
  { id: "memory", icon: "🧩", name: ["Lật hình ghép cặp", "Memory match"], desc: ["Tìm các cặp giống nhau", "Find the matching pairs"], min: 1 },
  { id: "what", icon: "❓", name: ["Hình này là gì?", "What is it?"], desc: ["Chọn từ đúng với hình", "Pick the word for the picture"], min: 2 },
  { id: "spell", icon: "🔤", name: ["Xếp chữ", "Spelling"], desc: ["Ghép chữ cái thành từ", "Build the word from letters"], min: 2 }
];
const PRAISE = ["Great job!", "Excellent!", "Well done!", "Awesome!", "Super!", "Perfect!"];
const T = pair => tr(pair[0], pair[1]); // chọn chữ theo ngôn ngữ giao diện
let pg = {}; // trạng thái trò chơi hiện tại
let lessonPool = null; // khi học từ “Ôn bài của lớp”: danh sách từ của bài (có .title)
const picHome = () => (lessonPool ? lessonView() : picView());
// Hẹn giờ chỉ chạy nếu người chơi vẫn đang ở đúng ván đó (không đổi trò / chuyển tab)
function later(fn, ms) { const g = pg; setTimeout(() => { if (pg === g) fn(); }, ms); }

const lvl = () => LV[state.level] || LV[1];

function picTopicsForLevel() {
  return PIC_TOPICS.filter(t => t.level <= state.level);
}
function picPool() {
  if (lessonPool) return lessonPool.map(w => ({ ...w }));
  const list = [];
  for (const t of picTopicsForLevel()) {
    if (state.picTopic !== "all" && state.picTopic !== t.name) continue;
    for (const [pic, en, ipa, vi] of t.words) list.push({ pic, en, ipa, vi, topic: t.name });
  }
  // Từ bạn thêm từ Từ điển kèm ảnh (Thiếu nhi trở lên)
  if (state.level >= 2 && (state.picTopic === "all" || state.picTopic === "Của tôi"))
    for (const w of state.custom) if (w.img) list.push({ img: w.img, en: w.en, ipa: w.ipa, vi: w.vi, topic: "Của tôi" });
  return list;
}

function picHTML(w, size) {
  if (w.img) return `<img class="pic-img ${size}" src="${esc(w.img)}" alt="" loading="lazy">`;
  if (w.pic[0] === "#") return `<span class="swatch ${size}" style="background:${w.pic}"></span>`;
  const m = w.pic.match(/^(\d+)\*(.+)$/);
  if (m) return `<span class="count ${size}">${Array(+m[1]).fill(`<i>${m[2]}</i>`).join("")}</span>`;
  return `<span class="emoji ${size}">${w.pic}</span>`;
}

/* ---------- Âm thanh ---------- */
let actx = null;
function tone(freqs, dur = 0.12, type = "sine", vol = 0.18) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      const t = actx.currentTime + i * dur;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    });
  } catch (e) { /* không có âm thanh cũng không sao */ }
}
const ding = () => tone([660, 880, 1320], 0.1);
const buzz = () => tone([220, 160], 0.14, "triangle", 0.25);

function addStar(n = 1) {
  state.stars = (state.stars || 0) + n;
  markStudied(); save();
  document.querySelectorAll(".star-count").forEach(el => { el.textContent = state.stars; el.parentElement.classList.remove("pop"); void el.offsetWidth; el.parentElement.classList.add("pop"); });
}

/* ---------- Màn hình chính ---------- */
function picView() {
  $("#view").classList.toggle("kid", state.level === 1);
  if (!state.level) return pickLevel();
  if (state.picTopic !== "all" && state.picTopic !== "Của tôi" && !picTopicsForLevel().some(t => t.name === state.picTopic)) state.picTopic = "all";
  const lv = lvl();
  const topics = picTopicsForLevel();
  const myCount = state.level >= 2 ? state.custom.filter(w => w.img).length : 0;
  render(`
    <div class="row" style="justify-content:space-between">
      <h1>${tr("Học qua hình ảnh", "Learn with pictures")}</h1>
      <span class="stars">⭐ <b class="star-count">${state.stars || 0}</b></span>
    </div>
    <p class="sub">${tr("Cấp độ", "Level")}: <b>${lv.icon} ${T(lv.name)}</b> (${T(lv.age)}) · <a href="#" id="chgLv">${tr("Đổi cấp độ", "Change level")}</a></p>

    <h2>${tr("Chọn chủ đề", "Choose a topic")} <small class="muted" style="font-weight:400;font-size:13px">— ${tr("chạm là vào học ngay", "tap to start learning")}</small></h2>
    <div class="topic-grid">
      <button class="card topic ${state.picTopic === "all" ? "active" : ""}" data-topic="all"><span>🌟</span><b>${tr("Tất cả", "All")}</b></button>
      ${topics.map(t => `<button class="card topic ${state.picTopic === t.name ? "active" : ""}" data-topic="${esc(t.name)}"><span>${t.icon}</span><b>${esc(topicLabel(t.name))}</b><small>${t.words.length} ${tr("từ", "words")}</small></button>`).join("")}
      ${myCount ? `<button class="card topic ${state.picTopic === "Của tôi" ? "active" : ""}" data-topic="Của tôi"><span>📌</span><b>${topicLabel("Của tôi")}</b><small>${myCount} ${tr("từ", "words")}</small></button>` : ""}
    </div>

    <h2>${tr("Chọn trò chơi", "Choose a game")} <small class="muted" style="font-weight:400;font-size:13px">— ${state.picTopic === "all" ? tr("tất cả chủ đề", "all topics") : esc(topicLabel(state.picTopic))}</small></h2>
    <div class="modes">
      ${GAMES.filter(g => g.min <= state.level).map(g => `<button class="card mode" data-game="${g.id}"><span class="ic">${g.icon}</span><b>${T(g.name)}</b><span>${T(g.desc)}</span></button>`).join("")}
    </div>
  `);
  $("#chgLv").onclick = e => { e.preventDefault(); pickLevel(); };
  // Chạm chủ đề là vào học ngay (Xem & học); trong trò chơi có thanh đổi trò nhanh
  document.querySelectorAll("[data-topic]").forEach(b => b.onclick = () => { state.picTopic = b.dataset.topic; save(); startGame("learn"); });
  document.querySelectorAll("[data-game]").forEach(b => b.onclick = () => startGame(b.dataset.game));
}

function pickLevel() {
  $("#view").classList.remove("kid");
  render(`
    <h1>${tr("Ai đang học?", "Who is learning?")}</h1>
    <p class="sub">${tr("Chọn cấp độ phù hợp — có thể đổi bất cứ lúc nào.", "Choose a level — you can change it any time.")}</p>
    <div class="level-grid">
      ${Object.entries(LV).map(([k, v]) => `
        <button class="card level-card ${state.level == k ? "active" : ""}" data-lv="${k}">
          <span class="lv-icon">${v.icon}</span>
          <b>${T(v.name)}</b><span class="muted">${T(v.age)}</span>
          <small>${T(v.desc)}</small>
        </button>`).join("")}
    </div>`);
  document.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => {
    setAge(+b.dataset.lv); picView();
  });
}

function startGame(id) {
  if (picPool().length < 4) { toast(tr("Chủ đề này chưa đủ từ, hãy chọn chủ đề khác", "Not enough words in this topic — pick another one")); if (!lessonPool) { state.picTopic = "all"; save(); } picHome(); return; }
  ({ learn: gLearn, listen: picListenGame, memory: gMemory, what: gWhat, spell: gSpell })[id]();
}

function gameHeader(title, progress) {
  const t = PIC_TOPICS.find(x => x.name === state.picTopic);
  const tIcon = state.picTopic === "all" ? "🌟" : state.picTopic === "Của tôi" ? "📌" : t ? t.icon : "";
  const tName = state.picTopic === "all" ? tr("Tất cả", "All") : topicLabel(state.picTopic);
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:10px;flex-wrap:nowrap">
      <button class="btn icon" id="backPic">← ${lessonPool ? tr("Bài học", "Lesson") : tr("Chủ đề", "Topics")}</button>
      <b class="game-topic">${lessonPool ? "📚 " + esc(lessonPool.title) : `${tIcon} ${esc(tName)}`}</b>
      <span class="stars">⭐ <b class="star-count">${state.stars || 0}</b></span>
    </div>
    <div class="chips game-sw">${GAMES.filter(g => g.min <= Math.max(state.level, lessonPool ? 2 : 1)).map(g => `<button class="chip ${title.startsWith(g.icon) ? "active" : ""}" data-sw="${g.id}">${g.icon} ${T(g.name)}</button>`).join("")}</div>
    <div class="row" style="justify-content:space-between"><h1 style="font-size:20px">${title}</h1><span class="muted">${progress || ""}</span></div>`;
}
function bindBack() {
  $("#backPic").onclick = () => { pg = {}; if (window.speechSynthesis) speechSynthesis.cancel(); picHome(); };
  document.querySelectorAll("[data-sw]").forEach(b => b.onclick = () => { if (window.speechSynthesis) speechSynthesis.cancel(); startGame(b.dataset.sw); });
}

function finish(score, total, again) {
  const pct = total ? score / total : 1;
  render(`
    <div class="card" style="text-align:center;margin-top:20px">
      <div class="celebrate">${pct >= 0.8 ? "🏆" : pct >= 0.5 ? "🎉" : "💪"}</div>
      <h1>${pct >= 0.8 ? tr("Tuyệt vời!", "Amazing!") : pct >= 0.5 ? tr("Giỏi lắm!", "Great job!") : tr("Cố lên nhé!", "Keep trying!")}</h1>
      <p style="font-size:20px">${tr("Bạn nhận được", "You earned")} <b>${score} ⭐</b>${total ? ` / ${total}` : ""}</p>
      <div class="row" style="justify-content:center">
        <button class="btn" id="otherGame">${tr("Chọn trò khác", "Other games")}</button>
        <button class="btn primary" id="playAgain">${tr("Chơi lại", "Play again")}</button>
      </div>
    </div>`);
  speak(pct >= 0.5 ? "Great job!" : "Good try!");
  ding();
  $("#playAgain").onclick = again;
  $("#otherGame").onclick = picHome;
}

function praise() { speak(PRAISE[Math.floor(Math.random() * PRAISE.length)]); }

// Chọn ngẫu nhiên các đáp án sai, không trùng từ với đáp án đúng
function distractors(w, pool, n) {
  // không trùng từ và không trùng hình (để không có 2 đáp án trông giống nhau)
  const seen = new Set([w.en.toLowerCase()]), pics = new Set([w.img || w.pic]);
  const out = [];
  for (const x of shuffle(pool)) {
    if (out.length >= n) break;
    if (seen.has(x.en.toLowerCase()) || pics.has(x.img || x.pic)) continue;
    seen.add(x.en.toLowerCase()); pics.add(x.img || x.pic); out.push(x);
  }
  return out;
}

/* ---------- 1. Xem & học ---------- */
function gLearn() { pg = { list: shuffle(picPool()), i: 0 }; drawLearn(); }
function drawLearn() {
  const w = pg.list[pg.i];
  render(`${gameHeader("👀 " + T(GAMES[0].name), `${pg.i + 1} / ${pg.list.length}`)}
    <div class="card learn-card">
      <button class="pic-tap" id="tapPic" aria-label="Nghe">${picHTML(w, "xl")}</button>
      <div class="pic-word">${esc(w.en)}</div>
      ${state.level >= 2 ? `<div class="ipa">${esc(w.ipa || "")}</div>` : ""}
      <div class="muted" style="font-size:18px">${esc(w.vi)}</div>
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="btn big-nav" id="prevW" ${pg.i === 0 ? "disabled" : ""}>◀</button>
        <button class="btn primary big-nav" id="sayW">🔊</button>
        <button class="btn big-nav" id="nextW">▶</button>
      </div>
      ${state.level >= 3 ? `<button class="btn icon" id="realPh" style="margin-top:14px">📷 ${tr("Xem ảnh thật", "Show real photos")}</button><div id="photos"></div>` : ""}
    </div>`);
  bindBack();
  speak(w.en, 0.8);
  $("#tapPic").onclick = $("#sayW").onclick = () => { speak(w.en, 0.8); $("#tapPic").classList.remove("pop"); void $("#tapPic").offsetWidth; $("#tapPic").classList.add("pop"); };
  $("#prevW").onclick = () => { pg.i--; drawLearn(); };
  $("#nextW").onclick = () => {
    if (pg.i < pg.list.length - 1) { pg.i++; if (pg.i % 5 === 0) addStar(); drawLearn(); }
    else finish(Math.floor(pg.list.length / 5), 0, gLearn);
  };
  // Thêm gợi ý chủ đề để ảnh đúng nghĩa hơn (vd: "hamburger" → món ăn, không phải thành phố Hamburg)
  const HINT = { "Con vật": "animal", "Động vật biển": "sea animal", "Trái cây": "fruit", "Rau củ": "vegetable", "Đồ ăn": "food", "Đồ uống": "drink", "Xe cộ": "vehicle", "Quần áo": "clothing", "Địa điểm": "building", "Nhạc cụ": "instrument", "Công nghệ": "device" };
  if ($("#realPh")) $("#realPh").onclick = () => { $("#realPh").remove(); loadPhotos(`${w.en} ${HINT[w.topic] || ""}`.trim(), $("#photos")); };
}

/* ---------- 2. Nghe & chọn hình ---------- */
function picListenGame() { pg = { list: shuffle(picPool()).slice(0, 10), i: 0, score: 0 }; drawListen(); }
function drawListen() {
  if (pg.i >= pg.list.length) return finish(pg.score, pg.list.length, picListenGame);
  const pool = picPool();
  const w = pg.list[pg.i];
  const opts = shuffle([w, ...distractors(w, pool, lvl().opts - 1)]);
  pg.miss = false;
  render(`${gameHeader("👂 " + T(GAMES[1].name), `${pg.i + 1} / ${pg.list.length}`)}
    <div class="card" style="text-align:center">
      <p class="muted" style="margin:0 0 8px">${tr("Chạm vào hình đúng với từ bạn nghe", "Tap the picture that matches the word you hear")}</p>
      <button class="btn primary big-say" id="sayQ">🔊</button>
      ${state.level >= 2 ? `<div class="pic-word" style="margin-top:6px">${esc(w.en)}</div>` : ""}
      <div class="pic-opts n${opts.length}">
        ${opts.map((o, k) => `<button class="pic-opt" data-k="${k}">${picHTML(o, "md")}</button>`).join("")}
      </div>
      <div id="reveal" class="reveal"></div>
    </div>`);
  bindBack();
  later(() => speak(w.en, 0.8), 250);
  $("#sayQ").onclick = () => speak(w.en, 0.8);
  document.querySelectorAll(".pic-opt").forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.k];
    if (o.en.toLowerCase() === w.en.toLowerCase()) {
      document.querySelectorAll(".pic-opt").forEach(x => x.disabled = true);
      b.classList.add("right");
      ding();
      if (!pg.miss) { pg.score++; addStar(); }
      $("#reveal").innerHTML = `<b>${esc(w.en)}</b> — ${esc(w.vi)}`;
      later(praise, 250);
      later(() => { pg.i++; drawListen(); }, 1500);
    } else {
      pg.miss = true;
      b.classList.add("wrong", "shake"); b.disabled = true;
      buzz();
      later(() => speak(w.en, 0.8), 400);
    }
  });
}

/* ---------- 3. Hình này là gì? ---------- */
function gWhat() { pg = { list: shuffle(picPool()).slice(0, 10), i: 0, score: 0 }; drawWhat(); }
function drawWhat() {
  if (pg.i >= pg.list.length) return finish(pg.score, pg.list.length, gWhat);
  const pool = picPool();
  const w = pg.list[pg.i];
  const opts = shuffle([w, ...distractors(w, pool, lvl().opts - 1)]);
  pg.miss = false;
  render(`${gameHeader("❓ " + T(GAMES[3].name), `${pg.i + 1} / ${pg.list.length}`)}
    <div class="card" style="text-align:center">
      <div class="pic-show">${picHTML(w, "xl")}</div>
      <div class="options">
        ${opts.map((o, k) => `<button class="btn option word-opt" data-k="${k}">${esc(o.en)}</button>`).join("")}
      </div>
      <div id="reveal" class="reveal"></div>
    </div>`);
  bindBack();
  document.querySelectorAll(".word-opt").forEach(b => b.onclick = () => {
    const o = opts[+b.dataset.k];
    if (o.en.toLowerCase() === w.en.toLowerCase()) {
      document.querySelectorAll(".word-opt").forEach(x => x.disabled = true);
      b.classList.add("correct");
      ding(); speak(w.en, 0.85);
      if (!pg.miss) { pg.score++; addStar(); }
      $("#reveal").innerHTML = `${esc(w.ipa || "")} — ${esc(w.vi)}`;
      later(() => { pg.i++; drawWhat(); }, 1500);
    } else {
      pg.miss = true;
      b.classList.add("wrong", "shake"); b.disabled = true;
      buzz();
    }
  });
}

/* ---------- 4. Lật hình ghép cặp ---------- */
function gMemory() {
  const seen = new Set();
  const words = shuffle(picPool()).filter(w => !seen.has(w.en.toLowerCase()) && seen.add(w.en.toLowerCase())).slice(0, lvl().pairs);
  const cards = [];
  words.forEach((w, i) => {
    cards.push({ key: i, w, face: "pic" });
    cards.push({ key: i, w, face: state.level === 1 ? "pic" : "word" }); // Bé: ghép 2 hình giống nhau
  });
  pg = { cards: shuffle(cards), open: [], matched: 0, moves: 0, pairs: words.length, lock: false };
  drawMemory();
}
function drawMemory() {
  const cols = pg.cards.length <= 6 ? 3 : 4;
  render(`${gameHeader("🧩 " + T(GAMES[2].name), `${tr("Lượt", "Moves")}: <span id="moves">${pg.moves}</span>`)}
    <p class="muted" style="margin-top:0">${state.level === 1 ? tr("Lật 2 thẻ giống nhau để ghép cặp.", "Flip two matching cards to make a pair.") : tr("Ghép mỗi hình với từ tiếng Anh của nó.", "Match each picture with its English word.")}</p>
    <div class="mem-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">
      ${pg.cards.map((c, i) => `
        <button class="mem-card" data-i="${i}">
          <span class="mem-back">❔</span>
          <span class="mem-front">${c.face === "pic" ? picHTML(c.w, "sm") : `<span class="mem-word">${esc(c.w.en)}</span>`}</span>
        </button>`).join("")}
    </div>`);
  bindBack();
  document.querySelectorAll(".mem-card").forEach(b => b.onclick = () => flipCard(b));
}
function flipCard(b) {
  const i = +b.dataset.i, c = pg.cards[i];
  if (pg.lock || b.classList.contains("open") || b.classList.contains("done")) return;
  b.classList.add("open");
  speak(c.w.en, 0.85);
  pg.open.push(b);
  if (pg.open.length < 2) return;
  pg.moves++; $("#moves").textContent = pg.moves;
  const [a, d] = pg.open;
  pg.open = [];
  if (pg.cards[+a.dataset.i].key === pg.cards[+d.dataset.i].key) {
    later(() => { a.classList.add("done"); d.classList.add("done"); ding(); }, 300);
    pg.matched++;
    addStar();
    if (pg.matched === pg.pairs) later(() => finish(pg.pairs, pg.pairs, gMemory), 1200);
  } else {
    pg.lock = true;
    later(() => { a.classList.remove("open"); d.classList.remove("open"); pg.lock = false; }, 1000);
  }
}

/* ---------- 5. Xếp chữ ---------- */
function gSpell() {
  const maxLen = state.level === 2 ? 7 : 11;
  const list = shuffle(picPool().filter(w => /^[a-z]+$/i.test(w.en) && w.en.length <= maxLen && w.en.length >= 3)).slice(0, 8);
  if (list.length < 3) { toast(tr("Chủ đề này chưa đủ từ để xếp chữ", "Not enough words in this topic for spelling")); return picHome(); }
  pg = { list, i: 0, score: 0 };
  drawSpell();
}
function drawSpell() {
  if (pg.i >= pg.list.length) return finish(pg.score, pg.list.length, gSpell);
  const w = pg.list[pg.i];
  const target = w.en.toUpperCase();
  let letters;
  do { letters = shuffle(target.split("")); } while (letters.join("") === target && target.length > 1);
  pg.miss = false;
  pg.slots = Array(target.length).fill(null); // mỗi ô giữ chỉ số chữ cái
  render(`${gameHeader("🔤 " + T(GAMES[4].name), `${pg.i + 1} / ${pg.list.length}`)}
    <div class="card" style="text-align:center">
      <div class="pic-show">${picHTML(w, "lg")}</div>
      <div class="muted" style="font-size:18px">${esc(w.vi)}</div>
      <div class="slots" id="slots">${pg.slots.map((_, k) => `<button class="slot" data-s="${k}"></button>`).join("")}</div>
      <div class="tiles" id="tiles">${letters.map((l, k) => `<button class="tile" data-t="${k}">${l}</button>`).join("")}</div>
      <div class="row" style="justify-content:center;margin-top:14px">
        <button class="btn icon" id="spSay">🔊 ${tr("Nghe", "Listen")}</button>
        <button class="btn icon" id="spHint">💡 ${tr("Gợi ý", "Hint")}</button>
      </div>
      <div id="reveal" class="reveal"></div>
    </div>`);
  bindBack();
  pg.letters = letters;
  $("#spSay").onclick = () => speak(w.en, 0.75);
  $("#spHint").onclick = () => {
    pg.miss = true;
    // Bỏ hết chữ sai, điền chữ đúng tiếp theo
    const k = pg.slots.findIndex((t, idx) => t === null || pg.letters[t] !== target[idx]);
    if (k < 0) return;
    if (pg.slots[k] !== null) clearSlot(k);
    const t = pg.letters.findIndex((l, idx) => l === target[k] && !pg.slots.includes(idx));
    placeTile(t, k);
  };
  document.querySelectorAll(".tile").forEach(b => b.onclick = () => {
    const k = pg.slots.indexOf(null);
    if (k >= 0) placeTile(+b.dataset.t, k);
  });
  document.querySelectorAll(".slot").forEach(b => b.onclick = () => { if (pg.slots[+b.dataset.s] !== null) clearSlot(+b.dataset.s); });
}
function placeTile(t, k) {
  pg.slots[k] = t;
  document.querySelector(`.slot[data-s="${k}"]`).textContent = pg.letters[t];
  document.querySelector(`.tile[data-t="${t}"]`).classList.add("used");
  document.querySelector(`.tile[data-t="${t}"]`).disabled = true;
  tone([520], 0.05);
  if (!pg.slots.includes(null)) checkSpell();
}
function clearSlot(k) {
  const t = pg.slots[k];
  pg.slots[k] = null;
  document.querySelector(`.slot[data-s="${k}"]`).textContent = "";
  const tile = document.querySelector(`.tile[data-t="${t}"]`);
  tile.classList.remove("used"); tile.disabled = false;
}
function checkSpell() {
  const w = pg.list[pg.i];
  const word = pg.slots.map(t => pg.letters[t]).join("");
  if (word === w.en.toUpperCase()) {
    $("#slots").classList.add("right");
    document.querySelectorAll(".slot, .tile").forEach(b => b.disabled = true);
    ding(); speak(w.en, 0.85);
    if (!pg.miss) { pg.score++; addStar(); }
    $("#reveal").innerHTML = `<b>${esc(w.en)}</b> ${esc(w.ipa || "")}`;
    later(() => { pg.i++; drawSpell(); }, 1600);
  } else {
    pg.miss = true;
    buzz();
    $("#slots").classList.add("shake");
    later(() => {
      $("#slots").classList.remove("shake");
      pg.slots.forEach((t, k) => { if (pg.letters[t] !== w.en.toUpperCase()[k]) clearSlot(k); });
    }, 600);
  }
}

/* ---------- Ảnh thật (Openverse, đã lọc nội dung người lớn) ---------- */
async function fetchPhotos(word, n = 4) {
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(word)}&page_size=${n}&mature=false`);
  if (!r.ok) throw new Error("photos " + r.status);
  const j = await r.json();
  return (j.results || []).map(x => ({ src: x.thumbnail || x.url, title: x.title, creator: x.creator, license: x.license, link: x.foreign_landing_url }));
}
async function loadPhotos(word, el) {
  el.innerHTML = `<p class="muted">${tr("Đang tải ảnh…", "Loading photos…")}</p>`;
  try {
    const photos = await fetchPhotos(word);
    if (!photos.length) { el.innerHTML = `<p class="muted">${tr("Không tìm thấy ảnh.", "No photos found.")}</p>`; return []; }
    el.innerHTML = `<div class="photo-grid">${photos.map(p => `
      <a href="${esc(p.link)}" target="_blank" rel="noopener" class="photo"><img src="${esc(p.src)}" alt="${esc(p.title || word)}" loading="lazy"></a>`).join("")}</div>
      <p class="muted" style="font-size:11px;margin:6px 0 0">${tr("Ảnh từ Openverse (giấy phép Creative Commons)", "Photos from Openverse (Creative Commons licences)")}: ${photos.map(p => esc(p.creator || "?") + " (" + esc((p.license || "").toUpperCase()) + ")").join(", ")}</p>`;
    return photos;
  } catch (e) {
    el.innerHTML = `<p class="muted">${tr("Không tải được ảnh — kiểm tra kết nối mạng.", "Couldn't load photos — check your connection.")}</p>`;
    return [];
  }
}
