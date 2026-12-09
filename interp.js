/* =========================================================
   PHIÊN DỊCH — nghe tiếng Việt hoặc tiếng Anh, dịch sang thứ tiếng kia và đọc to
   (cần mạng: nhận diện giọng nói + Google Dịch)
   ========================================================= */

const LANGS = {
  vi: { rec: "vi-VN", tts: "vi-VN", label: "Tiếng Việt", short: "VI", to: "en" },
  en: { rec: "en-US", tts: "en-US", label: "English", short: "EN", to: "vi" }
};

function interpView() {
  if (state.autoSpeak === undefined) state.autoSpeak = true;
  render(`
    <h1>Phiên dịch</h1>
    <p class="sub">Bấm nút ngôn ngữ bạn sắp nói → nói → app dịch sang thứ tiếng kia và đọc to. Dùng để nói chuyện với người nước ngoài hoặc tự luyện.</p>
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" id="autoSpk" ${state.autoSpeak ? "checked" : ""}> Tự đọc bản dịch</label>
      <button class="btn icon" id="clrInterp">🗑 Xoá lịch sử</button>
    </div>
    ${aiSettingsHTML()}
    <div id="ilog" class="ilog"></div>
    <div class="card interp-bar">
      <div id="live" class="live"></div>
      ${Recognition ? `
      <div class="interp-mics">
        <button class="btn imic" data-lang="vi"><span class="lang-badge">VI</span><b>Tiếng Việt</b><small>Bấm rồi nói</small></button>
        <button class="btn imic" data-lang="en"><span class="lang-badge en">EN</span><b>English</b><small>Tap and speak</small></button>
      </div>` : `<div class="feedback no" style="margin-bottom:10px">Trình duyệt này chưa nghe được giọng nói. Bạn vẫn gõ để dịch được. Dùng Chrome/Edge hoặc Safari mới để nói.</div>`}
      <div class="row" style="flex-wrap:nowrap">
        <input type="text" id="iText" placeholder="Hoặc gõ tiếng Việt / English…" autocomplete="off" style="flex:1;width:auto;min-width:0" enterkeyhint="send">
        <button class="btn" id="iSend" aria-label="Dịch">➤</button>
      </div>
    </div>
  `);
  drawLog();
  bindAiSettings(interpView);
  $("#autoSpk").onchange = e => { state.autoSpeak = e.target.checked; save(); };
  $("#clrInterp").onclick = () => { if (!(state.interp || []).length || confirm("Xoá toàn bộ lịch sử phiên dịch?")) { state.interp = []; save(); drawLog(); } };
  document.querySelectorAll(".imic").forEach(b => b.onclick = () => listenInterp(b.dataset.lang));
  const send = () => { const v = $("#iText").value.trim(); if (v) { $("#iText").value = ""; translateText(v, null); } };
  $("#iSend").onclick = send;
  $("#iText").onkeydown = e => { if (e.key === "Enter") send(); };
}

function drawLog() {
  const list = state.interp || [];
  $("#ilog").innerHTML = list.length ? list.map((e, i) => `
    <div class="ientry ${e.from === "en" ? "from-en" : "from-vi"}">
      <div class="isrc"><span class="lang-badge ${e.from === "en" ? "en" : ""}">${LANGS[e.from].short}</span> ${esc(e.src)}</div>
      <div class="idst"><span class="lang-badge ${e.from === "en" ? "" : "en"}">${LANGS[LANGS[e.from].to].short}</span> ${esc(e.dst)}${e.via === "ai" ? ` <span class="via-ai" title="Dịch bằng AI theo ngữ cảnh">✨ AI</span>` : ""}</div>
      <div class="msg-tools">
        <button data-i="${i}" data-act="dst">🔊 Bản dịch</button>
        <button data-i="${i}" data-act="slow">🐢</button>
        <button data-i="${i}" data-act="src">🔁 Câu gốc</button>
        <button data-i="${i}" data-act="copy">📋</button>
        ${(e.from === "en" ? e.src : e.dst).length <= 60 ? `<button data-i="${i}" data-act="learn">＋ Học</button>` : ""}
      </div>
    </div>`).join("")
    : `<div class="card empty"><div class="ic">🗣️</div><p class="muted">Ví dụ: bấm <b>Tiếng Việt</b> và nói “Nhà vệ sinh ở đâu?” → app đọc to “Where is the toilet?”</p></div>`;

  document.querySelectorAll("#ilog [data-act]").forEach(b => b.onclick = () => {
    const e = list[+b.dataset.i];
    const to = LANGS[e.from].to;
    if (b.dataset.act === "dst") speak(e.dst, 0.95, LANGS[to].tts);
    if (b.dataset.act === "slow") speak(e.dst, 0.6, LANGS[to].tts);
    if (b.dataset.act === "src") speak(e.src, 0.95, LANGS[e.from].tts);
    if (b.dataset.act === "copy") {
      (navigator.clipboard ? navigator.clipboard.writeText(e.dst) : Promise.reject())
        .then(() => toast("Đã chép bản dịch")).catch(() => toast("Không chép được"));
    }
    if (b.dataset.act === "learn") {
      const en = e.from === "en" ? e.src : e.dst, vi = e.from === "en" ? e.dst : e.src;
      if (allWords().some(w => w.id === en.toLowerCase())) { toast("Câu này đã có trong bộ học"); return; }
      state.custom.push({ en, vi, ex: "", ipa: "" });
      save(); toast("Đã thêm vào bộ học “Của tôi”");
      b.remove();
    }
  });
  const last = $("#ilog").lastElementChild;
  if (last) last.scrollIntoView({ block: "end" });
}

async function translateText(text, from) {
  $("#live").innerHTML = `<span class="muted">Đang dịch…</span>`;
  try {
    let to, out, via = "google", guess = null;
    if (!from) {
      // Gõ phím: tự nhận ra là tiếng Việt hay tiếng Anh
      guess = await gtx(text, "auto", "vi");
      from = guess.detected === "vi" ? "vi" : "en";
    }
    to = LANGS[from].to;
    if (aiEnabled()) {
      $("#live").innerHTML = `<span class="muted">✨ AI đang dịch theo ngữ cảnh…</span>`;
      try {
        out = await aiTranslate(text, from, to, { history: state.interp || [], situation: state.aiSituation, tone: state.aiTone });
        via = "ai";
      } catch (e) {
        toast(e.message + " — dùng Google Dịch");
      }
    }
    if (via !== "ai") out = (guess && from === "en") ? guess.text : (await gtx(text, from, to)).text;
    const entry = { src: text, dst: out, from, via, t: Date.now() };
    state.interp = [...(state.interp || []), entry].slice(-40);
    markStudied(); save();
    $("#live").innerHTML = "";
    drawLog();
    if (state.autoSpeak) speak(out, 0.95, LANGS[to].tts);
  } catch (e) {
    $("#live").innerHTML = `<span class="feedback no" style="display:block">Không dịch được — kiểm tra kết nối mạng.</span>`;
  }
}

function listenInterp(lang) {
  const btn = document.querySelector(`.imic[data-lang="${lang}"]`);
  if (rec) { // đang nghe → bấm lần nữa để dừng
    const same = rec._lang === lang;
    stopRecognition();
    document.querySelectorAll(".imic").forEach(b => b.classList.remove("listening"));
    if (same) return;
  }
  if (window.speechSynthesis) speechSynthesis.cancel();
  stopAudio();
  rec = new Recognition();
  const me = rec;
  rec._lang = lang;
  rec.lang = LANGS[lang].rec;
  rec.interimResults = true;
  rec.continuous = false;
  let finalText = "";
  btn.classList.add("listening");
  $("#live").innerHTML = `<span class="muted">${lang === "vi" ? "Đang nghe tiếng Việt…" : "Listening in English…"}</span>`;
  rec.onresult = e => {
    let interim = "";
    finalText = "";
    for (const r of e.results) (r.isFinal ? (finalText += r[0].transcript) : (interim += r[0].transcript));
    $("#live").innerHTML = `<span class="lang-badge ${lang === "en" ? "en" : ""}">${LANGS[lang].short}</span> ${esc(finalText)}<span class="muted">${esc(interim)}</span>`;
  };
  rec.onerror = e => {
    const msg = { "not-allowed": "Bạn cần cho phép dùng micro", "no-speech": "Không nghe thấy gì, thử lại nhé", "network": "Cần kết nối mạng để nhận diện giọng nói", "language-not-supported": "Trình duyệt chưa hỗ trợ nghe ngôn ngữ này" }[e.error];
    if (e.error !== "aborted") { toast(msg || "Lỗi micro: " + e.error); $("#live").innerHTML = ""; }
  };
  rec.onend = () => {
    if (rec === me) rec = null;
    btn.classList.remove("listening");
    if (finalText.trim()) translateText(finalText.trim(), lang);
    else if ($("#live") && /Đang nghe|Listening/.test($("#live").textContent)) $("#live").innerHTML = "";
  };
  rec.start();
}
