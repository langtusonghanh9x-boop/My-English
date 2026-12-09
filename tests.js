/* =========================================================
   KIỂM TRA — chọn cấp độ, làm trực tiếp hoặc in đề, chấm điểm,
   đáp án + giải thích cho từng câu.
   ========================================================= */

let tst = null; // đề đang làm / đang xem

const T_LV = {
  1: { icon: "🧒", name: E("Bé", "Little kids"), age: E("3–7 tuổi", "ages 3–7"),
    about: E("Từ vựng qua hình, nghe chọn hình, a/an, số nhiều, this/these, to be, màu sắc, sắp xếp câu ngắn.", "Picture words, listening, a/an, plurals, this/these, to be, colours, short word order.") },
  2: { icon: "👦", name: E("Thiếu nhi", "Kids"), age: E("8–12 tuổi", "ages 8–12"),
    about: E("To be, hiện tại đơn & tiếp diễn, quá khứ đơn, số nhiều, a/an, giới từ, sở hữu, there is/are, can, sắp xếp câu, viết lại câu, tìm lỗi sai.", "To be, present simple & continuous, past simple, plurals, a/an, prepositions, possessives, there is/are, can, word order, rewriting, error finding.") },
  3: { icon: "🧑", name: E("Người lớn", "Teens & adults"), age: E("13 tuổi trở lên", "13 and up"),
    about: E("Chọn thì, tương lai, hiện tại hoàn thành, so sánh hơn/nhất, câu điều kiện loại 1, bị động, viết lại câu, tìm lỗi sai.", "Tenses, future, present perfect, comparatives/superlatives, first conditional, passive, rewriting, error finding.") }
};
const SEC = {
  pic: E("Nhìn hình và chọn từ đúng.", "Look at the picture and choose the correct word."),
  listen: E("Nghe và chọn hình đúng.", "Listen and choose the correct picture."),
  mc: E("Chọn đáp án đúng.", "Choose the correct answer."),
  fill: E("Điền dạng đúng của từ trong ngoặc.", "Write the correct form of the word in brackets."),
  error: E("Tìm phần sai (A, B, C hoặc D) và sửa lại.", "Find the mistake (A, B, C or D) and correct it."),
  order: E("Sắp xếp các từ thành câu đúng.", "Put the words in the correct order."),
  rewrite: E("Viết lại câu theo yêu cầu.", "Rewrite the sentences as instructed.")
};
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const CHOICE = new Set(["pic", "listen", "mc", "error"]);
const blankHTML = s => esc(s).replace("___", `<span class="t-blank">____</span>`);

/* ---------- Trang chọn đề ---------- */
function testsView() {
  tst = null;
  const lv = state.testLevel || 2;
  const sizes = TEST_LEVELS[lv].sizes;
  const size = sizes.includes(state.testSize) ? state.testSize : sizes[0];
  const hist = state.tests || [];
  render(`
    <h1>📝 ${tr("Kiểm tra", "Tests")}</h1>
    <p class="sub">${tr("Mỗi lần tạo là một đề mới, câu hỏi và từ vựng được ghép ngẫu nhiên, hạn chế lặp lại. Làm ngay trên máy hoặc in ra giấy. Nộp bài xong có đáp án và giải thích cho từng câu.", "Every test is new: questions and words are combined at random and repeats are avoided. Do it on screen or print it. After you finish you get the answers and an explanation for every question.")}</p>

    <h2>1. ${tr("Cấp độ", "Level")}</h2>
    <div class="t-levels">
      ${[1, 2, 3].map(l => `<button class="card t-level ${l === lv ? "active" : ""}" data-lv="${l}">
        <span class="t-lv-ic">${T_LV[l].icon}</span>
        <b>${T2(T_LV[l].name)}</b><span class="muted">${T2(T_LV[l].age)}</span>
        <small>${T2(T_LV[l].about)}</small></button>`).join("")}
    </div>

    <h2>2. ${tr("Số câu", "Questions")}</h2>
    <div class="chips">${sizes.map(n => `<button class="chip ${n === size ? "active" : ""}" data-size="${n}">${n} ${tr("câu", "questions")}</button>`).join("")}</div>

    <div class="row" style="margin-top:6px">
      <button class="btn primary" id="tStart">▶ ${tr("Làm bài ngay", "Start the test")}</button>
      <button class="btn" id="tPrint">🖨 ${tr("Tạo đề để in", "Create a printable test")}</button>
    </div>
    <label class="row muted" style="gap:6px;margin-top:8px;cursor:pointer;font-size:14px"><input type="checkbox" id="tKey" ${state.testPrintKey === false ? "" : "checked"}> ${tr("In kèm đáp án & giải thích (ở trang riêng)", "Print the answers & explanations too (on a separate page)")}</label>

    <h2>✍️ ${tr("Tự kiểm tra câu của bạn", "Check your own sentence")}</h2>
    <div class="card">
      <div class="row" style="flex-wrap:nowrap">
        <input type="text" id="gcText" placeholder="${tr("Gõ một câu tiếng Anh, ví dụ: She like apples", "Type an English sentence, e.g. She like apples")}" autocomplete="off" autocapitalize="sentences" spellcheck="false" style="flex:1;width:auto;min-width:0" enterkeyhint="done">
        <button class="btn primary" id="gcBtn">${tr("Kiểm tra", "Check")}</button>
      </div>
      <div id="gcOut"></div>
    </div>

    ${hist.length ? `<h2>${tr("Đề đã tạo", "Your tests")}</h2><div class="word-list">${hist.slice().reverse().map(t => `
      <button class="card word-item t-hist" data-code="${esc(t.code)}">
        <span class="t-lv-ic" style="font-size:24px">${T_LV[t.level].icon}</span>
        <div class="grow" style="text-align:left"><div class="en">${tr("Mã đề", "Test")} ${esc(t.code)} · ${t.qs.length} ${tr("câu", "q.")}</div>
          <div class="vi">${new Date(t.created).toLocaleString(tr("vi-VN", "en-US"), { dateStyle: "short", timeStyle: "short" })} · ${t.done ? `${tr("Điểm", "Score")}: <b>${t.score}/${t.qs.length}</b>` : t.printed ? tr("Đề in", "Printed") : tr("Đang làm dở", "In progress")}</div></div>
        <span class="muted">›</span>
      </button>`).join("")}</div>` : ""}
  `);
  document.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => { state.testLevel = +b.dataset.lv; save(); testsView(); });
  document.querySelectorAll("[data-size]").forEach(b => b.onclick = () => { state.testSize = +b.dataset.size; save(); testsView(); });
  $("#tKey").onchange = e => { state.testPrintKey = e.target.checked; save(); };
  $("#tStart").onclick = () => { tst = newTest(lv, size, false); renderTest(); };
  $("#tPrint").onclick = () => { const t = newTest(lv, size, true); tst = t; testSheetView(t); };
  const check = () => {
    const v = $("#gcText").value.trim();
    if (!v) return;
    const r = grammarIssues(v);
    $("#gcOut").innerHTML = r
      ? `<div class="g-box no"><div><b>✘ ${tr("Chỗ sai", "Mistakes")}:</b> <span class="g-line">${r.marked}</span></div>
          <ul class="g-notes">${r.notes.map(n => `<li>${esc(T2(n))}</li>`).join("")}</ul>
          <div>✔ <b>${tr("Gợi ý sửa", "Suggested fix")}:</b> ${esc(r.fixed)} <button class="btn icon" id="gcSay" style="min-height:28px;padding:2px 8px">🔊</button></div></div>`
      : `<div class="g-box ok">✔ ${tr("Không thấy lỗi thường gặp (chia động từ, to be, a/an, số nhiều, so sánh, trợ động từ…).", "No common mistakes found (verb forms, to be, a/an, plurals, comparisons, auxiliaries…).")}</div>`;
    if (r) $("#gcSay").onclick = () => speak(r.fixed);
  };
  $("#gcBtn").onclick = check;
  $("#gcText").onkeydown = e => { if (e.key === "Enter") check(); };
  document.querySelectorAll(".t-hist").forEach(b => b.onclick = () => {
    tst = (state.tests || []).find(t => t.code === b.dataset.code);
    if (!tst) return;
    if (tst.done) showResults(); else if (tst.printed) testSheetView(tst); else renderTest();
  });
}
function newTest(lv, size, print) {
  const t = makeTest(lv, size, { print });
  state.tests = [...(state.tests || []), t].slice(-15);
  save();
  return t;
}

/* ---------- Làm bài ---------- */
function renderTest() {
  const t = tst;
  let html = `
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <button class="btn icon" id="tBack">← ${tr("Kiểm tra", "Tests")}</button>
      <span class="muted">${tr("Mã đề", "Test")} <b>${esc(t.code)}</b></span>
    </div>
    <h1>${T_LV[t.level].icon} ${tr("Bài kiểm tra", "Test")} — ${T2(T_LV[t.level].name)}</h1>
    <div class="t-paper t-l${t.level}">${sectionsHTML(t, "do")}</div>
    <div class="t-foot card">
      <span class="muted" id="tCount"></span>
      <button class="btn primary" id="tSubmit">✔ ${tr("Nộp bài", "Submit")}</button>
    </div>`;
  render(html);
  $("#tBack").onclick = () => testsView();
  $("#tSubmit").onclick = submitTest;
  bindTest();
  updateCount();
}
function sectionsHTML(t, mode) {
  let out = "", k = null, part = 0;
  t.qs.forEach((q, i) => {
    if (q.k !== k) {
      if (k) out += `</div>`;
      k = q.k;
      out += `<div class="t-sec"><h3>${tr("Phần", "Part")} ${ROMAN[part++]}. ${esc(T2(SEC[k]))}</h3>`;
    }
    out += qHTML(q, i, mode, t);
  });
  return out + (k ? "</div>" : "");
}
function qHTML(q, i, mode, t) {
  const a = t.ans[i];
  const n = `<span class="t-num">${i + 1}</span>`;
  const sayBtn = mode !== "print" && (q.say || q.q) ? `<button class="btn icon t-say" data-say-q="${i}" aria-label="${tr("Nghe", "Listen")}">🔊</button>` : "";
  const pic = q.pic ? `<div class="t-pic">${picHTML({ pic: q.pic }, "md")}</div>` : "";
  const hint = q.hint && mode !== "print" ? `<div class="t-hint">💬 ${esc(q.hint)}</div>` : "";
  let body = "";
  if (q.k === "pic" || q.k === "mc") {
    body = `${pic}${q.qLabel ? `<div class="muted" style="font-size:13px">${esc(T2(q.qLabel))}</div>` : ""}
      <div class="t-q">${blankHTML(q.q || "")} ${q.k === "mc" ? sayBtn : ""}</div>${hint}${optsHTML(q, i, a, mode)}`;
  } else if (q.k === "listen") {
    body = `<div class="t-q">${mode === "print" ? `🔊 <i>${tr("(Nghe người hướng dẫn đọc từ)", "(Listen to the word read by the teacher)")}</i>` : `<button class="btn primary t-listen" data-say-q="${i}">🔊 ${tr("Nghe", "Listen")}</button>`}</div>${optsHTML(q, i, a, mode)}`;
  } else if (q.k === "fill") {
    const [pre, post] = q.q.split("___");
    const inp = mode === "do" ? `<input type="text" class="t-in" data-i="${i}" value="${esc(a || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(8, q.ans[0].length + 2)}">`
      : mode === "print" ? `<span class="t-line" style="min-width:${Math.max(70, q.ans[0].length * 9)}px"></span>` : `<span class="t-user">${esc(a || "—")}</span>`;
    body = `<div class="t-q">${esc(pre)}${inp}${esc(post)} ${sayBtn}</div>${hint}`;
  } else if (q.k === "error") {
    body = `<div class="t-q t-err">${q.segs.map((s, j) => `<span class="t-seg"><u>${esc(s)}</u><sub>${"ABCD"[j]}</sub></span>`).join(" ")}${esc(q.end)}</div>${optsHTML(q, i, a, mode)}
      ${mode === "print" ? `<div class="t-fixline">${tr("Sửa", "Correction")}: <span class="t-line" style="min-width:120px"></span></div>` : ""}`;
  } else if (q.k === "order") {
    if (mode === "print") body = `${pic}${q.hint ? `<div class="t-hint">${esc(q.hint)}</div>` : ""}<div class="t-q">${q.tiles.map(esc).join(" / ")}</div><div class="t-fixline">→ <span class="t-line full"></span></div>`;
    else if (mode === "do") {
      const chosen = a || [];
      body = `${pic}${hint}<div class="t-built" data-i="${i}">${chosen.length ? chosen.map(k => `<button class="t-tile in" data-i="${i}" data-k="${k}">${esc(q.tiles[k])}</button>`).join("") : `<span class="muted">${tr("Chạm các từ bên dưới theo thứ tự", "Tap the words below in order")}</span>`}</div>
        <div class="t-pool">${q.tiles.map((w, k) => chosen.includes(k) ? "" : `<button class="t-tile" data-i="${i}" data-k="${k}">${esc(w)}</button>`).join("")}</div>`;
    } else body = `${pic}${q.hint ? `<div class="t-hint">💬 ${esc(q.hint)}</div>` : ""}<div class="t-q muted">${q.tiles.map(esc).join(" / ")}</div>`;
  } else if (q.k === "rewrite") {
    body = `<div class="muted" style="font-size:13px">${esc(T2(q.instr))}</div><div class="t-q">${esc(q.src)} ${sayBtn}</div>
      ${mode === "do" ? `<input type="text" class="t-in t-wide" data-i="${i}" value="${esc(a || "")}" placeholder="${tr("Viết câu của bạn…", "Write your sentence…")}" autocomplete="off" autocapitalize="sentences" spellcheck="false">`
      : mode === "print" ? `<div class="t-fixline">→ <span class="t-line full"></span></div>` : ""}`;
  }
  const review = mode === "review" ? reviewHTML(q, i, t) : "";
  const status = mode === "review" ? `<span class="t-mark ${t.res[i].ok ? "ok" : "no"}">${t.res[i].ok ? "✔" : "✘"}</span>` : "";
  return `<div class="t-item ${mode === "review" ? (t.res[i].ok ? "is-ok" : "is-no") : ""}" id="tq${i}">${n}${status}<div class="t-body">${body}${review}</div></div>`;
}
function optsHTML(q, i, a, mode) {
  const L = "ABCD";
  if (mode === "print") {
    if (q.k === "error") return "";
    return `<div class="t-popts">${q.opts.map((o, j) => `<span>${L[j]}. ${q.k === "listen" ? picHTML({ pic: q.pics[o] }, "sm") : esc(o)}</span>`).join("")}</div>`;
  }
  return `<div class="t-opts ${q.k === "listen" ? "pics" : ""}">${q.opts.map((o, j) => {
    let cls = "";
    if (mode === "do" && a === o) cls = "sel";
    if (mode === "review") { if (o === q.ans) cls = "correct"; else if (a === o) cls = "wrong"; }
    const label = q.k === "listen" ? picHTML({ pic: q.pics[o] }, "md") : `${L[j]}. ${esc(o)}`;
    return `<button class="btn option t-opt ${cls}" data-i="${i}" data-o="${esc(o)}" ${mode === "review" ? "disabled" : ""}>${label}</button>`;
  }).join("")}</div>`;
}
function bindTest() {
  const t = tst;
  document.querySelectorAll(".t-opt").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    t.ans[i] = b.dataset.o;
    b.parentElement.querySelectorAll(".t-opt").forEach(x => x.classList.toggle("sel", x === b));
    if (t.qs[i].k === "listen" || t.level === 1) speak(b.dataset.o);
    save(); updateCount();
  });
  document.querySelectorAll(".t-in").forEach(inp => inp.oninput = () => { t.ans[+inp.dataset.i] = inp.value; save(); updateCount(); });
  document.querySelectorAll(".t-tile").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, k = +b.dataset.k;
    const cur = t.ans[i] || [];
    t.ans[i] = b.classList.contains("in") ? cur.filter(x => x !== k) : [...cur, k];
    save();
    const el = $("#tq" + i);
    el.outerHTML = qHTML(t.qs[i], i, "do", t);
    bindTest(); updateCount();
  });
  bindSay(t);
}
function bindSay(t) {
  document.querySelectorAll("[data-say-q]").forEach(b => b.onclick = () => {
    const q = t.qs[+b.dataset.sayQ];
    speak(q.say || (q.q || q.src || "").replace(/\s*\([^)]*\)\s*/g, " ").replace("___", "…"), 0.85);
  });
}
const answered = (q, a) => (q.k === "order" ? a && a.length : a && String(a).trim());
function updateCount() {
  const n = tst.qs.filter((q, i) => answered(q, tst.ans[i])).length;
  if ($("#tCount")) $("#tCount").textContent = `${tr("Đã làm", "Answered")} ${n}/${tst.qs.length}`;
}
function userText(q, a) {
  if (q.k === "order") return a && a.length ? a.map(k => q.tiles[k]).join(" ") + q.end : "";
  return a || "";
}
function gradeQ(q, a) {
  if (CHOICE.has(q.k)) return { ok: a === q.ans, empty: !a };
  const u = userText(q, a);
  if (!u.trim()) return { ok: false, empty: true };
  const r = compareStruct(u, q.ans, q.roles);
  return { ok: r.ok, r };
}
function submitTest() {
  const t = tst;
  const left = t.qs.filter((q, i) => !answered(q, t.ans[i])).length;
  if (left && !confirm(tr(`Còn ${left} câu chưa làm. Vẫn nộp bài?`, `${left} questions are unanswered. Submit anyway?`))) return;
  t.res = t.qs.map((q, i) => gradeQ(q, t.ans[i]));
  t.score = t.res.filter(r => r.ok).length;
  t.done = true; t.finished = Date.now();
  state.stats.answered += t.qs.length; state.stats.correct += t.score;
  state.stars = (state.stars || 0) + t.score;
  markStudied(); save();
  t.score / t.qs.length >= 0.5 ? ding() : buzz();
  showResults();
}

/* ---------- Kết quả, đáp án & giải thích ---------- */
function showResults() {
  const t = tst;
  if (!t.res) t.res = t.qs.map((q, i) => gradeQ(q, t.ans[i]));
  const pct = Math.round(t.score / t.qs.length * 100);
  const skills = {};
  t.qs.forEach((q, i) => { const k = T2(q.skill); skills[k] = skills[k] || [0, 0]; skills[k][1]++; if (t.res[i].ok) skills[k][0]++; });
  const msg = pct >= 90 ? tr("Xuất sắc! 🏆", "Outstanding! 🏆") : pct >= 70 ? tr("Rất tốt! 🌟", "Very good! 🌟") : pct >= 50 ? tr("Khá! Xem lại các câu sai bên dưới nhé 💪", "Not bad! Review the mistakes below 💪") : tr("Cần ôn thêm — đọc kỹ phần giải thích rồi làm đề mới nhé 📖", "Needs more practice — read the explanations, then try a new test 📖");
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <button class="btn icon" id="tBack">← ${tr("Kiểm tra", "Tests")}</button>
      <span class="muted">${tr("Mã đề", "Test")} <b>${esc(t.code)}</b></span>
    </div>
    <div class="card" style="text-align:center">
      <div class="result-big">${t.score}/${t.qs.length}</div>
      <div style="font-size:18px;font-weight:700">${pct}% · ${tr("Điểm hệ 10", "Out of 10")}: ${(t.score / t.qs.length * 10).toFixed(1).replace(".0", "")}</div>
      <p>${msg}</p>
      <div class="row" style="justify-content:center">
        <button class="btn" id="tRetry">↻ ${tr("Làm lại đề này", "Retry this test")}</button>
        <button class="btn primary" id="tNew">＋ ${tr("Làm đề mới", "New test")}</button>
        <button class="btn" id="tPrintR">🖨 ${tr("In đề + đáp án", "Print test + answers")}</button>
      </div>
    </div>
    <h2>${tr("Kết quả theo kỹ năng", "Results by skill")}</h2>
    <div class="card t-skills">${Object.entries(skills).map(([k, [ok, n]]) => `
      <div class="t-skill"><span>${esc(k)}</span><div class="progress"><div style="width:${ok / n * 100}%;background:${ok === n ? "var(--good)" : ok / n >= 0.5 ? "var(--warn)" : "var(--bad)"}"></div></div><b>${ok}/${n}</b></div>`).join("")}
    </div>
    <h2>${tr("Đáp án & giải thích", "Answers & explanations")}</h2>
    <div class="chips"><button class="chip active" data-f="all">${tr("Tất cả", "All")}</button><button class="chip" data-f="no">✘ ${tr("Câu sai", "Wrong")} (${t.qs.length - t.score})</button><button class="chip" data-f="ok">✔ ${tr("Câu đúng", "Correct")} (${t.score})</button></div>
    <div class="t-paper t-l${t.level}" id="tReview">${sectionsHTML(t, "review")}</div>
  `);
  $("#tBack").onclick = () => testsView();
  $("#tRetry").onclick = () => { t.ans = t.qs.map(() => null); t.done = false; t.res = null; save(); renderTest(); window.scrollTo(0, 0); };
  $("#tNew").onclick = () => { tst = newTest(t.level, t.qs.length, false); renderTest(); window.scrollTo(0, 0); };
  $("#tPrintR").onclick = () => printTest(t, true);
  document.querySelectorAll("[data-f]").forEach(c => c.onclick = () => {
    document.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("active", x === c));
    document.querySelectorAll("#tReview .t-item").forEach(el => el.hidden = c.dataset.f === "ok" ? el.classList.contains("is-no") : c.dataset.f === "no" ? el.classList.contains("is-ok") : false);
  });
  bindSay(t);
  document.querySelectorAll("[data-say-full]").forEach(b => b.onclick = () => speak(b.dataset.sayFull, 0.85));
}
function reviewHTML(q, i, t) {
  const res = t.res[i], a = t.ans[i];
  let html = "";
  if (CHOICE.has(q.k)) {
    if (res.empty) html += `<div class="g-box no">✘ ${tr("Chưa trả lời", "Not answered")}</div>`;
    if (q.k === "error") html += `<div class="t-ansline">✔ ${tr("Sửa", "Fix")}: <b>${esc(q.segs["ABCD".indexOf(q.ans)])}</b> → <b class="g-fixt">${esc(q.fix)}</b></div>`;
  } else {
    const u = userText(q, a);
    if (res.empty) html += `<div class="g-box no">✘ ${tr("Chưa trả lời", "Not answered")} — ${tr("đáp án", "answer")}: <b>${esc(q.ans[0])}</b></div>`;
    else if (q.k === "fill") {
      html += res.ok ? `<div class="g-box ok">✔ ${tr("Đúng", "Correct")}: <b>${esc(u)}</b></div>`
        : `<div class="g-box no"><div><b>✘ ${tr("Bạn điền", "You wrote")}:</b> <span class="g-line">${res.r.html}</span></div><ul class="g-notes">${res.r.notes.map(n => `<li>${esc(T2(n))}</li>`).join("")}</ul><div>✔ <b>${tr("Đáp án", "Answer")}:</b> ${esc(q.ans[0])}${q.ans.length > 1 ? ` <span class="muted">(${tr("hoặc", "or")} ${q.ans.slice(1).map(esc).join(", ")})</span>` : ""}</div></div>`;
    } else html += `<div class="t-ansline">${tr("Bạn viết", "You wrote")}: <i>${esc(u)}</i></div>` + structFeedbackHTML(res.r, { answer: q.ans[0], st: q.st });
  }
  if (q.full && q.k !== "rewrite" && q.k !== "order") html += `<div class="t-ansline">📗 ${esc(q.full)} <button class="btn icon" data-say-full="${esc(q.full)}" style="min-height:26px;padding:0 8px">🔊</button></div>`;
  else if (q.full) html += `<div class="t-ansline"><button class="btn icon" data-say-full="${esc(q.full)}" style="min-height:26px;padding:0 8px">🔊 ${tr("Nghe câu đúng", "Hear the answer")}</button></div>`;
  html += `<div class="t-ex">💡 ${esc(T2(q.ex))}${q.st && q.k !== "rewrite" && q.k !== "order" ? ` <code>${esc(q.st)}</code>` : ""}</div>`;
  return html;
}

/* ---------- Đề để in ---------- */
function testSheetView(t) {
  render(`
    <div class="row" style="justify-content:space-between;margin-bottom:8px">
      <button class="btn icon" id="tBack">← ${tr("Kiểm tra", "Tests")}</button>
      <span class="muted">${tr("Mã đề", "Test")} <b>${esc(t.code)}</b></span>
    </div>
    <h1>🖨 ${tr("Đề để in", "Printable test")} — ${T2(T_LV[t.level].name)}</h1>
    <p class="sub">${tr("Bấm “In” để in ra giấy hoặc lưu thành PDF. Đáp án và giải thích nằm ở trang riêng phía sau. Đề này được lưu lại trong “Đề đã tạo” để xem đáp án bất cứ lúc nào.", "Tap “Print” to print or save as PDF. Answers and explanations are on a separate page at the end. This test is saved under “Your tests” so you can see the answers any time.")}</p>
    <div class="row">
      <button class="btn primary" id="pAll">🖨 ${tr("In đề + đáp án", "Print test + answers")}</button>
      <button class="btn" id="pQ">🖨 ${tr("Chỉ in đề", "Print test only")}</button>
      <button class="btn" id="pK">🖨 ${tr("Chỉ in đáp án", "Print answers only")}</button>
      <button class="btn" id="pDo">✏️ ${tr("Làm trên máy", "Do it on screen")}</button>
    </div>
    <div class="card t-preview">${printHTML(t, state.testPrintKey !== false, true)}</div>
  `);
  $("#tBack").onclick = () => testsView();
  $("#pAll").onclick = () => printTest(t, true);
  $("#pQ").onclick = () => printTest(t, false);
  $("#pK").onclick = () => printTest(t, true, true);
  $("#pDo").onclick = () => { t.printed = false; save(); renderTest(); window.scrollTo(0, 0); };
}
function printHTML(t, withKey, withQs = true, keyOnly = false) {
  const lvName = `${T2(T_LV[t.level].name)} (${T2(T_LV[t.level].age)})`;
  const head = `<div class="p-head">
      <div class="p-title">${tr("BÀI KIỂM TRA TIẾNG ANH", "ENGLISH TEST")}</div>
      <div>${tr("Cấp độ", "Level")}: ${esc(lvName)} · ${tr("Mã đề", "Test code")}: <b>${esc(t.code)}</b> · ${t.qs.length} ${tr("câu", "questions")}</div>
      <div class="p-info"><span>${tr("Họ và tên", "Name")}: ……………………………………</span><span>${tr("Lớp", "Class")}: ………</span><span>${tr("Điểm", "Score")}: ……… / ${t.qs.length}</span></div>
    </div>`;
  const qs = keyOnly ? "" : `${head}<div class="t-paper p-paper t-l${t.level}">${sectionsHTML(t, "print")}</div>`;
  const key = withKey ? `<div class="${keyOnly ? "" : "p-break"}">
      <div class="p-title">${tr("ĐÁP ÁN & GIẢI THÍCH", "ANSWERS & EXPLANATIONS")} — ${tr("Mã đề", "Test code")} ${esc(t.code)}</div>
      <ol class="p-key">${t.qs.map(q => `<li><b>${esc(keyAnswer(q))}</b>${q.k === "listen" ? ` — ${tr("từ cần đọc", "word to read aloud")}: “${esc(q.say)}”` : ""}<div class="p-ex">${esc(T2(q.ex))}${q.st ? ` [${esc(q.st)}]` : ""}</div></li>`).join("")}</ol>
    </div>` : "";
  return qs + key;
}
function keyAnswer(q) {
  if (q.k === "error") return `${q.ans} — ${q.segs["ABCD".indexOf(q.ans)]} → ${q.fix}`;
  if (CHOICE.has(q.k)) return `${"ABCD"[q.opts.indexOf(q.ans)]}. ${q.ans}`;
  return q.ans.length > 1 ? `${q.ans[0]} (${tr("hoặc", "or")} ${q.ans.slice(1).join(" / ")})` : q.ans[0];
}
function printTest(t, withKey, keyOnly = false) {
  let el = $("#printArea");
  if (!el) { el = document.createElement("div"); el.id = "printArea"; document.body.appendChild(el); }
  el.innerHTML = printHTML(t, withKey, true, keyOnly);
  document.body.classList.add("printing");
  const done = () => { document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  setTimeout(() => window.print(), 50);
}
