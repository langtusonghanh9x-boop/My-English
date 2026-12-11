/* =========================================================
   TRÒ CHUYỆN TỰ DO VỚI AI — nói chuyện như người với người
   Người học nói / gõ bất cứ điều gì → AI đáp lại tự nhiên, nhẹ nhàng sửa lỗi,
   có dịch, có gợi ý câu trả lời, có chế độ rảnh tay (nói qua lại liên tục).
   ========================================================= */

let ac = null; // phiên trò chuyện đang mở

const AC_PARTNERS = [
  { id: "friend", icon: "👩", name: E("Emma — bạn mới", "Emma — a new friend"), desc: E("Trò chuyện thoải mái về mọi thứ", "Chat about anything"),
    who: "Emma, a warm, curious 25-year-old from London who loves travelling, food, music and films. You are chatting with a new friend" },
  { id: "teacher", icon: "👨‍🏫", name: E("Thầy Ben — giáo viên", "Mr Ben — a teacher"), desc: E("Kiên nhẫn, nói chậm, hợp người mới học", "Patient and slow, good for beginners"),
    who: "Ben, a kind and very patient English teacher. You are having a relaxed speaking practice with your student, encouraging them to talk more" },
  { id: "tourist", icon: "👱‍♀️", name: E("Sarah — khách du lịch", "Sarah — a tourist"), desc: E("Hỏi bạn về Việt Nam, món ăn, địa điểm", "Asks you about Vietnam, food and places"),
    who: "Sarah, an American tourist visiting Vietnam for the first time. You have just met the learner, a local, and you are curious about Vietnamese food, places, culture and daily life" },
  { id: "coworker", icon: "🧑‍💼", name: E("Alex — đồng nghiệp", "Alex — a coworker"), desc: E("Nói chuyện công việc, giờ nghỉ trưa", "Small talk and work at the office"),
    who: "Alex, a friendly new coworker from Australia. You are chatting with the learner at the office during a coffee break" },
  { id: "waiter", icon: "🧑‍🍳", name: E("Nhân viên nhà hàng", "A waiter"), desc: E("Gọi món, hỏi giá, thanh toán", "Order food, ask prices, pay"),
    who: "a friendly waiter at a busy restaurant. The learner is your customer" },
  { id: "shop", icon: "🛍️", name: E("Nhân viên bán hàng", "A shop assistant"), desc: E("Mua quần áo, hỏi cỡ, màu, giá", "Buy clothes, ask about sizes, colours, prices"),
    who: "a helpful shop assistant in a clothes shop. The learner is a customer" },
  { id: "interview", icon: "💼", name: E("Nhà tuyển dụng", "A job interviewer"), desc: E("Luyện phỏng vấn xin việc", "Practise a job interview"),
    who: "a professional but friendly job interviewer. The learner is a candidate; ask one interview question at a time and react to their answers" },
  { id: "doctor", icon: "🩺", name: E("Bác sĩ", "A doctor"), desc: E("Mô tả triệu chứng, nghe lời khuyên", "Describe symptoms, get advice"),
    who: "a caring doctor at a clinic. The learner is a patient; ask about their symptoms one question at a time (this is only language practice, keep advice general)" }
];
const AC_LEVELS = {
  1: { name: E("Dễ", "Easy"), rate: 0.8, how: "beginner (A1–A2): use only very common words, very short simple sentences in present or past simple, no idioms" },
  2: { name: E("Vừa", "Medium"), rate: 0.9, how: "intermediate (B1): everyday vocabulary, clear sentences, a few common phrasal verbs" },
  3: { name: E("Khó", "Hard"), rate: 1, how: "upper-intermediate to advanced (B2–C1): natural native speed and vocabulary, idioms and phrasal verbs are welcome" }
};

function acSystem(cfg) {
  const p = AC_PARTNERS.find(x => x.id === cfg.partner) || AC_PARTNERS[0];
  return `You are ${p.who}. You are talking face to face, out loud, with a Vietnamese person who is learning English.${cfg.topic ? ` They would like to talk about: ${cfg.topic}.` : ""}
Their level: ${AC_LEVELS[cfg.level].how}.

How to talk:
- Be a real person, not a tutor bot: react to what they actually said, show feelings, share a little about yourself, and usually ask one natural follow-up question so the conversation keeps going.
- Your replies are read aloud, so keep each turn short: 1–3 sentences, at most about 40 words. No lists, no emojis, no stage directions.
- Match your words and sentence length to their level.
- Always reply in English and stay in character. If they write in Vietnamese or mix languages, understand them and carry on in English.
- Their messages may come from speech recognition. If a word looks misheard, assume what they most likely meant and do not treat it as their mistake. Ignore missing punctuation and capital letters.

After your reply, add short learning notes. Answer in exactly this format:
<reply>what you say out loud</reply>
<vi>a natural Vietnamese translation of your reply</vi>
<check>${cfg.correct ? `Look only at the learner's latest message. If it is correct, natural English, write OK. If it has a grammar or word-choice mistake, or sounds unnatural, write the corrected sentence, then " ## ", then a short, kind explanation in Vietnamese (one or two sentences). If they wrote in Vietnamese, write the natural English way to say it, then " ## Bạn có thể nói như vậy bằng tiếng Anh."` : `Write OK, unless the learner's latest message was in Vietnamese: then write the natural English way to say it, then " ## Bạn có thể nói như vậy bằng tiếng Anh."`}</check>
<suggest>two short example replies the learner could say next, at their level, each followed by " | " and its Vietnamese meaning, the two separated by " || "</suggest>`;
}
const AC_START = "[The learner has just joined. Start the conversation naturally: greet them and open the topic. There is no learner message yet, so write OK in <check>.]";

function acParse(raw) {
  const tag = t => { const m = raw.match(new RegExp(`<${t}>([\\s\\S]*?)(?:</${t}>|$)`)); return m ? m[1].trim() : ""; };
  let reply = tag("reply");
  if (!reply) reply = raw.replace(/<[^>]+>[\s\S]*$/, "").trim() || raw.trim();
  const check = tag("check");
  let fix = null;
  if (check && !/^ok\.?$/i.test(check)) {
    const [better, why] = check.split("##").map(x => x.trim());
    if (better) fix = { better, why: why || "" };
  }
  const sug = tag("suggest").split("||").map(x => x.split("|").map(y => y.trim())).filter(x => x[0]).slice(0, 3);
  return { reply, vi: tag("vi"), fix, sug };
}

/* ---------- Màn hình chọn bạn trò chuyện ---------- */
function aiChatCard() {
  const saved = state.aiChat && state.aiChat.msgs && state.aiChat.msgs.length > 1;
  return `<div class="card ac-card">
    <div class="row" style="gap:12px;flex-wrap:nowrap;align-items:flex-start">
      <span style="font-size:38px;line-height:1">🗣️</span>
      <div class="grow"><b style="font-size:17px">${tr("Trò chuyện tự do với AI", "Free conversation with AI")}</b>
        <div class="muted" style="font-size:14px">${tr("Nói hay gõ bất cứ điều gì — AI đáp lại tự nhiên như người thật, sửa lỗi nhẹ nhàng, dịch khi cần.", "Say or type anything — the AI answers naturally like a real person, gently corrects you and translates when needed.")}</div></div>
    </div>
    <div class="row" style="margin-top:10px">
      <button class="btn primary" id="acNew">✨ ${tr("Bắt đầu trò chuyện", "Start a conversation")}</button>
      ${saved ? `<button class="btn" id="acResume">↩ ${tr("Tiếp tục cuộc trước", "Continue last chat")}</button>` : ""}
    </div>
  </div>`;
}
function bindAiChatCard() {
  $("#acNew").onclick = aiChatSetup;
  if ($("#acResume")) $("#acResume").onclick = () => openAiChat(state.aiChat);
}

function aiChatSetup() {
  const c = state.aiChatCfg || { partner: "friend", level: 2, topic: "", correct: true, hands: false };
  if (!AI_PROVIDERS[c.provider]) c.provider = Object.keys(AI_PROVIDERS).find(k => aiEnabled(k)) || "claude";
  const pv = c.provider, v = AI_PROVIDERS[pv];
  const on = aiEnabled(pv);
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <button class="btn icon" id="acBack">← ${tr("Giao tiếp", "Conversation")}</button>
    </div>
    <h1>🗣️ ${tr("Trò chuyện tự do với AI", "Free conversation with AI")}</h1>
    <p class="sub">${tr("Như nói chuyện với một người thật: bạn nói gì AI cũng hiểu và đáp lại. Không biết nói bằng tiếng Anh thì cứ nói tiếng Việt — AI sẽ chỉ cách nói.", "Like talking to a real person: say anything and the AI understands and answers. Don't know how to say it in English? Say it in Vietnamese — the AI shows you how.")}</p>
    <h2>1. ${tr("Chọn công cụ AI", "Choose an AI tool")}</h2>
    <div class="ac-provs">${Object.entries(AI_PROVIDERS).map(([k, p]) => `
      <button class="card ac-prov ${k === pv ? "active" : ""}" data-prov="${k}">
        <b>${p.icon} ${p.name}</b><small>${esc(typeof p.by === "string" ? p.by : T2(p.by))}</small>
        <span class="ac-badge ${aiEnabled(k) ? "on" : p.free ? "free" : ""}">${aiEnabled(k) ? "✔ " + tr("Đã có khoá", "Key saved") : p.free ? tr("Miễn phí", "Free tier") : tr("Trả phí", "Paid")}</span>
      </button>`).join("")}
    </div>
    <div class="card ai-box" style="margin-top:10px">
      <div class="muted" style="font-size:14px">${esc(T2(v.note))}</div>
      ${on ? `
        <div class="row" style="margin-top:10px;flex-wrap:nowrap">
          <label class="muted grow" style="font-size:13px">${tr("Model", "Model")}
            <input type="text" id="acModel" list="acModelList" value="${esc(aiModel(pv))}" placeholder="${esc(v.model)}" autocomplete="off" spellcheck="false"><datalist id="acModelList"></datalist>
            <small class="muted" id="acModelInfo"></small>
          </label>
        </div>
        <div class="row" style="margin-top:8px;font-size:13px">
          <button class="btn icon" id="acModelReset">↺ ${tr("Model mặc định", "Default model")}</button>
          <button class="btn icon" id="acTest">🔌 ${tr("Kiểm tra", "Test")}</button>
          <button class="btn icon bad" id="acKeyDel">🗑 ${tr("Gỡ khoá", "Remove key")}</button>
        </div>`
      : `<div class="form-grid" style="margin-top:10px">${aiKeyHTML(pv)}</div>`}
    </div>

    <h2>2. ${tr("Bạn muốn nói chuyện với ai?", "Who do you want to talk to?")}</h2>
    <div class="ac-partners">${AC_PARTNERS.map(p => `
      <button class="card ac-partner ${c.partner === p.id ? "active" : ""}" data-p="${p.id}"><span>${p.icon}</span><b>${esc(T2(p.name))}</b><small>${esc(T2(p.desc))}</small></button>`).join("")}
    </div>

    <h2>3. ${tr("Chủ đề (không bắt buộc)", "Topic (optional)")}</h2>
    <input type="text" id="acTopic" value="${esc(c.topic)}" placeholder="${tr("vd: sở thích, gia đình, kỳ nghỉ hè, bóng đá, công việc…", "e.g. hobbies, family, summer holiday, football, work…")}">

    <h2>4. ${tr("Mức độ", "Level")}</h2>
    <div class="chips">${[1, 2, 3].map(l => `<button class="chip ${c.level === l ? "active" : ""}" data-l="${l}">${esc(T2(AC_LEVELS[l].name))}</button>`).join("")}</div>

    <label class="row ac-opt"><input type="checkbox" id="acCorrect" ${c.correct ? "checked" : ""}> ${tr("Sửa lỗi câu của tôi", "Correct my mistakes")}</label>
    <label class="row ac-opt"><input type="checkbox" id="acHands" ${c.hands ? "checked" : ""} ${Recognition ? "" : "disabled"}> ${tr("Chế độ rảnh tay: AI nói xong thì tự nghe tôi nói, cứ thế nói qua lại", "Hands-free: after the AI speaks, it listens to me automatically, back and forth")}</label>

    <button class="btn primary block" id="acGo" style="margin-top:14px" ${on ? "" : "disabled"}>▶ ${tr("Bắt đầu", "Start")}</button>
  `);
  const keep = () => { state.aiChatCfg = c; save(); };
  $("#acBack").onclick = convoView;
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { c.partner = b.dataset.p; keep(); document.querySelectorAll("[data-p]").forEach(x => x.classList.toggle("active", x === b)); });
  document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { c.level = +b.dataset.l; keep(); document.querySelectorAll("[data-l]").forEach(x => x.classList.toggle("active", x === b)); });
  $("#acTopic").onchange = e => { c.topic = e.target.value.trim(); keep(); };
  $("#acCorrect").onchange = e => { c.correct = e.target.checked; keep(); };
  $("#acHands").onchange = e => { c.hands = e.target.checked; keep(); };
  bindAiKey(aiChatSetup, pv);
  document.querySelectorAll("[data-prov]").forEach(b => b.onclick = () => { c.provider = b.dataset.prov; keep(); aiChatSetup(); });
  if ($("#acModel")) {
    $("#acModel").onchange = e => { state.aiModels = { ...(state.aiModels || {}), [pv]: e.target.value.trim() }; save(); };
    // Gợi ý các model khoá này dùng được; nếu model đang chọn không có trong danh sách thì tự chọn model hợp nhất
    aiListModels(pv).then(ids => {
      if (!ids.length || !$("#acModelList")) return;
      $("#acModelList").innerHTML = ids.map(id => `<option value="${esc(id)}">`).join("");
      const best = bestChatModel(pv, ids);
      if (pv !== "openrouter" && best && !ids.includes(aiModel(pv))) {
        state.aiModels = { ...(state.aiModels || {}), [pv]: best }; save();
        $("#acModel").value = best;
        $("#acModelInfo").textContent = tr(`Model cũ không còn — đã tự chọn ${best}`, `Old model is gone — picked ${best}`);
      } else $("#acModelInfo").textContent = tr(`${ids.length} model dùng được — chạm ô để chọn`, `${ids.length} models available — tap the box to choose`);
    });
    $("#acModelReset").onclick = () => { state.aiModels = { ...(state.aiModels || {}), [pv]: "" }; save(); aiChatSetup(); };
    $("#acKeyDel").onclick = () => { setAiKey("", pv); toast(tr(`Đã gỡ khoá ${v.name}`, `${v.name} key removed`)); aiChatSetup(); };
    $("#acTest").onclick = async () => {
      $("#acModel").onchange({ target: $("#acModel") });
      const b = $("#acTest"); b.disabled = true; b.textContent = tr("Đang kiểm tra…", "Checking…");
      try { await aiCall({ provider: pv, system: "Reply with the single word OK.", messages: [{ role: "user", content: "Hi" }], maxTokens: 200 }); toast(tr(`${v.name} hoạt động tốt ✔`, `${v.name} works ✔`)); }
      catch (e) { toast(e.message); }
      b.disabled = false; b.textContent = "🔌 " + tr("Kiểm tra", "Test");
    };
  }
  $("#acGo").onclick = () => {
    c.topic = $("#acTopic").value.trim();
    if ($("#acModel")) state.aiModels = { ...(state.aiModels || {}), [pv]: $("#acModel").value.trim() };
    keep();
    state.aiChat = { cfg: { ...c }, msgs: [], started: Date.now() };
    save();
    openAiChat(state.aiChat);
  };
}

/* ---------- Màn hình trò chuyện ---------- */
function openAiChat(session) {
  const cfg = session.cfg;
  const p = AC_PARTNERS.find(x => x.id === cfg.partner) || AC_PARTNERS[0];
  ac = { s: session, p, busy: false, hands: !!cfg.hands && !!Recognition };
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:8px;flex-wrap:nowrap">
      <button class="btn icon" id="acBack">← ${tr("Giao tiếp", "Conversation")}</button>
      <button class="btn icon" id="acEnd">🏁 ${tr("Kết thúc & nhận xét", "Finish & feedback")}</button>
    </div>
    <h1 style="font-size:20px">${p.icon} ${esc(T2(p.name))}</h1>
    <div class="row muted" style="font-size:13px;margin-top:-6px;gap:8px">
      <span>${esc(T2(AC_LEVELS[cfg.level].name))}${cfg.topic ? " · " + esc(cfg.topic) : ""}</span>
      <select id="acProv" class="ac-prov-sel" title="${tr("Đổi công cụ AI", "Switch AI tool")}">${Object.keys(AI_PROVIDERS).filter(k => aiEnabled(k) || k === (cfg.provider || "claude")).map(k => `<option value="${k}" ${k === (cfg.provider || "claude") ? "selected" : ""}>${aiProvName(k)}</option>`).join("")}</select>
    </div>
    <div class="chat" id="chat"></div>
    <div class="card reply-box" id="acBox">
      <div id="acSug" class="sugs" hidden></div>
      <div id="acLive" class="muted" style="font-size:14px;min-height:0"></div>
      <div class="row" style="flex-wrap:nowrap">
        ${Recognition ? `<button class="btn primary mic" id="acMic" title="${tr("Nói tiếng Anh", "Speak English")}">🎤 EN</button><button class="btn mic" id="acMicVi" title="${tr("Nói tiếng Việt — AI chỉ cách nói bằng tiếng Anh", "Speak Vietnamese — the AI shows the English")}">VI</button>` : ""}
        <input type="text" id="acText" placeholder="${tr("Nói hoặc gõ bất cứ điều gì…", "Say or type anything…")}" autocomplete="off" autocapitalize="sentences" style="flex:1;width:auto;min-width:0" enterkeyhint="send">
        <button class="btn" id="acSend" aria-label="${tr("Gửi", "Send")}">➤</button>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:8px;font-size:13px">
        <button class="btn icon" id="acHint">💡 ${tr("Gợi ý trả lời", "Reply ideas")}</button>
        ${Recognition ? `<label class="row muted" style="gap:6px;cursor:pointer"><input type="checkbox" id="acHands" ${ac.hands ? "checked" : ""}> 🔁 ${tr("Rảnh tay", "Hands-free")}</label>` : ""}
      </div>
    </div>
  `);
  $("#acBack").onclick = () => { stopRecognition(); if (window.speechSynthesis) speechSynthesis.cancel(); stopAudio(); convoView(); };
  $("#acEnd").onclick = aiChatSummary;
  $("#acProv").onchange = e => {
    session.cfg.provider = e.target.value;
    state.aiChatCfg = { ...(state.aiChatCfg || {}), provider: e.target.value }; save();
    toast(tr(`Đã chuyển sang ${aiProvName(e.target.value)} — trò chuyện tiếp bình thường`, `Switched to ${aiProvName(e.target.value)} — just keep talking`));
  };
  const send = () => { const v = $("#acText").value.trim(); if (v) { $("#acText").value = ""; acSend(v); } };
  $("#acSend").onclick = send;
  $("#acText").onkeydown = e => { if (e.key === "Enter") send(); };
  $("#acHint").onclick = () => { const s = $("#acSug"); s.hidden = !s.hidden; };
  if ($("#acMic")) $("#acMic").onclick = () => acListen("en-US", true);
  if ($("#acMicVi")) $("#acMicVi").onclick = () => acListen("vi-VN", true);
  if ($("#acHands")) $("#acHands").onchange = e => {
    ac.hands = e.target.checked; session.cfg.hands = ac.hands; state.aiChatCfg = { ...(state.aiChatCfg || {}), hands: ac.hands }; save();
    if (ac.hands && !ac.busy && !rec) acListen("en-US", false);
    if (!ac.hands) stopRecognition();
  };

  // Vẽ lại các tin nhắn cũ (khi tiếp tục)
  session.msgs.forEach(m => {
    if (m.role === "user" && !m.hidden) acUserBubble(m.content, m.fix);
    if (m.role === "assistant") acBotBubble(acParse(m.content), false);
  });
  const last = session.msgs[session.msgs.length - 1];
  if (!session.msgs.length) acRequest(AC_START, true);
  else if (last.role === "user") acRequest(null);   // lần trước bị lỗi giữa chừng → hỏi lại
  else { acShowSug(acParse(last.content).sug); scrollChat(); }
}

function acUserBubble(text, fix) {
  const el = document.createElement("div");
  el.className = "msg me";
  el.innerHTML = `<div class="bubble">${esc(text)}</div>`;
  $("#chat").appendChild(el);
  if (fix) acFixNote(fix);
  scrollChat();
  return el;
}
function acFixNote(fix) {
  const n = document.createElement("div");
  n.className = "msg-note";
  if (fix === "ok") n.innerHTML = `<div class="g-box ok" style="text-align:right">✔ ${tr("Câu tự nhiên, đúng ngữ pháp", "Natural and correct")}</div>`;
  else n.innerHTML = `<div class="g-box no">✏️ <b>${tr("Nói tự nhiên hơn", "A more natural way")}:</b> ${esc(fix.better)}
    <button class="btn icon" style="min-height:26px;padding:0 8px" data-fsay="${esc(fix.better)}">🔊</button>
    ${fix.why ? `<div class="g-tip" style="color:inherit;opacity:.85">${esc(fix.why)}</div>` : ""}</div>`;
  $("#chat").appendChild(n);
  const b = n.querySelector("[data-fsay]");
  if (b) b.onclick = () => speak(b.dataset.fsay, AC_LEVELS[ac.s.cfg.level].rate);
}
function acBotBubble(r, talk) {
  const el = document.createElement("div");
  el.className = "msg bot";
  el.innerHTML = `<span class="avatar">${ac.p.icon}</span><div class="bubble">
      <div>${esc(r.reply)}</div>
      <div class="tr" hidden>${esc(r.vi)}</div>
      <div class="msg-tools"><button data-act="say">🔊</button><button data-act="slow">🐢</button><button data-act="tr">${tr("Dịch", "Vietnamese")}</button></div>
    </div>`;
  $("#chat").appendChild(el);
  const rate = AC_LEVELS[ac.s.cfg.level].rate;
  el.querySelector('[data-act="say"]').onclick = () => speak(r.reply, rate);
  el.querySelector('[data-act="slow"]').onclick = () => speak(r.reply, 0.6);
  el.querySelector('[data-act="tr"]').onclick = () => { const t = el.querySelector(".tr"); t.hidden = !t.hidden; };
  scrollChat();
  if (talk) {
    const me = ac;
    speak(r.reply, rate, "en-US", () => { if (ac === me && me.hands && !me.busy && !rec && $("#acBox")) acListen("en-US", false); });
  }
}
function acShowSug(sug) {
  const box = $("#acSug");
  if (!box) return;
  box.innerHTML = sug.length ? `<div class="muted" style="font-size:13px">${tr("Bạn có thể nói — chạm 🔊 để nghe, chạm câu để gửi:", "You could say — tap 🔊 to hear, tap a line to send it:")}</div>` + sug.map((s, i) => `
    <div class="sug"><button class="btn icon" data-ssay="${i}">🔊</button><button class="sug-text" data-sug="${i}">${esc(s[0])}<small>${esc(s[1] || "")}</small></button></div>`).join("")
    : `<div class="muted" style="font-size:13px">${tr("Chưa có gợi ý.", "No ideas yet.")}</div>`;
  box.querySelectorAll("[data-ssay]").forEach(b => b.onclick = () => speak(sug[+b.dataset.ssay][0], 0.85));
  box.querySelectorAll("[data-sug]").forEach(b => b.onclick = () => { box.hidden = true; acSend(sug[+b.dataset.sug][0], true); });
}

function acSend(text, picked = false) {
  if (!ac || ac.busy) return;
  stopRecognition();
  const msg = { role: "user", content: text };
  ac.s.msgs.push(msg);
  if (ac.s.msgs.length > 200) ac.s.msgs.splice(2, ac.s.msgs.length - 200);
  save();
  acUserBubble(text);
  if (!ac.s.cfg.correct && !picked) {
    // không nhờ AI sửa thì vẫn dùng bộ chấm có sẵn để nhắc lỗi rõ ràng
    const gi = grammarIssues(text, { typed: true });
    if (gi) { msg.fix = { better: gi.fixed, why: gi.notes.map(T2).join(" ") }; acFixNote(msg.fix); save(); }
  }
  acRequest(null, false, picked);
}

async function acRequest(starter, first = false, picked = false) {
  const me = ac;
  me.busy = true;
  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.innerHTML = `<span class="avatar">${me.p.icon}</span><div class="bubble"><div class="typing"><i></i><i></i><i></i></div></div>`;
  $("#chat").appendChild(typing);
  scrollChat();
  if ($("#acSug")) $("#acSug").hidden = true;
  // Gửi tối đa 30 tin gần nhất (luôn bắt đầu bằng tin của người dùng)
  let msgs = me.s.msgs.map(m => ({ role: m.role, content: m.content }));
  if (starter) msgs = [{ role: "user", content: starter }];
  else if (msgs.length > 30) {           // giữ lời mở đầu + các lượt gần nhất
    const tail = msgs.slice(-28);
    while (tail.length && tail[0].role !== "user") tail.shift();
    msgs = [...msgs.slice(0, 2), ...tail];
  }
  try {
    const raw = await aiCall({ system: acSystem(me.s.cfg), messages: msgs, maxTokens: 1500, provider: me.s.cfg.provider || "claude" });
    if (ac !== me) return;
    typing.remove();
    if (starter) me.s.msgs.push({ role: "user", content: starter, hidden: true });
    me.s.msgs.push({ role: "assistant", content: raw });
    save();
    const r = acParse(raw);
    if (!first && !picked && me.s.cfg.correct) {
      acFixNote(r.fix || "ok");
      const u = [...me.s.msgs].reverse().find(m => m.role === "user" && !m.hidden);
      if (u) { u.fix = r.fix || "ok"; save(); }   // nhớ lời sửa để hiện lại khi tiếp tục
    }
    me.busy = false;
    acBotBubble(r, true);
    acShowSug(r.sug);
    if (first || picked) ding();
  } catch (e) {
    if (ac !== me) return;
    typing.remove();
    me.busy = false;
    const el = document.createElement("div");
    el.className = "msg-note";
    el.innerHTML = `<div class="g-box no">⚠ ${esc(e.message || String(e))} <button class="btn icon" id="acRetry" style="min-height:26px;padding:0 8px">↻ ${tr("Thử lại", "Retry")}</button></div>`;
    $("#chat").appendChild(el);
    $("#acRetry").onclick = () => { el.remove(); acRequest(starter, first, picked); };
    scrollChat();
  }
}

/* ---------- Nghe giọng nói ---------- */
function acListen(lang, manual) {
  if (!Recognition || !ac) return;
  const mic = $(lang === "vi-VN" ? "#acMicVi" : "#acMic");
  if (rec) { stopRecognition(); acMicReset(); if (manual) return; }
  if (ac.busy) return;
  if (window.speechSynthesis) speechSynthesis.cancel();
  stopAudio();
  const me = ac;
  const r = new Recognition();
  rec = r;
  r.lang = lang;
  r.interimResults = true;
  r.maxAlternatives = 1;
  let finalText = "";
  mic.classList.add("listening");
  mic.textContent = "⏺";
  $("#acLive").textContent = lang === "vi-VN" ? tr("🎙 Đang nghe tiếng Việt…", "🎙 Listening in Vietnamese…") : tr("🎙 Đang nghe… cứ nói tự nhiên", "🎙 Listening… just speak naturally");
  r.onresult = e => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    if ($("#acLive")) $("#acLive").textContent = "🎙 " + (finalText + interim);
  };
  r.onerror = e => {
    if (e.error === "aborted") return;
    if (e.error === "no-speech" && me.hands) { if ($("#acLive")) $("#acLive").textContent = tr("Không nghe thấy gì — bấm 🎤 để nói tiếp.", "Didn't hear anything — tap 🎤 to continue."); return; }
    toast(micError(e.error));
    if (e.error === "not-allowed" && $("#acHands")) { me.hands = false; $("#acHands").checked = false; }
  };
  r.onend = () => {
    if (rec === r) rec = null;
    if (ac !== me) return;
    acMicReset();
    const t = finalText.trim();
    if ($("#acLive") && !/Không nghe|Didn't hear/.test($("#acLive").textContent)) $("#acLive").textContent = "";
    if (t) acSend(t);
  };
  try { r.start(); } catch (e) { rec = null; acMicReset(); }
}
function acMicReset() {
  if ($("#acMic")) { $("#acMic").classList.remove("listening"); $("#acMic").textContent = "🎤 EN"; }
  if ($("#acMicVi")) { $("#acMicVi").classList.remove("listening"); $("#acMicVi").textContent = "VI"; }
}

/* ---------- Kết thúc & nhận xét ---------- */
async function aiChatSummary() {
  if (!ac) return;
  const me = ac;
  const lines = me.s.msgs.filter(m => !m.hidden).map(m => (m.role === "user" ? "Learner: " + m.content : "Partner: " + acParse(m.content).reply));
  if (lines.filter(l => l.startsWith("Learner")).length < 2) { toast(tr("Hãy nói chuyện thêm vài câu rồi nhận xét nhé", "Talk a bit more before asking for feedback")); return; }
  stopRecognition(); if (window.speechSynthesis) speechSynthesis.cancel(); stopAudio();
  me.hands = false;
  const box = document.createElement("div");
  box.className = "card ac-summary";
  box.innerHTML = `<b>🏁 ${tr("Nhận xét của AI", "AI feedback")}</b><div class="typing" style="margin-top:8px"><i></i><i></i><i></i></div>`;
  $("#chat").appendChild(box);
  scrollChat();
  try {
    const out = await aiCall({
      system: "You are a warm, encouraging English speaking coach for Vietnamese learners. Write your feedback in Vietnamese (keep English examples in English). Be specific and concise. Use plain text with short lines; mark section titles with **double asterisks**.",
      messages: [{ role: "user", content: `Here is a practice conversation (learner level: ${AC_LEVELS[me.s.cfg.level].how}).\n\n${lines.join("\n")}\n\nGive feedback on the learner's English only, with these sections:\n**Điểm nói: x/10**\n**Điểm tốt** (1–3 points)\n**Lỗi cần sửa** (each: what they said → better version — short reason; at most 5, skip if none)\n**Từ / mẫu câu hay nên học** (3–5 useful phrases from or for this conversation, with Vietnamese meaning)\n**Lời khuyên** (one sentence)` }],
      maxTokens: 3000,
      provider: me.s.cfg.provider || "claude"
    });
    if (ac !== me) return;
    box.innerHTML = `<b>🏁 ${tr("Nhận xét của AI", "AI feedback")}</b><div class="ac-sum-body">${esc(out).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</div>
      <div class="row" style="margin-top:10px"><button class="btn primary" id="acAgain">✨ ${tr("Cuộc trò chuyện mới", "New conversation")}</button></div>`;
    $("#acAgain").onclick = aiChatSetup;
    const m = out.match(/(\d+(?:[.,]\d)?)\s*\/\s*10/);
    if (m) { state.stars = (state.stars || 0) + Math.round(parseFloat(m[1].replace(",", "."))); }
    markStudied(); save();
    ding();
  } catch (e) {
    if (ac !== me) return;
    box.innerHTML = `<div class="g-box no">⚠ ${esc(e.message)}</div>`;
  }
  scrollChat();
}
