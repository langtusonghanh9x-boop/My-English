/* =========================================================
   CHẤM CẤU TRÚC CÂU
   - compareStruct: so câu người học với đáp án theo từng từ, chỉ ra từ sai / thiếu / thừa /
     sai vị trí, giải thích vì sao và gợi ý sửa.
   - grammarIssues: tìm lỗi ngữ pháp thường gặp trong câu tự do (dùng cho bài Giao tiếp).
   ========================================================= */

const E = (vi, en) => ({ vi, en });          // chữ song ngữ
const T2 = e => (e ? tr(e.vi, e.en) : "");

/* ---------- Tách từ ---------- */
const CONTR = {
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not", "aren't": "are not",
  "wasn't": "was not", "weren't": "were not", "can't": "cannot", "won't": "will not", "haven't": "have not",
  "hasn't": "has not", "shouldn't": "should not", "couldn't": "could not", "wouldn't": "would not",
  "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "it's": "it is", "he's": "he is",
  "she's": "she is", "that's": "that is", "there's": "there is", "what's": "what is", "where's": "where is",
  "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will", "he'll": "he will", "she'll": "she will",
  "i've": "i have", "we've": "we have", "they've": "they have", "you've": "you have", "let's": "let us"
};
// raw = true → trả về cả chữ gốc (giữ hoa/thường) để hiển thị
function gWords(s, raw = false) {
  const out = [];
  String(s).replace(/[’‘]/g, "'").replace(/[^A-Za-z0-9':\- ]+/g, " ").split(/\s+/).forEach(r => {
    r = r.replace(/^[-']+|[-']+$/g, "");
    if (!r) return;
    const w = r.toLowerCase();
    if (CONTR[w]) CONTR[w].split(" ").forEach((x, i) => out.push({ w: x, r: i === 0 && /^[A-Z]/.test(r) ? x[0].toUpperCase() + x.slice(1) : x }));
    else out.push({ w, r });
  });
  for (let i = 0; i < out.length - 1; i++) if (out[i].w === "can" && out[i + 1].w === "not") out.splice(i, 2, { w: "cannot", r: out[i].r[0] + "annot" });
  return raw ? out : out.map(x => x.w);
}

/* ---------- Từ điển dạng từ ---------- */
const FORM = {};   // dạng động từ → { b: nguyên mẫu, k: b|s|p|pp|ing, irr }
const addVerb = (b, s, p, pp, ing, irr) => {
  const set = (w, k) => { if (!FORM[w]) FORM[w] = { b, k, irr, forms: { b, s, p, pp, ing } }; };
  set(b, "b"); set(s, "s"); set(p, "p"); set(pp, "pp"); set(ing, "ing");
};
G_VERBS.forEach(v => addVerb(v.b, v.s, v.p, v.pp, v.ing, v.irr));
G_EXTRA_VERBS.forEach(([b, s, p, pp, ing]) => addVerb(b, s, p, pp, ing, !/ed$/.test(p)));
const NOUNF = {};  // số ít/số nhiều → { sg, pl }
G_NOUNS.forEach(([sg, pl]) => { NOUNF[sg] = { sg, pl, k: "sg" }; if (pl !== sg) NOUNF[pl] = { sg, pl, k: "pl" }; });
const ADJF = {};
G_ADJ.forEach(([a, c, s, , t]) => { ADJF[a] = { a, c, s, t, k: "a" }; ADJF[c.split(" ").pop() === a ? "_" + c : c] = { a, c, s, t, k: "c" }; ADJF[s.split(" ").pop() === a ? "_" + s : s] = { a, c, s, t, k: "s" }; });
const BE = new Set(["am", "is", "are", "was", "were", "be", "been"]);
const DO = new Set(["do", "does", "did"]);
const HAVE = new Set(["have", "has", "had"]);
const MODAL = new Set(["can", "cannot", "could", "will", "would", "shall", "should", "must", "may", "might"]);
const PRON_GROUPS = [["i", "me", "my", "mine"], ["he", "him", "his"], ["she", "her", "hers"], ["we", "us", "our", "ours"], ["they", "them", "their", "theirs"], ["you", "your", "yours"], ["it", "its"]];
const PRON_ALL = new Set(PRON_GROUPS.flat());
const PREP_T = new Set(["in", "on", "at"]);
const DEMO = new Set(["this", "that", "these", "those"]);

const ROLE = {
  S: E("chủ ngữ", "subject"), V: E("động từ", "verb"), Aux: E("trợ động từ", "auxiliary"), Be: E("động từ to be", "verb to be"),
  Neg: E("phủ định", "negative"), M: E("động từ khiếm khuyết", "modal verb"), O: E("tân ngữ", "object"), C: E("bổ ngữ", "complement"),
  T: E("trạng ngữ thời gian", "time phrase"), P: E("giới từ", "preposition"), Det: E("mạo từ / từ hạn định", "article / determiner"),
  N: E("danh từ", "noun"), Adj: E("tính từ", "adjective"), Q: E("từ để hỏi", "question word"), Than: E("than (so sánh)", "than (comparison)"),
  By: E("by + người thực hiện", "by + doer"), If: E("mệnh đề if", "if-clause"), X: E("thành phần khác", "other part")
};

/* ---------- Giải thích vì sao một từ sai ---------- */
function diagnose(u, t) {
  const fu = FORM[u], ft = FORM[t];
  if (fu && ft && fu.b === ft.b) {
    const f = ft.forms;
    switch (ft.k) {
      case "s": return E(`“${t}”: chủ ngữ ngôi 3 số ít (he, she, it, một người/vật) ở thì hiện tại đơn → động từ thêm -s/-es (${f.b} → ${f.s}).`,
        `“${t}”: a third-person singular subject (he, she, it, one person/thing) in the present simple takes -s/-es (${f.b} → ${f.s}).`);
      case "b": return E(`“${t}”: sau do/does/did, sau động từ khiếm khuyết (can, will, must…), hoặc với I/you/we/they ở hiện tại đơn → động từ để nguyên mẫu.`,
        `“${t}”: after do/does/did, after modal verbs (can, will, must…), or with I/you/we/they in the present simple, use the base form.`);
      case "p": return E(`“${t}”: hành động đã xảy ra trong quá khứ → dùng quá khứ đơn (V2)${ft.irr ? `; “${f.b}” là động từ bất quy tắc: ${f.b} → ${f.p}` : `: ${f.b} + -ed`}.`,
        `“${t}”: a finished action in the past → past simple (V2)${ft.irr ? `; “${f.b}” is irregular: ${f.b} → ${f.p}` : `: ${f.b} + -ed`}.`);
      case "pp": return E(`“${t}”: sau have/has (hiện tại hoàn thành) hoặc sau be (câu bị động) dùng quá khứ phân từ V3 (${f.b} → ${f.pp}).`,
        `“${t}”: after have/has (present perfect) or after be (passive) use the past participle V3 (${f.b} → ${f.pp}).`);
      case "ing": return E(`“${t}”: hành động đang diễn ra → am/is/are + V-ing (${f.b} → ${f.ing}).`,
        `“${t}”: an action in progress → am/is/are + V-ing (${f.b} → ${f.ing}).`);
    }
  }
  if (BE.has(u) && BE.has(t)) return E(`“${t}”: to be phải hợp với chủ ngữ và thì — I → am; he/she/it, danh từ số ít → is; you/we/they, số nhiều → are. Quá khứ: was (I/he/she/it), were (you/we/they).`,
    `“${t}”: “be” must match the subject and tense — I → am; he/she/it, singular nouns → is; you/we/they, plurals → are. Past: was (I/he/she/it), were (you/we/they).`);
  if (DO.has(u) && DO.has(t)) return E(`“${t}”: trợ động từ — do (I/you/we/they), does (he/she/it), did (quá khứ, mọi chủ ngữ).`,
    `“${t}”: auxiliary — do (I/you/we/they), does (he/she/it), did (past, all subjects).`);
  if (HAVE.has(u) && HAVE.has(t)) return E(`“${t}”: have (I/you/we/they), has (he/she/it), had (quá khứ).`, `“${t}”: have (I/you/we/they), has (he/she/it), had (past).`);
  if ((u === "a" || u === "an") && (t === "a" || t === "an")) return E(`“${t}”: dùng “an” trước từ bắt đầu bằng nguyên âm (a, e, i, o, u), “a” trước phụ âm — xét theo âm đọc: an hour, a university.`,
    `“${t}”: use “an” before a vowel sound (a, e, i, o, u) and “a” before a consonant sound — it's about sound: an hour, a university.`);
  const nu = NOUNF[u], nt = NOUNF[t];
  if (nu && nt && nu.sg === nt.sg) return nt.k === "pl"
    ? E(`“${t}”: sau số đếm lớn hơn 1, many, these/those, there are… danh từ phải ở số nhiều${G_NOUN_IRR[t] ? ` (bất quy tắc: ${nt.sg} → ${t})` : ""}.`, `“${t}”: after numbers above one, many, these/those, there are… the noun is plural${G_NOUN_IRR[t] ? ` (irregular: ${nt.sg} → ${t})` : ""}.`)
    : E(`“${t}”: sau a/an, one, this/that, there is… danh từ ở số ít.`, `“${t}”: after a/an, one, this/that, there is… the noun is singular.`);
  const au = ADJF[u] || ADJF["_" + u], at = ADJF[t] || ADJF["_" + t];
  if ((au && at && au.a === at.a) || (u === "more" && at) || (u === "most" && at) || (t === "more" || t === "most")) return adjRule(at || au, t);
  if (PREP_T.has(u) && PREP_T.has(t)) return E(`“${t}”: ${G_PREP[t].why[0]}.`, `“${t}”: ${G_PREP[t].why[1]}.`);
  if (PRON_ALL.has(u) && PRON_ALL.has(t)) return E(`“${t}”: chủ ngữ dùng I/he/she/we/they; tân ngữ (sau động từ, giới từ) dùng me/him/her/us/them; trước danh từ dùng tính từ sở hữu my/his/her/our/their.`,
    `“${t}”: subjects are I/he/she/we/they; objects (after verbs, prepositions) are me/him/her/us/them; before a noun use my/his/her/our/their.`);
  if (DEMO.has(u) && DEMO.has(t)) return E(`“${t}”: this/that + số ít; these/those + số nhiều.`, `“${t}”: this/that + singular; these/those + plural.`);
  if (u === "then" && t === "than") return E("So sánh hơn dùng “than” (hơn), không phải “then” (sau đó).", "Comparisons use “than”, not “then”.");
  if ((u === "will" || MODAL.has(u)) && MODAL.has(t)) return E(`Dùng “${t}” ở đây.`, `Use “${t}” here.`);
  return E(`Dùng “${t}” thay cho “${u}”.`, `Use “${t}” instead of “${u}”.`);
}
function adjRule(a, t) {
  if (!a) return E(`Dùng “${t}”.`, `Use “${t}”.`);
  const how = {
    short: E(`tính từ ngắn thêm -er/-est (${a.a} → ${a.c}, ${a.s})`, `short adjectives add -er/-est (${a.a} → ${a.c}, ${a.s})`),
    dbl: E(`tính từ ngắn tận cùng phụ âm–nguyên âm–phụ âm thì gấp đôi phụ âm cuối (${a.a} → ${a.c}, ${a.s})`, `short adjectives ending consonant–vowel–consonant double the last letter (${a.a} → ${a.c}, ${a.s})`),
    y: E(`tính từ tận cùng -y đổi y → i rồi thêm -er/-est (${a.a} → ${a.c}, ${a.s})`, `adjectives ending in -y change y → i and add -er/-est (${a.a} → ${a.c}, ${a.s})`),
    long: E(`tính từ dài (2 âm tiết trở lên) dùng more/most, không thêm -er (${a.a} → ${a.c}, ${a.s})`, `long adjectives (2+ syllables) use more/most, no -er (${a.a} → ${a.c}, ${a.s})`),
    irr: E(`“${a.a}” bất quy tắc: ${a.a} → ${a.c} → ${a.s}`, `“${a.a}” is irregular: ${a.a} → ${a.c} → ${a.s}`)
  }[a.t];
  return E(`“${t}”: so sánh hơn (… than) / so sánh nhất (the …) — ${how.vi}.`, `“${t}”: comparative (… than) / superlative (the …) — ${how.en}.`);
}

/* ---------- So sánh với đáp án ---------- */
function alignWords(a, b) {
  const n = a.length, m = b.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  const ops = [];
  let i = n, j = m;
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.push({ t: a[i - 1] === b[j - 1] ? "eq" : "sub", u: a[i - 1], w: b[j - 1], j: j - 1, ia: i - 1 }); i--; j--; }
    else if (j && d[i][j] === d[i][j - 1] + 1) { ops.push({ t: "miss", w: b[j - 1], j: j - 1 }); j--; }
    else { ops.push({ t: "extra", u: a[i - 1], ia: i - 1 }); i--; }
  }
  return { dist: d[n][m], ops: ops.reverse() };
}

/**
 * user: câu người học; targets: [đáp án chuẩn, các cách viết khác…]; roles: vai trò từng từ của đáp án chuẩn
 * Trả về { ok, html (câu người học đã đánh dấu chỗ sai + chỗ sửa), notes: [E], best (đáp án gần nhất), tips: [E] }
 */
function compareStruct(user, targets, roles) {
  const aR = gWords(user, true), a = aR.map(x => x.w);
  let best = null;
  targets.forEach((t, ti) => {
    const bR = gWords(t, true), b = bR.map(x => x.w);
    const al = alignWords(a, b);
    if (!best || al.dist < best.al.dist) best = { t, ti, b, bR, al };
  });
  const { b, bR, al } = best;
  const roleOf = j => (best.ti === 0 && roles && roles[j] ? ROLE[roles[j]] : null);
  const tips = [];
  if (al.dist === 0) {
    const raw = String(user).trim();
    const want = targets[best.ti].trim();
    if (/[?]$/.test(want) && !/\?$/.test(raw)) tips.push(E("Câu hỏi nhớ kết thúc bằng dấu “?”.", "Remember to end a question with “?”."));
    if (/^[A-Z]/.test(want) && /^[a-z]/.test(raw) && raw.split(" ").length > 1) tips.push(E("Nhớ viết hoa chữ cái đầu câu.", "Remember to capitalise the first letter."));
    return { ok: true, html: esc(user), notes: [], best: targets[best.ti], tips };
  }
  const notes = [];
  const push = e => { if (!notes.some(n => n.vi === e.vi)) notes.push(e); };
  // Đủ từ nhưng sai thứ tự
  if (a.length === b.length && a.slice().sort().join(" ") === b.slice().sort().join(" ")) {
    const k = a.findIndex((w, i) => w !== b[i]);
    const r = roleOf(k);
    push(E("Đủ từ nhưng sai trật tự.", "All the words are there, but the order is wrong."));
    push(E(`Từ thứ ${k + 1} phải là “${b[k]}”${r ? ` (${r.vi})` : ""}, bạn đặt “${a[k]}”.`, `Word ${k + 1} should be “${b[k]}”${r ? ` (${r.en})` : ""}, you put “${a[k]}”.`));
    const html = a.map((w, i) => `<span class="${w === b[i] ? "g-ok" : "g-bad"}">${esc(aR[i].r)}</span>`).join(" ");
    return { ok: false, html, notes, best: best.t, tips, order: true };
  }
  // Ghép cặp “thiếu x” + “thừa x” thành “sai vị trí”
  const miss = al.ops.filter(o => o.t === "miss"), extra = al.ops.filter(o => o.t === "extra");
  miss.forEach(m => {
    const e = extra.find(x => x.u === m.w && !x.moved);
    if (e) { e.moved = m.moved = true; }
  });
  const html = al.ops.map(o => {
    const U = o.ia != null ? aR[o.ia].r : "", W = o.j != null ? bR[o.j].r : "";
    if (o.t === "eq") return `<span class="g-ok">${esc(U)}</span>`;
    if (o.t === "sub") { push(diagnose(o.u, o.w)); return `<span class="g-bad">${esc(U)}</span><span class="g-fix">${esc(W)}</span>`; }
    if (o.t === "miss") {
      const r = roleOf(o.j);
      if (o.moved) push(E(`“${o.w}” đặt sai vị trí${r ? ` — ${r.vi} phải đứng ở chỗ được đánh dấu` : ""}.`, `“${o.w}” is in the wrong place${r ? ` — the ${r.en} belongs where it is marked` : ""}.`));
      else push(missNote(o.w, r));
      return `<span class="g-fix">＋${esc(W)}</span>`;
    }
    if (!o.moved) push(E(`Thừa “${o.u}” — bỏ từ này.`, `Extra word “${o.u}” — remove it.`));
    return `<span class="g-bad">${esc(U)}</span>`;
  }).join(" ");
  return { ok: false, html, notes, best: best.t, tips };
}
function missNote(w, r) {
  if (w === "not") return E("Thiếu “not” — câu phủ định: trợ động từ/to be + not.", "Missing “not” — negatives: auxiliary/be + not.");
  if (DO.has(w)) return E(`Thiếu trợ động từ “${w}” — câu hỏi/phủ định ở hiện tại đơn, quá khứ đơn cần do/does/did.`, `Missing the auxiliary “${w}” — questions/negatives in the present or past simple need do/does/did.`);
  if (BE.has(w)) return E(`Thiếu “${w}” — câu cần động từ to be (tính từ, nơi chốn, thì tiếp diễn, bị động đều cần be).`, `Missing “${w}” — the sentence needs “be” (adjectives, places, continuous tenses and passives all need be).`);
  if (w === "will") return E("Thiếu “will” — tương lai đơn: will + động từ nguyên mẫu.", "Missing “will” — future: will + base verb.");
  if (HAVE.has(w)) return E(`Thiếu “${w}” — hiện tại hoàn thành: have/has + V3.`, `Missing “${w}” — present perfect: have/has + V3.`);
  if (w === "than") return E("Thiếu “than” — so sánh hơn: A + be + adj-er/more adj + than + B.", "Missing “than” — comparatives: A + be + adj-er/more adj + than + B.");
  if (w === "the") return E("Thiếu “the” — so sánh nhất: the + adj-est/most adj.", "Missing “the” — superlatives: the + adj-est/most adj.");
  if (w === "a" || w === "an") return E(`Thiếu mạo từ “${w}” trước danh từ số ít đếm được.`, `Missing the article “${w}” before a singular countable noun.`);
  if (w === "by") return E("Thiếu “by” — câu bị động: … by + người thực hiện.", "Missing “by” — passive: … by + the doer.");
  return E(`Thiếu “${w}”${r ? ` (${r.vi})` : ""}.`, `Missing “${w}”${r ? ` (${r.en})` : ""}.`);
}

/* ---------- Lỗi thường gặp trong câu tự do ---------- */
const NUMW = new Set(["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "many", "several", "these", "those"]);
const AN_EXC_A = /^(uni|use|usu|euro|one|once|uk\b)/;  // nguyên âm nhưng đọc phụ âm → a
const AN_EXC_AN = /^(hour|honest|honou?r|heir)/;        // h câm → an
// Động từ chắc chắn là động từ khi đứng sau am/is/are (I am play → I am playing)
const ING_OK = new Set(["go", "play", "eat", "study", "swim", "sing", "learn", "run", "sleep", "come", "travel", "wait", "walk", "talk", "speak", "listen", "ride", "drive", "wash", "buy", "visit", "meet", "write", "watch", "dance", "do", "make", "take", "have", "get", "sit", "stand", "wear", "teach", "try", "stay"]);
const NP_DET = new Set(["my", "your", "his", "her", "our", "their", "the", "this", "that", "these", "those"]);
const PL_IRR = new Set(["children", "people", "men", "women", "feet", "teeth", "mice", "police"]);
const SG_S = new Set(["bus", "class", "glass", "boss", "dress", "news", "maths", "physics", "address", "chess", "gas", "lens", "is", "was", "this", "his", "yes", "us"]);
const PAST_MARK = /\b(yesterday|ago|last (night|week|month|year|summer|winter|sunday|monday|weekend|time))\b/i;

function grammarIssues(text, { typed = true } = {}) {
  const parts = String(text).match(/[A-Za-z0-9'’]+|[^A-Za-z0-9'’\s]+/g) || [];
  const words = [];
  parts.forEach((p, i) => { if (/[A-Za-z0-9]/.test(p)) words.push({ i, w: p.replace(/’/g, "'").toLowerCase() }); });
  const fixes = new Map(); // chỉ số trong parts → chữ thay thế
  const notes = [];
  const fix = (k, to, note) => { const p = words[k].i; if (fixes.has(p)) return; fixes.set(p, keepCase(parts[p], to)); if (!notes.some(n => n.vi === note.vi)) notes.push(note); };
  const W = k => (words[k] ? words[k].w : "");
  const S3 = new Set(["he", "she", "it"]), SPL = new Set(["we", "you", "they"]);
  const past = PAST_MARK.test(text);
  for (let k = 0; k < words.length; k++) {
    const w = W(k), n = W(k + 1);
    // to be hợp chủ ngữ
    if (w === "i" && (n === "is" || n === "are")) fix(k + 1, past ? "was" : "am", diagnose(n, "am"));
    if ((S3.has(w) || w === "this" || w === "that") && (n === "am" || n === "are")) fix(k + 1, past ? "was" : "is", diagnose(n, "is"));
    if (SPL.has(w) && (n === "am" || n === "is")) fix(k + 1, past ? "were" : "are", diagnose(n, "are"));
    if (SPL.has(w) && n === "was" && W(k - 1) !== "if") fix(k + 1, "were", diagnose("was", "were"));
    if ((S3.has(w) || w === "i") && n === "were" && !["if", "wish"].includes(W(k - 1))) fix(k + 1, "was", diagnose("were", "was"));
    if ((S3.has(w)) && n === "aren't") fix(k + 1, "isn't", diagnose("are", "is"));
    // chủ ngữ là cụm danh từ: my name are → is, my parents is → are
    if (NP_DET.has(W(k - 1)) && /^[a-z]+$/.test(w) && !PRON_ALL.has(w) && !BE.has(w) && !FORM[w]) {
      const plural = PL_IRR.has(w) || (/[^s]s$/.test(w) && !SG_S.has(w)) || ["these", "those"].includes(W(k - 1));
      if (!plural && (n === "are" || n === "were")) fix(k + 1, n === "are" ? "is" : "was", E(`“${W(k - 1)} ${w}” là chủ ngữ số ít → ${n === "are" ? "is" : "was"}.`, `“${W(k - 1)} ${w}” is a singular subject → ${n === "are" ? "is" : "was"}.`));
      if (plural && (n === "is" || n === "was")) fix(k + 1, n === "is" ? "are" : "were", E(`“${W(k - 1)} ${w}” là chủ ngữ số nhiều → ${n === "is" ? "are" : "were"}.`, `“${W(k - 1)} ${w}” is a plural subject → ${n === "is" ? "are" : "were"}.`));
    }
    // do/does
    if (S3.has(w) && (n === "do" || n === "don't")) fix(k + 1, n === "do" ? "does" : "doesn't", diagnose("do", "does"));
    if ((SPL.has(w) || w === "i") && (n === "does" || n === "doesn't")) fix(k + 1, n === "does" ? "do" : "don't", diagnose("does", "do"));
    // sau trợ động từ / động từ khiếm khuyết / to → nguyên mẫu
    const aux = DO.has(w) || ["don't", "doesn't", "didn't", "can't", "won't", "cannot", "shouldn't", "couldn't", "mustn't"].includes(w) || MODAL.has(w);
    if (aux) {
      let j = k + 1;
      if (W(j) === "not") j++;
      if (PRON_ALL.has(W(j))) j++;                         // câu hỏi: does he plays / can you swims
      const v = W(j), f = FORM[v];
      if (f && f.k !== "b" && v !== f.b) fix(j, f.b, diagnose(v, f.b));
    }
    if (w === "to" && FORM[n] && (FORM[n].k === "s" || FORM[n].k === "p") && FORM[n].forms.b !== n) fix(k + 1, FORM[n].b, diagnose(n, FORM[n].b));
    // chủ ngữ + động từ (hiện tại đơn / quá khứ) — bỏ qua khi đứng sau trợ động từ (Does she like…?)
    const afterAux = DO.has(W(k - 1)) || MODAL.has(W(k - 1)) || /n't$/.test(W(k - 1));
    if ((S3.has(w) || SPL.has(w) || w === "i") && FORM[n] && !afterAux) {
      const f = FORM[n];
      if (past && (f.k === "b" || f.k === "s") && f.forms.p !== n && !HAVE.has(n)) fix(k + 1, f.forms.p, diagnose(n, f.forms.p));
      else if (!past && S3.has(w) && f.k === "b" && f.forms.s !== n) fix(k + 1, f.forms.s, diagnose(n, f.forms.s));
      else if (!past && !S3.has(w) && f.k === "s" && f.forms.b !== n) fix(k + 1, f.forms.b, diagnose(n, f.forms.b));
    }
    // quá khứ với to be
    if (past && (S3.has(w) || w === "i") && (n === "am" || n === "is") && !fixes.has(words[k + 1].i)) fix(k + 1, "was", E("Có dấu hiệu quá khứ (yesterday, last…, …ago) → to be dùng was/were.", "There is a past time marker (yesterday, last…, …ago) → use was/were."));
    if (past && SPL.has(w) && n === "are" && !fixes.has(words[k + 1].i)) fix(k + 1, "were", E("Có dấu hiệu quá khứ (yesterday, last…, …ago) → to be dùng was/were.", "There is a past time marker (yesterday, last…, …ago) → use was/were."));
    // am/is/are + động từ nguyên mẫu → V-ing
    if ((n === "am" || n === "is" || n === "are" || n === "was" || n === "were") && (S3.has(w) || SPL.has(w) || w === "i")) {
      const v = W(k + 2), f = FORM[v];
      if (f && f.k === "b" && ING_OK.has(v)) fix(k + 2, f.forms.ing, diagnose(v, f.forms.ing));
    }
    // a / an
    if ((w === "a" || w === "an") && n) {
      const needAn = AN_EXC_AN.test(n) || (/^[aeiou]/.test(n) && !AN_EXC_A.test(n));
      if (w === "a" && needAn) fix(k, "an", diagnose("a", "an"));
      if (w === "an" && !needAn && /^[a-z]/.test(n)) fix(k, "a", diagnose("an", "a"));
    }
    // số nhiều sau số đếm
    if (NUMW.has(w) && NOUNF[n] && NOUNF[n].k === "sg" && NOUNF[n].pl !== n) fix(k + 1, NOUNF[n].pl, diagnose(n, NOUNF[n].pl));
    if ((w === "a" || w === "an" || w === "one" || w === "this" || w === "that") && NOUNF[n] && NOUNF[n].k === "pl") fix(k + 1, NOUNF[n].sg, diagnose(n, NOUNF[n].sg));
    // more + tính từ ngắn / more + -er
    if (w === "more" && n) {
      const a = ADJF[n];
      if (a && a.k === "c") fix(k, "", adjRule(a, a.c));
      else if (a && a.k === "a" && a.t !== "long") { fix(k, "", adjRule(a, a.c)); fix(k + 1, a.c, adjRule(a, a.c)); }
    }
    if (w === "most" && ADJF[n] && ADJF[n].k === "s") fix(k, "", adjRule(ADJF[n], ADJF[n].s));
    if (w === "then" && ADJF[W(k - 1)] && ADJF[W(k - 1)].k === "c") fix(k, "than", diagnose("then", "than"));
    // i viết thường
    if (typed && parts[words[k].i] === "i") fix(k, "I", E("Đại từ “I” (tôi) luôn viết hoa.", "The pronoun “I” is always a capital letter."));
  }
  if (!fixes.size) return null;
  let out = "", marked = "";
  parts.forEach((p, i) => {
    const sp = i && /[A-Za-z0-9'’]/.test(p[0]) ? " " : (i && /^[(“"]/.test(p) ? " " : "");
    if (fixes.has(i)) {
      const to = fixes.get(i);
      if (to) { out += sp + to; marked += sp + `<span class="g-bad">${esc(p)}</span><span class="g-fix">${esc(to)}</span>`; }
      else marked += sp + `<span class="g-bad">${esc(p)}</span>`;
    } else { out += sp + p; marked += sp + esc(p); }
  });
  return { fixed: out.replace(/\s+([.,!?;:])/g, "$1").trim(), marked, notes };
}
function keepCase(orig, to) {
  if (!to) return to;
  return /^[A-Z]/.test(orig) && to !== "I" ? to[0].toUpperCase() + to.slice(1) : to;
}

/* ---------- Hiển thị kết quả chấm ---------- */
function structFeedbackHTML(r, { answer, st } = {}) {
  if (r.ok) return `<div class="g-box ok">✔ ${tr("Đúng cấu trúc", "Correct structure")}${st ? ` <code>${esc(st)}</code>` : ""}${r.tips.length ? `<div class="g-tip">💡 ${r.tips.map(T2).join(" ")}</div>` : ""}</div>`;
  return `<div class="g-box no">
    <div><b>✘ ${tr("Chỗ sai", "Mistakes")}:</b> <span class="g-line">${r.html}</span></div>
    <ul class="g-notes">${r.notes.map(n => `<li>${esc(T2(n))}</li>`).join("")}</ul>
    <div>✔ <b>${tr("Câu đúng", "Correct")}:</b> ${esc(answer || r.best)}${st ? ` <code>${esc(st)}</code>` : ""}</div>
  </div>`;
}
