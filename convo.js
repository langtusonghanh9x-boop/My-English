/* =========================================================
   GIAO TIẾP — hội thoại qua lại theo tình huống
   App nói → bạn trả lời bằng giọng nói / gõ / chọn gợi ý → app hiểu và đáp lại
   ========================================================= */

const CV_LEVEL = { 1: ["🧒 Dễ", "🧒 Easy"], 2: ["👦 Vừa", "👦 Medium"], 3: ["🧑 Khó", "🧑 Hard"] };
const cvLevel = l => tr(CV_LEVEL[l][0], CV_LEVEL[l][1]);
const cvTitle = c => (uiLang === "en" && c.titleEn) || c.title;
const cvDesc = c => (uiLang === "en" && c.descEn) || c.desc;
let cv = null; // cuộc hội thoại đang diễn ra

function convoView() {
  cv = null;
  const groups = [1, 2, 3].map(l => ({ l, list: CONVOS.filter(c => c.level === l) }));
  const done = state.convosDone || {};
  render(`
    <h1>${tr("Giao tiếp", "Conversation")}</h1>
    <p class="sub">${tr("Trò chuyện qua lại với nhân vật trong các tình huống thật. Bạn trả lời bằng <b>giọng nói</b>, <b>gõ phím</b> hoặc <b>chọn gợi ý</b>.", "Chat back and forth with characters in real situations. Answer by <b>speaking</b>, <b>typing</b> or <b>picking a suggestion</b>.")}</p>
    ${aiChatCard()}
    <h2>${tr("Tình huống có sẵn", "Ready-made situations")}</h2>
    ${Recognition ? "" : `<div class="feedback no" style="margin-bottom:12px">${tr("Trình duyệt này chưa nghe được giọng nói — bạn vẫn có thể gõ hoặc chọn gợi ý. Dùng Chrome/Edge hoặc Safari mới để nói.", "This browser can't hear your voice — you can still type or pick suggestions. Use Chrome/Edge or a recent Safari to speak.")}</div>`}
    ${groups.map(g => `
      <h2>${cvLevel(g.l)}</h2>
      <div class="word-list">
        ${g.list.map(c => `
          <button class="card word-item cv-item" data-cv="${c.id}">
            <span class="cv-icon">${c.icon}</span>
            <div class="grow" style="text-align:left"><div class="en">${esc(cvTitle(c))}</div><div class="vi">${esc(cvDesc(c))}</div></div>
            ${done[c.id] ? `<span class="cv-done">✔ ${done[c.id]}</span>` : `<span class="muted">›</span>`}
          </button>`).join("")}
      </div>`).join("")}
  `);
  document.querySelectorAll("[data-cv]").forEach(b => b.onclick = () => startConvo(b.dataset.cv));
  bindAiChatCard();
}

function startConvo(id) {
  const c = CONVOS.find(x => x.id === id);
  cv = { c, node: "start", vars: { ...(c.vars || {}) }, turns: 0, scores: [], showSug: c.level < 3 };
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <button class="btn icon" id="cvBack">← ${tr("Tình huống", "Situations")}</button>
      <span class="muted">${cvLevel(c.level)}</span>
    </div>
    <h1 style="font-size:20px">${c.icon} ${esc(cvTitle(c))}</h1>
    <div class="chat" id="chat"></div>
    <div id="reply"></div>
  `);
  $("#cvBack").onclick = () => { stopRecognition(); if (window.speechSynthesis) speechSynthesis.cancel(); convoView(); };
  botSay("start");
}

const fillVars = s => s.replace(/\{(\w+)\}/g, (_, k) => cv.vars[k] ?? k);

function botSay(nodeId) {
  const me = cv;
  cv.node = nodeId;
  const n = cv.c.nodes[nodeId];
  const text = fillVars(n.bot), vi = fillVars(n.vi || "");
  const el = document.createElement("div");
  el.className = "msg bot";
  el.innerHTML = `
    <span class="avatar">${cv.c.bot}</span>
    <div class="bubble">
      <div class="typing"><i></i><i></i><i></i></div>
    </div>`;
  $("#chat").appendChild(el);
  $("#reply").innerHTML = "";
  scrollChat();
  setTimeout(() => {
    if (cv !== me) return;
    el.querySelector(".bubble").innerHTML = `
      <div>${esc(text)}</div>
      <div class="tr" hidden>${esc(vi)}</div>
      <div class="msg-tools">
        <button data-act="say">🔊</button><button data-act="slow">🐢</button><button data-act="tr">${tr("Dịch", "Vietnamese")}</button>
      </div>`;
    el.querySelector('[data-act="say"]').onclick = () => speak(text, 0.9);
    el.querySelector('[data-act="slow"]').onclick = () => speak(text, 0.6);
    el.querySelector('[data-act="tr"]').onclick = () => { const t = el.querySelector(".tr"); t.hidden = !t.hidden; };
    speak(text, 0.9);
    if (n.end) showSummary(); else showReply();
    scrollChat();
  }, 650);
}

function userSay(text, score) {
  const el = document.createElement("div");
  el.className = "msg me";
  const badge = score == null ? "" : `<span class="score ${score >= 70 ? "good" : "meh"}">🎯 ${score}</span>`;
  el.innerHTML = `<div class="bubble">${esc(text)}${badge}</div>`;
  $("#chat").appendChild(el);
  scrollChat();
}

/* ---------- Chấm cấu trúc câu trả lời ---------- */
function grammarNoteHTML(gi) {
  return `<div class="g-box no"><div>✏️ <b>${tr("Sửa câu cho chuẩn", "Polish your sentence")}:</b> <span class="g-line">${gi.marked}</span></div>
    <ul class="g-notes">${gi.notes.map(n => `<li>${esc(T2(n))}</li>`).join("")}</ul>
    <div>✔ <b>${esc(gi.fixed)}</b></div></div>`;
}
function checkReply(text, sample, spoken) {
  const gi = grammarIssues(text, { typed: !spoken });
  const same = compareStruct(text, [sample]).ok;
  const el = document.createElement("div");
  el.className = "msg-note";
  if (gi) el.innerHTML = `<div class="muted" style="text-align:right;margin-bottom:4px">${tr("Ý đúng rồi! Nhưng câu còn lỗi:", "Good meaning! But there's a mistake:")}</div>` + grammarNoteHTML(gi);
  else if (same) el.innerHTML = `<div class="g-box ok">✔ ${tr("Đúng cấu trúc câu mẫu", "Matches the model sentence")}</div>`;
  else return;
  $("#chat").appendChild(el);
}

function scrollChat() {
  const last = $("#chat").lastElementChild;
  if (last) last.scrollIntoView({ behavior: "smooth", block: "end" });
}

function showReply() {
  const n = cv.c.nodes[cv.node];
  $("#reply").innerHTML = `
    <div class="card reply-box">
      <div class="sugs" ${cv.showSug ? "" : "hidden"}>
        <div class="muted" style="font-size:13px;margin-bottom:6px">${tr("Gợi ý — chạm 🔊 để nghe mẫu, chạm câu để chọn:", "Suggestions — tap 🔊 to hear, tap a sentence to choose it:")}</div>
        ${n.opts.map((o, i) => `
          <div class="sug">
            <button class="btn icon" data-sugsay="${i}" aria-label="${tr("Nghe mẫu", "Listen")}">🔊</button>
            <button class="sug-text" data-sug="${i}">${esc(fillVars(o.say))}<small>${esc(fillVars(o.vi || ""))}</small></button>
          </div>`).join("")}
      </div>
      ${cv.showSug ? "" : `<button class="btn icon" id="showSug" style="margin-bottom:10px">💡 ${tr("Xem gợi ý", "Show suggestions")}</button>`}
      <div class="row" style="flex-wrap:nowrap">
        ${Recognition ? `<button class="btn primary mic" id="cvMic">🎤 ${tr("Nói", "Speak")}</button>` : ""}
        <input type="text" id="cvText" placeholder="${tr("Hoặc gõ câu trả lời…", "Or type your answer…")}" autocomplete="off" autocapitalize="sentences" style="flex:1;width:auto;min-width:0" enterkeyhint="send">
        <button class="btn" id="cvSend" aria-label="${tr("Gửi", "Send")}">➤</button>
      </div>
      <div id="cvFb"></div>
    </div>`;
  document.querySelectorAll("[data-sugsay]").forEach(b => b.onclick = () => speak(fillVars(n.opts[+b.dataset.sugsay].say), 0.85));
  document.querySelectorAll("[data-sug]").forEach(b => b.onclick = () => answer(fillVars(n.opts[+b.dataset.sug].say), { pick: +b.dataset.sug }));
  if ($("#showSug")) $("#showSug").onclick = () => { cv.showSug = true; showReply(); };
  const send = () => { const v = $("#cvText").value.trim(); if (v) answer(v, {}); };
  $("#cvSend").onclick = send;
  $("#cvText").onkeydown = e => { if (e.key === "Enter") send(); };
  if ($("#cvMic")) $("#cvMic").onclick = listenAnswer;
}

/* ---------- Hiểu câu trả lời ---------- */
function kwMatch(text, o) {
  if (o.any) return true;
  if (!o.kw) return false;
  const s = ` ${norm(text)} `;
  return o.kw.every(group => group.some(a => s.includes(` ${norm(a)} `)));
}
function matchAnswer(text) {
  const n = cv.c.nodes[cv.node];
  let best = null;
  n.opts.forEach((o, i) => {
    const sim = similarity(text, fillVars(o.say));
    const kw = kwMatch(text, o);
    if (!kw && sim < 0.6) return;
    const rank = (kw ? 1 : 0) + sim;
    if (!best || rank > best.rank) best = { o, i, sim, rank };
  });
  return best;
}

function answer(text, { spoken, pick }) {
  const n = cv.c.nodes[cv.node];
  const m = pick != null ? { o: n.opts[pick], i: pick, sim: 1 } : matchAnswer(text);
  if (!m) {
    buzz();
    const gi = grammarIssues(text, { typed: !spoken });
    $("#cvFb").innerHTML = `<div class="feedback no">🤔 ${tr("Mình chưa hiểu", "I didn't understand")} “${esc(text)}”. ${tr("Thử nói lại theo gợi ý nhé!", "Try again using a suggestion!")}</div>` + (gi ? grammarNoteHTML(gi) : "");
    if (!cv.showSug) { cv.showSug = true; const fb = $("#cvFb").innerHTML; showReply(); $("#cvFb").innerHTML = fb; }
    return;
  }
  const o = m.o;
  const score = spoken ? Math.round(similarity(text, fillVars(o.say)) * 100) : null;
  // Câu tự do khác câu mẫu nhưng đúng ý → không chấm phát âm theo câu mẫu
  userSay(text, score != null && score >= 50 ? score : null);
  if (pick == null) checkReply(text, fillVars(o.say), spoken);
  if (spoken && score >= 50) cv.scores.push(score);
  cv.turns++;
  if (o.set) Object.assign(cv.vars, o.set);
  if (o.capture === "name") {
    const mm = text.match(/(?:my name is|name's|i'm|i am|call me|it's)\s+([a-zà-ỹ]+)/i);
    if (mm) cv.vars.name = mm[1][0].toUpperCase() + mm[1].slice(1);
  }
  ding();
  botSay(o.next);
}

function listenAnswer() {
  const mic = $("#cvMic");
  if (rec) { stopRecognition(); mic.classList.remove("listening"); mic.textContent = "🎤 " + tr("Nói", "Speak"); return; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  rec = new Recognition();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  mic.classList.add("listening"); mic.textContent = "⏺ " + tr("Đang nghe…", "Listening…");
  rec.onresult = e => {
    const alts = Array.from(e.results[0]).map(a => a.transcript);
    // Chọn cách nghe nào khớp với một câu trả lời hợp lệ
    const ok = alts.find(a => matchAnswer(a)) || alts[0];
    answer(ok, { spoken: true });
  };
  rec.onerror = e => {
    if (e.error !== "aborted") toast(micError(e.error));
  };
  rec.onend = () => { rec = null; const b = $("#cvMic"); if (b) { b.classList.remove("listening"); b.textContent = "🎤 " + tr("Nói", "Speak"); } };
  rec.start();
}

function showSummary() {
  const avg = cv.scores.length ? Math.round(cv.scores.reduce((a, b) => a + b, 0) / cv.scores.length) : null;
  state.convosDone = state.convosDone || {};
  state.convosDone[cv.c.id] = (state.convosDone[cv.c.id] || 0) + 1;
  addStar(cv.turns);
  const id = cv.c.id;
  $("#reply").innerHTML = `
    <div class="card" style="text-align:center;margin-top:12px">
      <div style="font-size:56px">🎉</div>
      <h2 style="margin-top:0">${tr("Hoàn thành hội thoại!", "Conversation complete!")}</h2>
      <p>${cv.turns} ${tr("lượt trả lời", "replies")} · +${cv.turns} ⭐${avg != null ? ` · ${tr("Phát âm trung bình", "Average pronunciation")}: <b>${avg}</b>/100` : ""}</p>
      <div class="row" style="justify-content:center">
        <button class="btn" id="cvOther">${tr("Tình huống khác", "Other situations")}</button>
        <button class="btn primary" id="cvAgain">${tr("Luyện lại", "Practice again")}</button>
      </div>
    </div>`;
  $("#cvAgain").onclick = () => startConvo(id);
  $("#cvOther").onclick = convoView;
}
