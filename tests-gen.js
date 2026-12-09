/* =========================================================
   SINH ĐỀ NGẪU NHIÊN — mỗi dạng câu là một hàm trả về một câu hỏi.
   Câu hỏi có “sig” (dấu vân tay) để không lặp lại trong cùng đề và hạn chế lặp giữa các đề.
   ========================================================= */

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const capF = s => s[0].toUpperCase() + s.slice(1);
const KEEP_CAP = /^(I|Tom|Lan|Nam|Da Nang|English|Ho Chi Minh City|Da Lat|Maths|Mount Everest|The Nile)\b/;
const lowF = s => (KEEP_CAP.test(s) ? s : s[0].toLowerCase() + s.slice(1));
const uniq = a => [...new Set(a)];
const NUM_W = ["", "one", "two", "three", "four", "five", "six"];
const beP = s => (s.n === "1s" ? "am" : s.n === "3s" ? "is" : "are");
const beX = s => (s.n === "1s" || s.n === "3s" ? "was" : "were");
const doP = s => (s.n === "3s" ? "does" : "do");
const vP = (s, v) => (s.n === "3s" ? v.s : v.b);
const art = w => (/^[aeiou]/i.test(w) ? "an" : "a");
const viJoin = (...xs) => xs.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
function choices(ans, others, n = 4) {
  return shuffle([ans, ...shuffle(uniq(others).filter(o => o !== ans)).slice(0, n - 1)]);
}
// Ghép câu từ các phần [chữ, vai trò] → { text, roles }
function build(parts, end = ".") {
  const roles = [];
  parts.forEach(([t, r]) => {
    const ws = gWords(t);
    ws.forEach((w, i) => roles.push(r === "Aux" && i === 1 && w === "not" ? "Neg" : r));
  });
  const text = parts.map(p => p[0]).filter(Boolean).join(" ");
  return { text: capF(text) + end, roles };
}
const ST = {
  ps3: "S(he/she/it) + V-s/es + O", psPl: "S(I/you/we/they) + V + O", past: "S + V2/V-ed + O",
  cont: "S + am/is/are + V-ing", fut: "S + will + V", perf: "S + have/has + V3", neg: "S + don't/doesn't + V",
  q: "Do/Does + S + V …?", negPast: "S + didn't + V", qPast: "Did + S + V …?", pas: "S + was/were + V3 + by …",
  comp: "A + be + adj-er / more adj + than + B", sup: "the + adj-est / most adj", cond: "If + S + V(present), S + will + V",
  be: "S + am/is/are + adj/place", there: "There is + N(sg) / There are + N(pl)", can: "S + can + V(base)"
};
const tenseWhy = {
  pres: E("dấu hiệu hiện tại đơn (every…, on Sundays, after school…) → thói quen, việc lặp lại", "present simple marker (every…, on Sundays, after school…) → habits and routines"),
  past: E("dấu hiệu quá khứ đơn (yesterday, last…, …ago) → việc đã xong trong quá khứ", "past simple marker (yesterday, last…, …ago) → finished past actions"),
  cont: E("dấu hiệu hiện tại tiếp diễn (now, right now, at the moment) → việc đang diễn ra", "present continuous marker (now, right now, at the moment) → happening now"),
  fut: E("dấu hiệu tương lai (tomorrow, next…) → việc sẽ xảy ra", "future marker (tomorrow, next…) → something that will happen")
};

/* ---------- Kho từ cho bé & từ vựng ---------- */
const picWords = maxLv => PIC_TOPICS.filter(t => t.level <= maxLv).flatMap(t => t.words.map(([pic, en, ipa, vi]) => ({ pic, en, ipa, vi, topic: t.name })));
const vocabWords = lv => {
  const list = Object.entries(TOPICS).flatMap(([topic, ws]) => ws.map(([en, ipa, vi, ex]) => ({ en, ipa, vi, ex, topic })));
  return lv >= 3 ? list.concat(picWords(3)) : list.concat(picWords(2));
};
const emojiNouns = () => G_NOUNS.filter(n => n[3]);

/* =========================================================
   CẤP 1 — BÉ
   ========================================================= */
function gPic() {
  const pool = picWords(1).filter(w => w.pic[0] !== "#");
  const w = pick(pool);
  const same = pool.filter(x => x.topic === w.topic && x.en !== w.en);
  return { k: "pic", sig: "pic:" + w.en, skill: E("Từ vựng qua hình", "Picture vocabulary"), pic: w.pic,
    opts: choices(w.en, same.map(x => x.en), 3), ans: w.en,
    ex: E(`Hình này là “${w.en}” ${w.ipa} — ${w.vi}.`, `This picture is “${w.en}” ${w.ipa} — ${w.vi}.`) };
}
function gListen() {
  const pool = picWords(1).filter(w => w.pic[0] !== "#" && !/\*/.test(w.pic));
  const w = pick(pool);
  const others = shuffle(pool.filter(x => x.topic === w.topic && x.en !== w.en)).slice(0, 2);
  const opts = shuffle([w, ...others]);
  return { k: "listen", sig: "lis:" + w.en, skill: E("Nghe hiểu từ", "Listening"), say: w.en,
    opts: opts.map(x => x.en), pics: Object.fromEntries(opts.map(x => [x.en, x.pic])), ans: w.en,
    ex: E(`Từ được đọc là “${w.en}” ${w.ipa} — ${w.vi} ${w.pic}.`, `The word was “${w.en}” ${w.ipa} — ${w.vi} ${w.pic}.`) };
}
function gAan1() {
  const [sg, , vi, emo] = pick(emojiNouns());
  const a = art(sg);
  return { k: "mc", sig: "aan1:" + sg, skill: E("Mạo từ a / an", "Articles a / an"), pic: emo,
    q: `This is ___ ${sg}.`, opts: ["a", "an"], ans: a, full: `This is ${a} ${sg}.`, st: "a/an + N",
    ex: a === "an"
      ? E(`“${sg}” bắt đầu bằng nguyên âm “${sg[0]}” → dùng “an”: an ${sg} (${vi}).`, `“${sg}” starts with the vowel “${sg[0]}” → use “an”: an ${sg}.`)
      : E(`“${sg}” bắt đầu bằng phụ âm “${sg[0]}” → dùng “a”: a ${sg} (${vi}).`, `“${sg}” starts with the consonant “${sg[0]}” → use “a”: a ${sg}.`) };
}
function gPlural1() {
  const [sg, pl, vi, emo] = pick(emojiNouns().filter(n => n[0] !== n[1]));
  const n = 2 + rnd(4);
  return { k: "mc", sig: `pl1:${sg}:${n}`, skill: E("Số ít / số nhiều", "Singular / plural"), pic: `${n}*${emo}`,
    q: `There are ${NUM_W[n]} ___.`, opts: shuffle([sg, pl]), ans: pl, full: `There are ${NUM_W[n]} ${pl}.`, st: "number > 1 + N-s",
    ex: E(`Có ${n} ${vi} (nhiều hơn 1) → danh từ số nhiều: ${sg} → ${pl}${G_NOUN_IRR[pl] ? " (bất quy tắc)" : ""}.`,
      `There are ${n} (more than one) → plural noun: ${sg} → ${pl}${G_NOUN_IRR[pl] ? " (irregular)" : ""}.`) };
}
function gBe1() {
  const s = pick(G_PRON), [adj, vi] = pick(G_BE_ADJ);
  const be = beP(s);
  return { k: "mc", sig: `be1:${s.w}:${adj}`, skill: E("Động từ to be", "Verb to be"), q: `${s.w} ___ ${adj}.`, hint: `${s.vi} ${vi}.`,
    opts: ["am", "is", "are"], ans: be, full: `${s.w} ${be} ${adj}.`, st: ST.be,
    ex: E(`Chủ ngữ “${s.w}” → dùng “${be}” (I → am; he/she/it → is; you/we/they → are).`, `Subject “${s.w}” → “${be}” (I → am; he/she/it → is; you/we/they → are).`) };
}
function gThis() {
  const [sg, pl, vi, emo] = pick(emojiNouns().filter(n => n[0] !== n[1]));
  const many = Math.random() < 0.5;
  return { k: "mc", sig: `this:${sg}:${many}`, skill: E("This / These", "This / These"), pic: many ? `3*${emo}` : emo,
    q: many ? `___ are ${pl}.` : `___ is ${art(sg)} ${sg}.`, opts: ["This", "These"], ans: many ? "These" : "This",
    full: many ? `These are ${pl}.` : `This is ${art(sg)} ${sg}.`, st: "This is + N / These are + N-s",
    ex: many ? E(`Nhiều ${vi} → “These are …” (these + số nhiều).`, `More than one → “These are …”.`)
      : E(`Một ${vi} → “This is …” (this + số ít).`, `Only one → “This is …”.`) };
}
function gColor() {
  const [emo, en, color, vi, cvi] = pick(G_COLOR_FACTS);
  const others = uniq(G_COLOR_FACTS.map(c => c[2]));
  return { k: "mc", sig: "col:" + en, skill: E("Màu sắc", "Colours"), pic: emo, q: `The ${en} is ___.`,
    opts: choices(color, others, 3), ans: color, full: `The ${en} is ${color}.`,
    ex: E(`${capF(vi)} có màu ${cvi} → “${color}”.`, `The ${en} is ${color}.`) };
}
function gOrder1() {
  const kind = rnd(4);
  let s, vi, pic;
  if (kind === 0) { const [sg, , nvi, emo] = pick(emojiNouns()); pic = emo; vi = `Đây là ${nvi}.`; s = build([["This", "S"], ["is", "Be"], [art(sg), "Det"], [sg, "N"]]); }
  else if (kind === 1) { const [sg, pl, nvi, emo] = pick(emojiNouns().filter(n => n[0] !== n[1])); pic = emo; vi = `Tôi thích ${nvi}.`; s = build([["I", "S"], ["like", "V"], [pl, "O"]]); }
  else if (kind === 2) { const [emo, en, color, nvi, cvi] = pick(G_COLOR_FACTS); pic = emo; vi = `${capF(nvi)} màu ${cvi}.`; s = build([["the", "Det"], [en, "N"], ["is", "Be"], [color, "Adj"]]); }
  else { const [ab, avi] = pick(G_ABILITY); vi = `Tôi có thể ${avi}.`; s = build([["I", "S"], ["can", "M"], [ab, "V"]]); }
  return orderQ(s, vi, "o1", E("Sắp xếp câu", "Word order"), pic, kind === 3 ? ST.can : kind === 1 ? "S + V + O" : "S + be + …");
}
function orderQ(s, vi, tag, skill, pic, st) {
  const tiles = s.text.replace(/[.?!]$/, "").split(" ");
  let mixed = shuffle(tiles);
  for (let i = 0; i < 5 && mixed.join(" ") === tiles.join(" "); i++) mixed = shuffle(tiles);
  return { k: "order", sig: `${tag}:${s.text}`, skill, tiles: mixed, end: s.text.slice(-1), ans: [s.text], roles: s.roles, full: s.text, hint: vi, pic, st,
    ex: E(`Câu đúng: “${s.text}” — ${vi} Cấu trúc: ${st}.`, `Correct: “${s.text}”. Structure: ${st}.`) };
}

/* =========================================================
   CẤP 2 — THIẾU NHI
   ========================================================= */
function gVocab(lv) {
  const pool = vocabWords(lv);
  const w = pick(pool);
  const rev = Math.random() < 0.5;
  const others = pool.filter(x => x.en !== w.en && x.vi !== w.vi);
  return { k: "mc", sig: "voc:" + w.en, skill: E("Từ vựng", "Vocabulary"),
    q: rev ? `“${w.vi}”` : `“${w.en}” ${w.ipa || ""}`, say: rev ? null : w.en,
    qLabel: rev ? E("Chọn từ tiếng Anh đúng nghĩa", "Choose the English word") : E("Chọn nghĩa đúng", "Choose the meaning"),
    opts: rev ? choices(w.en, others.map(x => x.en)) : choices(w.vi, others.map(x => x.vi)), ans: rev ? w.en : w.vi,
    ex: E(`“${w.en}” ${w.ipa || ""} nghĩa là “${w.vi}”.${w.ex ? ` Ví dụ: ${w.ex}` : ""}`, `“${w.en}” ${w.ipa || ""} means “${w.vi}”.${w.ex ? ` Example: ${w.ex}` : ""}`) };
}
function gBe2() {
  const s = pick(G_SUBJ), [adj, avi] = pick(G_BE_ADJ);
  const past = Math.random() < 0.5;
  const [t, tvi] = past ? pick(G_TIME.past) : pick([["now", "bây giờ"], ["today", "hôm nay"], ["at the moment", "lúc này"]]);
  const be = past ? beX(s) : beP(s);
  return { k: "mc", sig: `be2:${s.w}:${adj}:${t}`, skill: E("Động từ to be", "Verb to be"), q: `${s.w} ___ ${adj} ${t}.`,
    hint: viJoin(s.vi, avi, tvi) + ".", opts: choices(be, ["am", "is", "are", "was", "were"]), ans: be, full: `${s.w} ${be} ${adj} ${t}.`, st: ST.be,
    ex: E(`Chủ ngữ “${s.w}” (${s.n === "3s" ? "ngôi 3 số ít" : s.n === "1s" ? "I" : "số nhiều / you"}), ${past ? `dấu hiệu quá khứ “${t}” → ${be}` : `hiện tại → ${be}`}.`,
      `Subject “${s.w}” (${s.n === "3s" ? "third-person singular" : s.n === "1s" ? "I" : "plural / you"}), ${past ? `past marker “${t}” → ${be}` : `present → ${be}`}.`) };
}
function svo(tense) {
  const v = pick(G_VERBS), o = pick(v.o), t = pick(G_TIME[tense]);
  const s = pick(v.b === "drive" ? G_SUBJ.filter(x => !/children|I$/.test(x.w) || x.w === "I") : G_SUBJ); // trẻ con không lái xe
  return { s, v, o, t };
}
const viMark = { pres: "", past: "đã", cont: "đang", fut: "sẽ" };
function gPsMc() {
  const { s, v, o, t } = svo("pres");
  const a = vP(s, v);
  return { k: "mc", sig: `psm:${s.w}:${v.b}:${o[0]}`, skill: E("Hiện tại đơn", "Present simple"), q: `${s.w} ___ ${o[0]} ${t[0]}.`,
    hint: viJoin(s.vi, v.vi, o[1], t[1]) + ".", opts: choices(a, [v.b, v.s, v.ing, v.p]), ans: a, full: `${s.w} ${a} ${o[0]} ${t[0]}.`, st: s.n === "3s" ? ST.ps3 : ST.psPl,
    ex: E(`“${t[0]}” là ${tenseWhy.pres.vi}. Chủ ngữ “${s.w}” ${s.n === "3s" ? `là ngôi 3 số ít → ${v.b} + -s/-es = ${v.s}` : `không phải ngôi 3 số ít → giữ nguyên “${v.b}”`}.`,
      `“${t[0]}” is a ${tenseWhy.pres.en}. Subject “${s.w}” ${s.n === "3s" ? `is third-person singular → ${v.b} + -s/-es = ${v.s}` : `is not third-person singular → keep “${v.b}”`}.`) };
}
function fillQ(sig, skill, before, base, after, ans, roles, full, hint, st, ex) {
  return { k: "fill", sig, skill, q: `${before} ___ (${base}) ${after}`.replace(/\s+([.?!,])/g, "$1"), ans, roles, full, hint, st, ex };
}
function gPsFill() {
  const { s, v, o, t } = svo("pres");
  const a = vP(s, v);
  return fillQ(`psf:${s.w}:${v.b}:${o[0]}`, E("Hiện tại đơn", "Present simple"), s.w, v.b, `${o[0]} ${t[0]}.`, [a], ["V"],
    `${s.w} ${a} ${o[0]} ${t[0]}.`, viJoin(s.vi, v.vi, o[1], t[1]) + ".", s.n === "3s" ? ST.ps3 : ST.psPl,
    E(`“${t[0]}” → hiện tại đơn. ${s.n === "3s" ? `“${s.w}” là ngôi 3 số ít → ${v.b} → ${v.s}.` : `“${s.w}” → động từ giữ nguyên: ${v.b}.`}`,
      `“${t[0]}” → present simple. ${s.n === "3s" ? `“${s.w}” is third-person singular → ${v.b} → ${v.s}.` : `“${s.w}” → base form: ${v.b}.`}`));
}
function gPcFill() {
  const { s, v, o, t } = svo("cont");
  const be = beP(s);
  const look = Math.random() < 0.3 ? "Look! " : "";
  return fillQ(`pcf:${s.w}:${v.b}:${o[0]}`, E("Hiện tại tiếp diễn", "Present continuous"), look + s.w, v.b, `${o[0]} ${t[0]}.`, [`${be} ${v.ing}`], ["Be", "V"],
    `${look}${s.w} ${be} ${v.ing} ${o[0]} ${t[0]}.`, viJoin(s.vi, "đang", v.vi, o[1], t[1]) + ".", ST.cont,
    E(`“${t[0]}”${look ? " / “Look!”" : ""} → ${tenseWhy.cont.vi}: am/is/are + V-ing. “${s.w}” → ${be}; ${v.b} → ${v.ing}.`,
      `“${t[0]}”${look ? " / “Look!”" : ""} → ${tenseWhy.cont.en}: am/is/are + V-ing. “${s.w}” → ${be}; ${v.b} → ${v.ing}.`));
}
function gPastMc() {
  const { s, v, o, t } = svo("past");
  return { k: "mc", sig: `pam:${s.w}:${v.b}:${o[0]}`, skill: E("Quá khứ đơn", "Past simple"), q: `${s.w} ___ ${o[0]} ${t[0]}.`,
    hint: viJoin(s.vi, "đã", v.vi, o[1], t[1]) + ".", opts: choices(v.p, [v.b, v.s, v.ing, v.irr ? v.b + "ed" : v.pp]), ans: v.p, full: `${s.w} ${v.p} ${o[0]} ${t[0]}.`, st: ST.past,
    ex: E(`“${t[0]}” → ${tenseWhy.past.vi}. ${v.irr ? `“${v.b}” là động từ bất quy tắc: ${v.b} → ${v.p}.` : `Động từ có quy tắc: ${v.b} + -ed = ${v.p}.`} Quá khứ đơn dùng một dạng cho mọi chủ ngữ.`,
      `“${t[0]}” → ${tenseWhy.past.en}. ${v.irr ? `“${v.b}” is irregular: ${v.b} → ${v.p}.` : `Regular verb: ${v.b} + -ed = ${v.p}.`} The past simple has one form for all subjects.`) };
}
function gPastFill() {
  const { s, v, o, t } = svo("past");
  return fillQ(`paf:${s.w}:${v.b}:${o[0]}`, E("Quá khứ đơn", "Past simple"), s.w, v.b, `${o[0]} ${t[0]}.`, [v.p], ["V"],
    `${s.w} ${v.p} ${o[0]} ${t[0]}.`, viJoin(s.vi, "đã", v.vi, o[1], t[1]) + ".", ST.past,
    E(`“${t[0]}” → quá khứ đơn. ${v.irr ? `Bất quy tắc: ${v.b} → ${v.p} (cần học thuộc).` : `Có quy tắc: ${v.b} + -ed → ${v.p}.`}`,
      `“${t[0]}” → past simple. ${v.irr ? `Irregular: ${v.b} → ${v.p} (learn by heart).` : `Regular: ${v.b} + -ed → ${v.p}.`}`));
}
function gPlural2() {
  const irr = Math.random() < 0.5;
  const [sg, pl, vi] = pick(G_NOUNS.filter(n => (irr ? G_NOUN_IRR[n[1]] : !G_NOUN_IRR[n[1]])));
  const n = 2 + rnd(5);
  const why = G_NOUN_IRR[pl] ? (pl === sg ? E(`“${sg}” có số nhiều giống số ít.`, `“${sg}” has the same plural form.`) : E(`số nhiều bất quy tắc: ${sg} → ${pl}.`, `irregular plural: ${sg} → ${pl}.`))
    : /(s|x|ch|sh|o)es$/.test(pl) ? E(`tận cùng -s, -x, -ch, -sh, -o → thêm -es: ${pl}.`, `ending in -s, -x, -ch, -sh, -o → add -es: ${pl}.`)
    : /ies$/.test(pl) ? E(`phụ âm + y → đổi y thành i rồi thêm -es: ${pl}.`, `consonant + y → change y to i and add -es: ${pl}.`)
    : E(`thêm -s: ${pl}.`, `add -s: ${pl}.`);
  return fillQ(`pl2:${sg}:${n}`, E("Danh từ số nhiều", "Plural nouns"), `There are ${NUM_W[n]}`, sg, "in the picture.", [pl], ["N"],
    `There are ${NUM_W[n]} ${pl} in the picture.`, `Có ${n} ${vi} trong tranh.`, ST.there,
    E(`Số lượng ${n} > 1 → số nhiều; ${why.vi}`, `${n} is more than one → plural; ${why.en}`));
}
function gAan2() {
  const [w, a, vi, whyVi, whyEn] = pick(G_AN_SPECIAL);
  return { k: "mc", sig: "aan2:" + w, skill: E("Mạo từ a / an", "Articles a / an"), q: `It is ___ ${w}.`, hint: `Đó là một ${vi}.`,
    opts: ["a", "an"], ans: a, full: `It is ${a} ${w}.`, st: "a + consonant sound / an + vowel sound",
    ex: E(`Dùng “${a}” vì ${whyVi}. Quy tắc a/an dựa vào ÂM ĐỌC của từ ngay sau, không dựa vào chữ cái.`, `Use “${a}” because ${whyEn}. a/an depends on the SOUND of the next word, not the letter.`) };
}
function gPrep() {
  const p = pick(["in", "on", "at"]), x = pick(G_PREP[p].x), [fr] = pick(G_PREP_FRAMES);
  return { k: "mc", sig: `prep:${x}:${fr}`, skill: E("Giới từ thời gian", "Prepositions of time"), q: `${fr} ___ ${x}.`,
    opts: ["in", "on", "at"], ans: p, full: `${fr} ${p} ${x}.`, st: "in / on / at + time",
    ex: E(`“${x}” → ${p}. Ghi nhớ: ${G_PREP.in.why[0]}; ${G_PREP.on.why[0]}; ${G_PREP.at.why[0]}.`, `“${x}” → ${p}. Remember: ${G_PREP.in.why[1]}; ${G_PREP.on.why[1]}; ${G_PREP.at.why[1]}.`) };
}
function gPoss() {
  const p = pick(G_PRON), [noun, vi] = pick([["bike", "xe đạp"], ["book", "sách"], ["bag", "cặp"], ["house", "nhà"], ["dog", "chó"], ["teacher", "cô giáo"], ["phone", "điện thoại"]]);
  const subj = p.w === "I" ? "I" : p.w.toLowerCase();
  const opts = choices(p.poss, uniq([subj, p.obj, p.poss + (p.poss.endsWith("s") ? "" : "s"), "mine"].filter(o => o !== p.poss)));
  return { k: "mc", sig: `poss:${p.w}:${noun}`, skill: E("Tính từ sở hữu", "Possessive adjectives"), q: `(${p.w}) This is ___ ${noun}.`,
    hint: `Đây là ${vi} của ${p.vi.toLowerCase()}.`, opts, ans: p.poss, full: `This is ${p.poss} ${noun}.`, st: "possessive + N",
    ex: E(`Trước danh từ “${noun}” cần tính từ sở hữu: ${p.w} → ${p.poss}. (I-my, you-your, he-his, she-her, we-our, they-their)`,
      `Before the noun “${noun}” use a possessive adjective: ${p.w} → ${p.poss}. (I-my, you-your, he-his, she-her, we-our, they-their)`) };
}
function gThere() {
  const [sg, pl, vi] = pick(G_NOUNS.filter(n => n[0] !== n[1]));
  const many = Math.random() < 0.55, n = 2 + rnd(4);
  const np = many ? `${NUM_W[n]} ${pl}` : `${art(sg)} ${sg}`;
  const a = many ? "are" : "is";
  return { k: "mc", sig: `there:${sg}:${many}`, skill: E("There is / There are", "There is / There are"), q: `There ___ ${np} on the table.`,
    hint: `Có ${many ? n : "một"} ${vi} trên bàn.`, opts: ["is", "are", "am"], ans: a, full: `There ${a} ${np} on the table.`, st: ST.there,
    ex: many ? E(`“${np}” là số nhiều → There are.`, `“${np}” is plural → There are.`) : E(`“${np}” là số ít → There is.`, `“${np}” is singular → There is.`) };
}
const ABIL_FORMS = { swim: ["swims", "swimming"], sing: ["sings", "singing"], dance: ["dances", "dancing"], ride: ["rides", "riding"], speak: ["speaks", "speaking"], play: ["plays", "playing"], cook: ["cooks", "cooking"], draw: ["draws", "drawing"], run: ["runs", "running"] };
function gCan() {
  const s = pick(G_SUBJ), [ab, avi] = pick(G_ABILITY);
  const [v, ...rest] = ab.split(" ");
  const [vs, ving] = ABIL_FORMS[v];
  return { k: "mc", sig: `can:${s.w}:${ab}`, skill: E("Động từ khiếm khuyết can", "Modal verb can"), q: `${s.w} can ___${rest.length ? " " + rest.join(" ") : ""}.`,
    hint: `${s.vi} có thể ${avi}.`, opts: choices(v, [vs, ving, "to " + v]), ans: v, full: `${s.w} can ${ab}.`, st: ST.can,
    ex: E(`Sau “can” (và các động từ khiếm khuyết will, must, should…) động từ luôn ở dạng nguyên mẫu không “to”: can ${v}. Không thêm -s dù chủ ngữ là “${s.w}”.`,
      `After “can” (and other modals: will, must, should…) use the bare base form: can ${v}. No -s, even with “${s.w}”.`) };
}
function gOrder2() {
  const tense = pick(["pres", "past", "cont"]);
  const { s, v, o, t } = svo(tense);
  const vf = tense === "pres" ? vP(s, v) : tense === "past" ? v.p : null;
  const parts = [[s.w, "S"]];
  if (tense === "cont") parts.push([beP(s), "Be"], [v.ing, "V"]); else parts.push([vf, "V"]);
  parts.push([o[0], "O"], [t[0], "T"]);
  const st = { pres: s.n === "3s" ? ST.ps3 : ST.psPl, past: ST.past, cont: ST.cont }[tense] + " + time";
  return orderQ(build(parts), viJoin(s.vi, viMark[tense], v.vi, o[1], t[1]) + ".", "o2", E("Sắp xếp câu", "Word order"), null, st);
}
function rewriteQ(sig, skill, instr, src, targets, roles, st, ex) {
  return { k: "rewrite", sig, skill, instr, src, ans: targets, roles, full: targets[0], st, ex };
}
function gRwNegPs() {
  const { s, v, o, t } = svo("pres");
  const d = doP(s), dn = d + "n't";
  const parts = [[s.w, "S"], [dn, "Aux"], [v.b, "V"], [o[0], "O"], [t[0], "T"]];
  const b = build(parts);
  return rewriteQ(`rnp:${s.w}:${v.b}:${o[0]}`, E("Phủ định hiện tại đơn", "Present simple negative"), E("Viết lại thành câu phủ định", "Make the sentence negative"),
    `${s.w} ${vP(s, v)} ${o[0]} ${t[0]}.`, [b.text, `${s.w} ${d} not ${v.b} ${o[0]} ${t[0]}.`], b.roles, ST.neg,
    E(`Phủ định hiện tại đơn: S + ${s.n === "3s" ? "doesn't" : "don't"} + V nguyên mẫu. “${s.w}” → ${dn}; ${s.n === "3s" ? `động từ trở về nguyên mẫu: ${v.s} → ${v.b}.` : `động từ giữ nguyên mẫu: ${v.b}.`}`,
      `Present simple negative: S + ${s.n === "3s" ? "doesn't" : "don't"} + base verb. “${s.w}” → ${dn}; ${s.n === "3s" ? `the verb goes back to its base form: ${v.s} → ${v.b}.` : `the verb stays in its base form: ${v.b}.`}`));
}
function gRwQPs() {
  const { s, v, o, t } = svo("pres");
  const d = capF(doP(s));
  const b = build([[d, "Aux"], [lowF(s.w), "S"], [v.b, "V"], [o[0], "O"], [t[0], "T"]], "?");
  return rewriteQ(`rqp:${s.w}:${v.b}:${o[0]}`, E("Câu hỏi hiện tại đơn", "Present simple question"), E("Viết lại thành câu hỏi Yes/No", "Make it a yes/no question"),
    `${s.w} ${vP(s, v)} ${o[0]} ${t[0]}.`, [b.text], b.roles, ST.q,
    E(`Câu hỏi hiện tại đơn: Do/Does + S + V nguyên mẫu …? “${s.w}” → ${d}; ${s.n === "3s" ? `${v.s} → ${v.b}; ` : ""}cuối câu là dấu “?”.`,
      `Present simple question: Do/Does + S + base verb …? “${s.w}” → ${d}; ${s.n === "3s" ? `${v.s} → ${v.b}; ` : ""}end with “?”.`));
}
function gRwBe() {
  const s = pick(G_SUBJ), [adj] = pick(G_BE_ADJ), be = beP(s);
  if (Math.random() < 0.5) {
    const neg = s.w === "I" ? "I'm not" : `${s.w} ${be}n't`;
    const b = build([[s.w, "S"], [be, "Be"], ["not", "Neg"], [adj, "C"]]);
    return rewriteQ(`rbn:${s.w}:${adj}`, E("Phủ định với to be", "Negative with be"), E("Viết lại thành câu phủ định", "Make the sentence negative"),
      `${s.w} ${be} ${adj}.`, [b.text, `${neg} ${adj}.`], b.roles, "S + am/is/are + not + …",
      E(`Với to be, chỉ cần thêm “not” ngay sau am/is/are: ${s.w} ${be} not ${adj} (viết tắt: ${neg} ${adj}). Không dùng do/does.`,
        `With “be”, just add “not” after am/is/are: ${s.w} ${be} not ${adj} (short: ${neg} ${adj}). No do/does.`));
  }
  const b = build([[capF(be), "Be"], [lowF(s.w), "S"], [adj, "C"]], "?");
  return rewriteQ(`rbq:${s.w}:${adj}`, E("Câu hỏi với to be", "Questions with be"), E("Viết lại thành câu hỏi Yes/No", "Make it a yes/no question"),
    `${s.w} ${be} ${adj}.`, [b.text], b.roles, "Am/Is/Are + S + …?",
    E(`Câu hỏi với to be: đảo am/is/are lên trước chủ ngữ: ${b.text}`, `Questions with “be”: move am/is/are before the subject: ${b.text}`));
}

/* ---------- Tìm lỗi sai ---------- */
function gErr(lv) {
  const kinds = lv >= 3 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6];
  const kind = pick(kinds);
  let segs, bad, fix, ex, full, skill;
  const { s, v, o, t } = svo(kind === 2 || kind === 6 ? "past" : "pres");
  if (kind === 0 || kind === 1) {
    const s2 = kind === 0 ? pick(G_SUBJ.filter(x => x.n === "3s")) : pick(G_SUBJ.filter(x => x.n !== "3s"));
    const right = vP(s2, v), wrong = kind === 0 ? v.b : v.s;
    segs = [s2.w, wrong, o[0], t[0]]; bad = 1; fix = right; full = `${s2.w} ${right} ${o[0]} ${t[0]}.`; skill = E("Hiện tại đơn", "Present simple");
    ex = kind === 0 ? E(`“${s2.w}” là ngôi 3 số ít → ${v.b} phải thêm -s/-es: ${v.s}.`, `“${s2.w}” is third-person singular → ${v.b} needs -s/-es: ${v.s}.`)
      : E(`“${s2.w}” không phải ngôi 3 số ít → động từ không thêm -s: ${v.b}.`, `“${s2.w}” is not third-person singular → no -s: ${v.b}.`);
  } else if (kind === 2) {
    const wrong = v.irr && Math.random() < 0.6 ? v.b + (v.b.endsWith("e") ? "d" : "ed") : v.b;
    segs = [s.w, wrong, o[0], t[0]]; bad = 1; fix = v.p; full = `${s.w} ${v.p} ${o[0]} ${t[0]}.`; skill = E("Quá khứ đơn", "Past simple");
    ex = E(`“${t[0]}” → quá khứ đơn. ${v.irr ? `“${v.b}” bất quy tắc: ${v.p} (không phải “${v.b}ed”).` : `${v.b} → ${v.p}.`}`, `“${t[0]}” → past simple. ${v.irr ? `“${v.b}” is irregular: ${v.p}.` : `${v.b} → ${v.p}.`}`);
  } else if (kind === 3) {
    const [tt] = pick([["every day"], ["every morning"], ["every weekend"]]);
    const wrongT = tt.replace(/(day|morning|weekend)$/, "$1s");
    segs = [s.w, vP(s, v), o[0], wrongT]; bad = 3; fix = tt; full = `${s.w} ${vP(s, v)} ${o[0]} ${tt}.`; skill = E("Trạng từ tần suất", "Time expressions");
    ex = E(`“every” luôn đi với danh từ số ít: ${tt} (không phải “${wrongT}”).`, `“every” is followed by a singular noun: ${tt}, not “${wrongT}”.`);
  } else if (kind === 4) {
    const [sg, , , ] = pick(G_NOUNS.filter(n => n[0] !== n[1]));
    const right = art(sg), wrong = right === "a" ? "an" : "a";
    segs = ["I", "have", `${wrong} ${sg}`, "in my bag"]; bad = 2; fix = `${right} ${sg}`; full = `I have ${right} ${sg} in my bag.`; skill = E("Mạo từ a / an", "Articles a / an");
    ex = E(`“${sg}” bắt đầu bằng ${right === "an" ? "nguyên âm" : "phụ âm"} → ${right} ${sg}.`, `“${sg}” starts with a ${right === "an" ? "vowel" : "consonant"} sound → ${right} ${sg}.`);
  } else if (kind === 5) {
    const [sg, pl] = pick(G_NOUNS.filter(n => n[0] !== n[1])), n = 2 + rnd(4);
    if (Math.random() < 0.5) { segs = ["There is", NUM_W[n], pl, "in the box"]; bad = 0; fix = "There are"; ex = E(`“${NUM_W[n]} ${pl}” số nhiều → There are.`, `“${NUM_W[n]} ${pl}” is plural → There are.`); }
    else { segs = ["There are", NUM_W[n], sg, "in the box"]; bad = 2; fix = pl; ex = E(`Sau “${NUM_W[n]}” danh từ số nhiều: ${sg} → ${pl}.`, `After “${NUM_W[n]}” use the plural: ${sg} → ${pl}.`); }
    full = `There are ${NUM_W[n]} ${pl} in the box.`; skill = E("There is / There are", "There is / There are");
  } else if (kind === 6) {
    const wrong = Math.random() < 0.5 ? v.p : v.s;
    segs = ["Did", lowF(s.w), wrong, `${o[0]} ${t[0]}`]; bad = 2; fix = v.b; full = `Did ${lowF(s.w)} ${v.b} ${o[0]} ${t[0]}?`; skill = E("Câu hỏi quá khứ", "Past questions");
    ex = E(`Sau “Did” động từ về nguyên mẫu: ${v.b} (dấu hiệu quá khứ đã nằm ở “did”).`, `After “Did” use the base form: ${v.b} (“did” already shows the past).`);
  } else if (kind === 7) {
    const [A, B, adjs] = pick(G_COMPARE), a = adjOf(pick(adjs));
    if (a[4] !== "long" && Math.random() < 0.6) { segs = [A, "is", `more ${a[0]}`, `than ${B}`]; bad = 2; fix = a[1]; }
    else { segs = [A, "is", a[1], `then ${B}`]; bad = 3; fix = `than ${B}`; }
    full = `${A} is ${a[1]} than ${B}.`; skill = E("So sánh hơn", "Comparatives");
    ex = bad === 2 ? E(`“${a[0]}” là tính từ ngắn → ${a[1]}, không dùng “more ${a[0]}”.`, `“${a[0]}” is short → ${a[1]}, not “more ${a[0]}”.`) : E("So sánh hơn dùng “than”, không phải “then”.", "Comparisons use “than”, not “then”.");
  } else {
    const s3 = pick(G_SUBJ), p = pick(G_PERFECT), [tm] = pick(G_PERF_TIME), have = s3.n === "3s" ? "has" : "have";
    if (p[0] === "know" && Math.random() < 0.6) { segs = [s3.w, have, "knew", `${p[2]} ${tm}`]; bad = 2; fix = "known"; ex = E("Sau have/has dùng V3: know → knew (V2) → known (V3).", "After have/has use V3: know → knew (V2) → known (V3)."); }
    else { segs = [s3.w, have === "has" ? "have" : "has", p[1], `${p[2]} ${tm}`]; bad = 1; fix = have; ex = E(`Hiện tại hoàn thành: have/has + V3. “${s3.w}” ${s3.n === "3s" ? "là ngôi 3 số ít → has" : "→ have"}.`, `Present perfect: have/has + V3. “${s3.w}” ${s3.n === "3s" ? "is third-person singular → has" : "→ have"}.`); }
    full = `${s3.w} ${have} ${p[1]} ${p[2]} ${tm}.`; skill = E("Hiện tại hoàn thành", "Present perfect");
  }
  if (!full) return null;
  const qtext = segs.join(" ") + (kind === 6 ? "?" : ".");
  return { k: "error", sig: `err:${qtext}`, skill, segs, end: kind === 6 ? "?" : ".", opts: segs.map((_, i) => "ABCD"[i]), ans: "ABCD"[bad], fix, full,
    ex: E(`Lỗi ở ${"ABCD"[bad]}: “${segs[bad]}” → “${fix}”. ${ex.vi} Câu đúng: ${full}`, `The mistake is ${"ABCD"[bad]}: “${segs[bad]}” → “${fix}”. ${ex.en} Correct: ${full}`) };
}

/* =========================================================
   CẤP 3 — NGƯỜI LỚN
   ========================================================= */
function gTenseMix() {
  const tense = pick(["pres", "past", "cont", "fut"]);
  let x, forms;
  do { // bỏ qua động từ có hiện tại = quá khứ (I read / I read) để không trùng đáp án
    x = svo(tense);
    forms = { pres: vP(x.s, x.v), past: x.v.p, cont: `${beP(x.s)} ${x.v.ing}`, fut: `will ${x.v.b}` };
  } while (new Set(Object.values(forms)).size < 4);
  const { s, v, o, t } = x;
  const st = { pres: s.n === "3s" ? ST.ps3 : ST.psPl, past: ST.past, cont: ST.cont, fut: ST.fut }[tense];
  return { k: "mc", sig: `tm:${s.w}:${v.b}:${t[0]}`, skill: E("Chọn thì", "Choosing tenses"), q: `${s.w} ___ ${o[0]} ${t[0]}.`,
    opts: shuffle(Object.values(forms)), ans: forms[tense], full: `${s.w} ${forms[tense]} ${o[0]} ${t[0]}.`, st,
    ex: E(`“${t[0]}” là ${tenseWhy[tense].vi} → ${st}: ${forms[tense]}.`, `“${t[0]}” is a ${tenseWhy[tense].en} → ${st}: ${forms[tense]}.`) };
}
function gFuture() {
  const { s, v, o, t } = svo("fut");
  const goingTo = `${beP(s)} going to ${v.b}`;
  return fillQ(`fu:${s.w}:${v.b}:${o[0]}`, E("Tương lai", "Future"), s.w, v.b, `${o[0]} ${t[0]}.`, [`will ${v.b}`, goingTo], ["M", "V"],
    `${s.w} will ${v.b} ${o[0]} ${t[0]}.`, viJoin(s.vi, "sẽ", v.vi, o[1], t[1]) + ".", ST.fut,
    E(`“${t[0]}” → tương lai: will + V nguyên mẫu (will ${v.b}). Kế hoạch đã định cũng có thể dùng “${goingTo}”.`,
      `“${t[0]}” → future: will + base verb (will ${v.b}). For a plan you can also say “${goingTo}”.`));
}
function gPerf() {
  const s = pick(G_SUBJ), [b, pp, rest, vi] = pick(G_PERFECT), [tm, tvi] = pick(G_PERF_TIME);
  const have = s.n === "3s" ? "has" : "have";
  const f = FORM[b];
  return fillQ(`pf:${s.w}:${b}:${tm}`, E("Hiện tại hoàn thành", "Present perfect"), s.w, b, `${rest} ${tm}.`, [`${have} ${pp}`], ["Aux", "V"],
    `${s.w} ${have} ${pp} ${rest} ${tm}.`, viJoin(s.vi, "đã", vi, tvi) + ".", ST.perf,
    E(`“${tm}” (for + khoảng thời gian / since + mốc) → hiện tại hoàn thành: have/has + V3. “${s.w}” → ${have}; ${b} → ${pp}${f && f.irr ? " (bất quy tắc)" : ""}.`,
      `“${tm}” (for + a period / since + a point) → present perfect: have/has + V3. “${s.w}” → ${have}; ${b} → ${pp}${f && f.irr ? " (irregular)" : ""}.`));
}
function gComp() {
  const [A, B, adjs, Avi, Bvi] = pick(G_COMPARE), a = adjOf(pick(adjs));
  const r = adjRule({ a: a[0], c: a[1], s: a[2], t: a[4] }, a[1]);
  return fillQ(`cp:${A}:${a[0]}`, E("So sánh hơn", "Comparatives"), `${A} is`, a[0], `than ${B}.`, [a[1]], ["Adj"],
    `${A} is ${a[1]} than ${B}.`, `${Avi} ${a[3]} hơn ${Bvi}.`, ST.comp, r);
}
function gSup() {
  const [fr, tail, adjs, frVi, tailVi] = pick(G_SUPER), a = adjOf(pick(adjs));
  const r = adjRule({ a: a[0], c: a[1], s: a[2], t: a[4] }, a[2]);
  return fillQ(`sp:${fr}:${a[0]}`, E("So sánh nhất", "Superlatives"), `${fr} the`, a[0], `${tail}.`, [a[2]], ["Adj"],
    `${fr} the ${a[2]} ${tail}.`, `${frVi} ${a[3]} ${tailVi}.`, ST.sup, r);
}
function gCond() {
  const [s1, b1, s1f, r1, s2, b2, r2, vi] = pick(G_COND);
  const third = /^(it|she|he|Lan)$/.test(s1);
  const v1 = third ? s1f : b1;
  const why = E(`Câu điều kiện loại 1 (điều có thể xảy ra): If + hiện tại đơn, S + will + V nguyên mẫu.`, `First conditional (a real possibility): If + present simple, S + will + base verb.`);
  if (Math.random() < 0.5)
    return fillQ(`cd1:${s1}:${b1}`, E("Câu điều kiện loại 1", "First conditional"), `If ${s1}`, b1, `${r1}, ${s2} will ${b2} ${r2}.`, [v1], ["V"],
      `If ${s1} ${v1} ${r1}, ${s2} will ${b2} ${r2}.`, vi, ST.cond,
      E(`${why.vi} Mệnh đề if dùng hiện tại đơn (không dùng will): “${s1}” → ${v1}.`, `${why.en} The if-clause uses the present simple (no will): “${s1}” → ${v1}.`));
  return fillQ(`cd2:${s1}:${b2}`, E("Câu điều kiện loại 1", "First conditional"), `If ${s1} ${v1} ${r1}, ${s2}`, b2, `${r2}.`, [`will ${b2}`], ["M", "V"],
    `If ${s1} ${v1} ${r1}, ${s2} will ${b2} ${r2}.`, vi, ST.cond,
    E(`${why.vi} Mệnh đề chính: will + ${b2}.`, `${why.en} Main clause: will + ${b2}.`));
}
const adjOf = n => G_ADJ.find(x => x[0] === n);
const vViOf = b => (G_VERBS.find(v => v.b === b) || {}).vi || "";
function passiveParts(p) {
  const [obj, pl, b, agent, time] = p;
  const v = FORM[b].forms;
  return { obj, be: pl ? "were" : "was", pp: v.pp, p: v.p, agent, time };
}
function gPassive() {
  const P = pick(G_PASSIVE), x = passiveParts(P);
  return fillQ(`ps:${x.obj}`, E("Câu bị động", "Passive voice"), x.obj, P[2], `by ${x.agent} ${x.time}.`, [`${x.be} ${x.pp}`], ["Be", "V"],
    `${x.obj} ${x.be} ${x.pp} by ${x.agent} ${x.time}.`, `${P[5]} đã được ${P[6]} ${vViOf(P[2])}.`, ST.pas,
    E(`Có “by ${x.agent}” và chủ ngữ “${x.obj}” là vật chịu tác động → bị động. Quá khứ (${x.time}) → was/were + V3; “${x.obj}” ${P[1] ? "số nhiều → were" : "số ít → was"}; ${P[2]} → ${x.pp}.`,
      `“by ${x.agent}” and the subject “${x.obj}” receives the action → passive. Past (${x.time}) → was/were + V3; “${x.obj}” is ${P[1] ? "plural → were" : "singular → was"}; ${P[2]} → ${x.pp}.`));
}
function gRwPassive() {
  const P = pick(G_PASSIVE), x = passiveParts(P);
  const b = build([[x.obj, "S"], [x.be, "Be"], [x.pp, "V"], ["by", "By"], [x.agent, "By"], [x.time, "T"]]);
  return rewriteQ(`rps:${x.obj}`, E("Câu bị động", "Passive voice"), E("Viết lại sang câu bị động, bắt đầu bằng từ đã cho", "Rewrite in the passive, starting with the given words"),
    `${capF(x.agent)} ${x.p} ${lowF(x.obj)} ${x.time}. → ${x.obj} …`, [b.text], b.roles, ST.pas,
    E(`Bị động quá khứ: tân ngữ “${lowF(x.obj)}” lên làm chủ ngữ + ${x.be} + V3 (${x.pp}) + by + người làm (${x.agent}). Trạng ngữ thời gian giữ ở cuối.`,
      `Past passive: the object “${lowF(x.obj)}” becomes the subject + ${x.be} + V3 (${x.pp}) + by + doer (${x.agent}). The time phrase stays at the end.`));
}
function gRwNegPast() {
  const { s, v, o, t } = svo("past");
  const b = build([[s.w, "S"], ["didn't", "Aux"], [v.b, "V"], [o[0], "O"], [t[0], "T"]]);
  return rewriteQ(`rnpa:${s.w}:${v.b}:${o[0]}`, E("Phủ định quá khứ đơn", "Past simple negative"), E("Viết lại thành câu phủ định", "Make the sentence negative"),
    `${s.w} ${v.p} ${o[0]} ${t[0]}.`, [b.text, `${s.w} did not ${v.b} ${o[0]} ${t[0]}.`], b.roles, ST.negPast,
    E(`Phủ định quá khứ: S + didn't + V nguyên mẫu (mọi chủ ngữ). ${v.p} → ${v.b} vì “did” đã mang nghĩa quá khứ.`,
      `Past negative: S + didn't + base verb (all subjects). ${v.p} → ${v.b} because “did” already carries the past.`));
}
function gRwQPast() {
  const { s, v, o, t } = svo("past");
  const b = build([["Did", "Aux"], [lowF(s.w), "S"], [v.b, "V"], [o[0], "O"], [t[0], "T"]], "?");
  return rewriteQ(`rqpa:${s.w}:${v.b}:${o[0]}`, E("Câu hỏi quá khứ đơn", "Past simple question"), E("Viết lại thành câu hỏi Yes/No", "Make it a yes/no question"),
    `${s.w} ${v.p} ${o[0]} ${t[0]}.`, [b.text], b.roles, ST.qPast,
    E(`Câu hỏi quá khứ: Did + S + V nguyên mẫu …? ${v.p} → ${v.b}.`, `Past question: Did + S + base verb …? ${v.p} → ${v.b}.`));
}
function gOrder3() {
  const kind = rnd(4);
  if (kind === 0) {
    const s = pick(G_SUBJ), [b, pp, rest, vi] = pick(G_PERFECT), [tm, tvi] = pick(G_PERF_TIME), have = s.n === "3s" ? "has" : "have";
    return orderQ(build([[s.w, "S"], [have, "Aux"], [pp, "V"], [rest, "O"], [tm, "T"]]), viJoin(s.vi, "đã", vi, tvi) + ".", "o3", E("Sắp xếp câu", "Word order"), null, ST.perf);
  }
  if (kind === 1) {
    const [A, B, adjs, Avi, Bvi] = pick(G_COMPARE), a = adjOf(pick(adjs));
    return orderQ(build([[A, "S"], ["is", "Be"], [a[1], "Adj"], ["than", "Than"], [B, "O"]]), `${Avi} ${a[3]} hơn ${Bvi}.`, "o3", E("Sắp xếp câu", "Word order"), null, ST.comp);
  }
  if (kind === 2) {
    const P = pick(G_PASSIVE), x = passiveParts(P);
    return orderQ(build([[x.obj, "S"], [x.be, "Be"], [x.pp, "V"], ["by", "By"], [x.agent, "By"], [x.time, "T"]]), `${P[5]} đã được ${P[6]} ${vViOf(P[2])}.`, "o3", E("Sắp xếp câu", "Word order"), null, ST.pas);
  }
  const { s, v, o, t } = svo("fut");
  return orderQ(build([[s.w, "S"], ["will", "M"], [v.b, "V"], [o[0], "O"], [t[0], "T"]]), viJoin(s.vi, "sẽ", v.vi, o[1], t[1]) + ".", "o3", E("Sắp xếp câu", "Word order"), null, ST.fut);
}

/* =========================================================
   GHÉP ĐỀ
   ========================================================= */
const TEST_LEVELS = {
  1: { gens: [gPic, gListen, gPic, gAan1, gPlural1, gBe1, gThis, gColor, gOrder1], sizes: [10, 15, 20] },
  2: { gens: [() => gVocab(2), gBe2, gPsMc, gPsFill, gPcFill, gPastMc, gPastFill, gPlural2, gAan2, gPrep, gPoss, gThere, gCan, gOrder2, gRwNegPs, gRwQPs, gRwBe, () => gErr(2)], sizes: [10, 20, 30] },
  3: { gens: [() => gVocab(3), gTenseMix, gPastFill, gPcFill, gFuture, gPerf, gComp, gSup, gCond, gPassive, gPrep, gOrder3, gRwNegPast, gRwQPast, gRwPassive, () => gErr(3)], sizes: [10, 20, 30] }
};
const SECTION_ORDER = ["pic", "listen", "mc", "fill", "error", "order", "rewrite"];

function makeTest(level, count, { print = false } = {}) {
  const seen = new Set(state.testSeen || []);
  const used = new Set();
  const gens = TEST_LEVELS[level].gens.filter(g => !(print && g === gListen));
  const qs = [];
  let bag = [];
  for (let guard = 0; qs.length < count && guard < count * 60; guard++) {
    if (!bag.length) bag = shuffle(gens);
    const g = bag.pop();
    let q = null;
    for (let i = 0; i < 25; i++) {           // ưu tiên câu chưa gặp ở các đề trước
      const c = g();
      if (c && !used.has(c.sig) && !seen.has(c.sig)) { q = c; break; }
    }
    if (!q) for (let i = 0; i < 25; i++) {   // hết câu mới thì cho phép câu đã gặp, nhưng không trùng trong đề
      const c = g();
      if (c && !used.has(c.sig)) { q = c; break; }
    }
    if (q) { used.add(q.sig); qs.push(q); }
  }
  qs.sort((a, b) => SECTION_ORDER.indexOf(a.k) - SECTION_ORDER.indexOf(b.k));
  state.testSeen = [...(state.testSeen || []), ...used].slice(-4000);
  const code = level + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  return { code, level, created: Date.now(), qs, ans: qs.map(() => null), done: false, printed: print };
}
