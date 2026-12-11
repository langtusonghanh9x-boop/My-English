/* =========================================================
   TỪ ĐIỂN — tra mọi từ Anh ↔ Việt (cần mạng)
   Nguồn: dictionaryapi.dev (phiên âm, audio, định nghĩa, ví dụ),
          Google Translate (nghĩa tiếng Việt), Datamuse (gợi ý khi gõ)
   ========================================================= */

const POS_VI = {
  noun: "danh từ", verb: "động từ", adjective: "tính từ", adverb: "trạng từ",
  preposition: "giới từ", pronoun: "đại từ", conjunction: "liên từ",
  interjection: "thán từ", abbreviation: "viết tắt", phrase: "cụm từ",
  article: "mạo từ", determiner: "từ hạn định", "auxiliary verb": "trợ động từ",
  prefix: "tiền tố", suffix: "hậu tố", numeral: "số từ"
};
const posVi = p => (uiLang === "en" ? p : POS_VI[(p || "").toLowerCase()] || p);
const lookupCache = new Map();
let dictQuery = "", dictSugTimer = null;

async function gtx(text, sl, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=bd&q=${encodeURIComponent(text)}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("translate " + r.status);
  const j = await r.json();
  return {
    text: (j[0] || []).map(x => x[0]).join(""),
    detected: j[2],
    // [{pos, terms:[...], entries:[[word, [nghĩa ngược], ...]]}]
    groups: (j[1] || []).map(g => ({ pos: g[0], terms: g[1] || [], entries: g[2] || [] }))
  };
}
async function englishEntry(word) {
  const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
  if (!r.ok) return null;
  const j = await r.json();
  return Array.isArray(j) ? j : null;
}

async function lookup(raw) {
  const q = raw.trim();
  const key = q.toLowerCase();
  if (lookupCache.has(key)) return lookupCache.get(key);

  let tr = await gtx(q, "auto", "vi");
  let result;
  if (tr.detected === "vi") {
    // Việt → Anh
    const en = await gtx(q, "vi", "en");
    result = { dir: "vi", query: q, text: en.text, groups: en.groups };
  } else {
    const isWord = q.split(/\s+/).length <= 3;
    const entries = isWord ? await englishEntry(key).catch(() => null) : null;
    result = { dir: "en", query: q, text: tr.text, groups: tr.groups, entries };
  }
  lookupCache.set(key, result);
  return result;
}

function addHistory(q) {
  state.history = [q, ...(state.history || []).filter(h => h.toLowerCase() !== q.toLowerCase())].slice(0, 20);
  save();
}

function dictView() {
  render(`
    <h1>${tr("Tra từ điển", "Dictionary")}</h1>
    <p class="sub">${tr("Tra mọi từ Anh → Việt hoặc gõ tiếng Việt để tìm từ tiếng Anh.", "Look up any English word, or type Vietnamese to find the English word.")}</p>
    <form id="dictForm" class="row" autocomplete="off">
      <input type="text" id="dictInput" list="dictSug" placeholder="${tr("Nhập từ, ví dụ: beautiful, con mèo...", "Type a word, e.g. beautiful, con mèo...")}" value="${esc(dictQuery)}"
             autocapitalize="off" spellcheck="false" style="flex:1;width:auto" enterkeyhint="search">
      <datalist id="dictSug"></datalist>
      <button class="btn primary" type="submit">${tr("Tra", "Search")}</button>
    </form>
    <div id="dictOut" style="margin-top:16px"></div>
  `);
  const input = $("#dictInput");
  $("#dictForm").onsubmit = e => { e.preventDefault(); doLookup(input.value); input.blur(); };
  input.oninput = () => {
    clearTimeout(dictSugTimer);
    const v = input.value.trim();
    if (v.length < 2 || /[^\x00-\x7F]/.test(v)) return;
    dictSugTimer = setTimeout(() => {
      fetch(`https://api.datamuse.com/sug?s=${encodeURIComponent(v)}&max=8`)
        .then(r => r.json())
        .then(list => { $("#dictSug") && ($("#dictSug").innerHTML = list.map(s => `<option value="${esc(s.word)}">`).join("")); })
        .catch(() => {});
    }, 200);
  };
  if (dictQuery) doLookup(dictQuery); else showHistory();
  if (matchMedia("(min-width: 900px)").matches) input.focus();
}

function showHistory() {
  const h = state.history || [];
  $("#dictOut").innerHTML = h.length ? `
    <div class="row" style="justify-content:space-between"><b>${tr("Đã tra gần đây", "Recent searches")}</b><button class="btn icon" id="clearHist">${tr("Xoá", "Clear")}</button></div>
    <div class="chips" style="flex-wrap:wrap;margin-top:10px">${h.map(w => `<button class="chip" data-q="${esc(w)}">${esc(w)}</button>`).join("")}</div>`
    : `<div class="card empty"><div class="ic">📖</div><p class="muted">${tr("Gõ một từ bất kỳ để xem nghĩa, phiên âm, cách đọc và ví dụ.", "Type any word to see its meaning, IPA, pronunciation and examples.")}</p></div>`;
  bindQueryLinks();
  if ($("#clearHist")) $("#clearHist").onclick = () => { state.history = []; save(); showHistory(); };
}

function bindQueryLinks() {
  document.querySelectorAll("#dictOut [data-q]").forEach(b => b.onclick = () => {
    $("#dictInput").value = b.dataset.q;
    doLookup(b.dataset.q);
    window.scrollTo(0, 0);
  });
}

async function doLookup(q) {
  q = q.trim();
  if (!q) return;
  dictQuery = q;
  const out = $("#dictOut");
  if (!navigator.onLine) {
    const local = allWords().filter(w => w.en.toLowerCase().includes(q.toLowerCase()) || w.vi.toLowerCase().includes(q.toLowerCase()));
    out.innerHTML = `<div class="feedback no">${tr("Bạn đang offline — chỉ tìm được trong bộ từ đã có.", "You are offline — searching saved words only.")}</div>` +
      (local.length ? local.slice(0, 10).map(w => `<div class="card word-item" style="margin-top:8px"><div class="grow"><div class="en">${esc(w.en)}</div><div class="vi">${esc(w.vi)}</div></div></div>`).join("") : "");
    return;
  }
  out.innerHTML = `<div class="card empty muted">${tr("Đang tra", "Looking up")} “${esc(q)}”…</div>`;
  try {
    const res = await lookup(q);
    if (dictQuery !== q) return; // người dùng đã tra từ khác
    addHistory(q);
    out.innerHTML = res.dir === "vi" ? renderViEn(res) : renderEnVi(res);
    bindResult(res);
  } catch (e) {
    out.innerHTML = `<div class="feedback no">${tr("Không tra được lúc này. Kiểm tra kết nối mạng rồi thử lại.", "Couldn't look that up. Check your connection and try again.")}</div>`;
  }
}

function renderViEn(res) {
  const words = [];
  res.groups.forEach(g => g.entries.forEach(e => words.push({ en: e[0], pos: g.pos, back: e[1] || [] })));
  return `
    <div class="card">
      <div class="muted">${tr("Tiếng Việt", "Vietnamese")}</div>
      <div class="q-word" style="text-align:left">${esc(res.query)}</div>
      <div class="row"><span class="mean" style="font-size:22px;font-weight:700;color:var(--primary)">${esc(res.text)}</span>
        <button class="btn icon" data-say="${esc(res.text)}">🔊</button></div>
    </div>
    ${words.length ? `<h2>${tr("Các từ tiếng Anh tương ứng", "Matching English words")}</h2><div class="word-list">${words.slice(0, 15).map(w => `
      <button class="card word-item" data-q="${esc(w.en)}" style="text-align:left;cursor:pointer">
        <div class="grow"><div class="en">${esc(w.en)} <span class="muted" style="font-weight:400;font-size:13px">${esc(posVi(w.pos))}</span></div>
        <div class="vi">${esc(w.back.slice(0, 4).join(", "))}</div></div><span class="muted">›</span>
      </button>`).join("")}</div>` : ""}`;
}

function renderEnVi(res) {
  const e = res.entries && res.entries[0];
  const word = e ? e.word : res.query;
  const phon = e ? (e.phonetic || (e.phonetics.find(p => p.text) || {}).text || "") : "";
  const audioList = [];
  (res.entries || []).forEach(en => en.phonetics.forEach(p => {
    if (!p.audio || audioList.some(a => a.url === p.audio)) return;
    const accent = /-uk\.mp3$/.test(p.audio) ? tr("Anh-Anh", "UK") : /-us\.mp3$/.test(p.audio) ? tr("Anh-Mỹ", "US") : /-au\.mp3$/.test(p.audio) ? tr("Anh-Úc", "AU") : tr("Bản ghi", "Audio");
    audioList.push({ url: p.audio, accent, text: p.text });
  }));

  // Gộp định nghĩa theo từ loại
  const meanings = {};
  (res.entries || []).forEach(en => en.meanings.forEach(m => {
    const k = m.partOfSpeech;
    meanings[k] = meanings[k] || { defs: [], syn: new Set(), ant: new Set() };
    m.definitions.forEach(d => meanings[k].defs.push(d));
    (m.synonyms || []).forEach(s => meanings[k].syn.add(s));
    (m.antonyms || []).forEach(s => meanings[k].ant.add(s));
    m.definitions.forEach(d => { (d.synonyms || []).forEach(s => meanings[k].syn.add(s)); (d.antonyms || []).forEach(s => meanings[k].ant.add(s)); });
  }));

  const exists = allWords().some(w => w.id === word.toLowerCase());
  const linkList = arr => arr.slice(0, 10).map(s => `<button class="chip" data-q="${esc(s)}">${esc(s)}</button>`).join("");

  return `
    <div class="card">
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div>
          <div class="q-word" style="text-align:left;margin:0">${esc(word)}</div>
          <div class="ipa">${esc(phon)}</div>
        </div>
        <button class="btn ${exists ? "" : "good"}" id="addWord" ${exists ? "disabled" : ""}>${exists ? "✔ " + tr("Đã có trong bộ từ", "Already in your list") : "＋ " + tr("Thêm vào bộ học", "Add to my words")}</button>
      </div>
      <div class="row" style="margin:12px 0">
        ${audioList.map((a, i) => `<button class="btn icon" data-audio="${i}">🔊 ${a.accent}</button>`).join("")}
        <button class="btn icon" data-say="${esc(word)}">🔊 ${tr("Giọng máy", "Device voice")}</button>
        <button class="btn icon" data-sayslow="${esc(word)}">🐢 ${tr("Chậm", "Slow")}</button>
      </div>
      <div style="font-size:22px;font-weight:700;color:var(--primary)">${esc(res.text)}</div>
      <button class="btn icon" id="dictPhotos" style="margin-top:12px">📷 ${tr("Xem ảnh minh họa", "Show photos")}</button>
      <div id="dictPhotoBox"></div>
    </div>

    ${res.groups.length ? `<h2>${tr("Nghĩa tiếng Việt", "Vietnamese meanings")}</h2>
      <div class="card">${res.groups.map(g => `
        <div style="margin-bottom:10px"><b>${esc(posVi(g.pos))}</b>
          <div class="muted">${esc(g.terms.slice(0, 12).join(", "))}</div></div>`).join("")}
      </div>` : ""}

    ${Object.keys(meanings).length ? `<h2>${tr("Định nghĩa & ví dụ", "Definitions & examples")}</h2>
      ${Object.entries(meanings).map(([pos, m], gi) => `
        <div class="card" style="margin-bottom:10px">
          <b>${esc(pos)}</b>${uiLang === "en" ? "" : ` <span class="muted">(${esc(posVi(pos))})</span>`}
          <ol style="margin:8px 0 0;padding-left:22px">
            ${m.defs.slice(0, 4).map((d, di) => `<li style="margin-bottom:8px">
              ${esc(d.definition)}
              <button class="btn icon" data-trdef="${gi}-${di}" style="min-height:28px;padding:2px 8px;font-size:12px">${tr("Dịch", "Translate")}</button>
              <div class="muted" id="trdef-${gi}-${di}" style="font-size:14px"></div>
              ${d.example ? `<div class="ex" style="font-style:italic;color:var(--muted)">“${esc(d.example)}” <button class="btn icon" data-say="${esc(d.example)}" style="min-height:28px;padding:2px 8px">🔊</button></div>` : ""}
            </li>`).join("")}
          </ol>
          ${m.syn.size ? `<div style="margin-top:6px"><span class="muted">${tr("Đồng nghĩa", "Synonyms")}:</span><div class="chips" style="flex-wrap:wrap;margin:6px 0 0">${linkList([...m.syn])}</div></div>` : ""}
          ${m.ant.size ? `<div style="margin-top:6px"><span class="muted">${tr("Trái nghĩa", "Antonyms")}:</span><div class="chips" style="flex-wrap:wrap;margin:6px 0 0">${linkList([...m.ant])}</div></div>` : ""}
        </div>`).join("")}` : (res.entries ? "" : `<p class="muted">${tr("Không có định nghĩa tiếng Anh chi tiết cho mục này.", "No detailed English definition for this entry.")}</p>`)}
  `;
}

function bindResult(res) {
  bindQueryLinks();
  document.querySelectorAll("#dictOut [data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
  document.querySelectorAll("#dictOut [data-sayslow]").forEach(b => b.onclick = () => speak(b.dataset.sayslow, 0.55));
  if (res.dir !== "en") return;

  const audioList = [];
  (res.entries || []).forEach(en => en.phonetics.forEach(p => { if (p.audio && !audioList.includes(p.audio)) audioList.push(p.audio); }));
  document.querySelectorAll("#dictOut [data-audio]").forEach(b => b.onclick = () => {
    new Audio(audioList[+b.dataset.audio]).play().catch(() => toast(tr("Không phát được audio", "Could not play audio")));
  });

  const defs = [];
  const seen = {};
  (res.entries || []).forEach(en => en.meanings.forEach(m => {
    seen[m.partOfSpeech] = seen[m.partOfSpeech] || [];
    m.definitions.forEach(d => seen[m.partOfSpeech].push(d));
  }));
  Object.values(seen).forEach(list => defs.push(list));
  document.querySelectorAll("#dictOut [data-trdef]").forEach(b => b.onclick = async () => {
    const [gi, di] = b.dataset.trdef.split("-").map(Number);
    const d = defs[gi][di];
    b.disabled = true;
    const word = (res.entries && res.entries[0]?.word) || res.query;
    const box = $(`#trdef-${gi}-${di}`);
    // Có AI: dịch sát nghĩa theo ngữ cảnh từ đang tra; không có: Google Dịch
    if (aiTransOn()) {
      box.textContent = "✨ " + tr("AI đang dịch…", "AI is translating…");
      try {
        const opt = { situation: `An English dictionary entry for the word "${word}". Translate so a Vietnamese learner understands this exact sense of the word.`, tone: "natural" };
        const def = await aiTranslate(d.definition, "en", "vi", opt);
        const ex = d.example ? await aiTranslate(d.example, "en", "vi", opt) : "";
        box.textContent = "→ " + def + (ex ? ` · ${tr("Ví dụ", "Example")}: ` + ex : "") + "  ✨";
        b.remove();
        return;
      } catch (e) { toast(e.message + tr(" — dùng Google Dịch", " — using Google Translate")); }
    }
    try {
      const t = await gtx(d.definition + (d.example ? "\n" + d.example : ""), "en", "vi");
      box.textContent = "→ " + t.text.replace("\n", ` · ${tr("Ví dụ", "Example")}: `);
      b.remove();
    } catch (e) { b.disabled = false; box.textContent = ""; toast(tr("Không dịch được", "Could not translate")); }
  });

  let photo = null;
  if ($("#dictPhotos")) $("#dictPhotos").onclick = async () => {
    $("#dictPhotos").remove();
    const photos = await loadPhotos((res.entries && res.entries[0]?.word) || res.query, $("#dictPhotoBox"));
    photo = photos[0] ? photos[0].src : null;
  };

  const add = $("#addWord");
  if (add && !add.disabled) add.onclick = () => {
    const e = res.entries && res.entries[0];
    const word = e ? e.word : res.query;
    const ipa = e ? (e.phonetic || (e.phonetics.find(p => p.text) || {}).text || "") : "";
    let ex = "";
    (res.entries || []).some(en => en.meanings.some(m => m.definitions.some(d => d.example && (ex = d.example))));
    const vi = [res.text, ...(res.groups[0]?.terms || []).filter(t => t.toLowerCase() !== res.text.toLowerCase()).slice(0, 2)].join(", ");
    // Nếu đã xem ảnh thì lưu kèm ảnh đầu tiên → từ xuất hiện trong "Học qua hình"
    state.custom.push(photo ? { en: word, vi, ex, ipa, img: photo } : { en: word, vi, ex, ipa });
    save();
    add.disabled = true; add.classList.remove("good"); add.textContent = "✔ " + tr("Đã thêm vào bộ học", "Added to my words");
    toast(tr(`Đã thêm “${word}” — học trong Thẻ nhớ › Của tôi`, `Added “${word}” — study it in Flashcards › My words`));
  };
}
