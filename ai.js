/* =========================================================
   DỊCH THÔNG MINH BẰNG AI (Claude) — dịch theo ngữ cảnh, tự nhiên như người bản xứ
   Dùng khoá API của chính người dùng, chỉ lưu trên thiết bị này.
   ========================================================= */

const AI_KEY_STORE = "hoc-tieng-anh-ai-key"; // để riêng, không nằm trong file sao lưu
const AI_MODEL = "claude-opus-5-5";
const AI_SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.14.0/+esm";

const AI_TONES = {
  natural: { vi: "Tự nhiên", ui: "Natural", en: "natural, everyday conversational" },
  polite: { vi: "Lịch sự", ui: "Polite", en: "polite and respectful (e.g. talking to a stranger, staff, or an older person)" },
  casual: { vi: "Thân mật", ui: "Casual", en: "casual and friendly (talking to a friend or someone younger)" },
  formal: { vi: "Trang trọng", ui: "Formal", en: "formal and professional (work, business, official settings)" }
};

const AI_SYSTEM = `You are an expert Vietnamese–English interpreter helping a Vietnamese learner of English communicate in real conversations.

Translate the latest utterance into the target language so it sounds the way a fluent native speaker would naturally say it in this situation, rather than word for word:
- Keep the exact meaning, intent and emotional tone. Do not add or drop information.
- Use the conversation so far and the situation to resolve pronouns, omitted subjects, references and ambiguous words.
- Vietnamese to English: carry the politeness and feeling of Vietnamese pronouns and particles (anh, chị, em, ạ, nhé, à, nha...) into natural English wording instead of translating them literally.
- English to Vietnamese: choose the pronouns (tôi, mình, bạn, anh, chị, em...) and sentence-final particles that fit the relationship and register, and avoid stiff, machine-like phrasing.
- Render idioms and slang as equivalent expressions in the target language.
- The text may come from speech recognition. If a word is clearly misheard, translate what the speaker most likely meant.

Reply with only the translation: no quotation marks, notes, explanations or alternatives.`;

/* ---------- Các công cụ AI có thể chọn (Trò chuyện tự do) ----------
   model: tên model mặc định — người dùng sửa được trong app khi nhà cung cấp đổi tên */
const AI_PROVIDERS = {
  claude: { name: "Claude", by: "Anthropic", icon: "🟠", model: AI_MODEL, keyRe: /^sk-ant-/, keyPh: "sk-ant-…",
    url: "https://platform.claude.com/settings/keys", host: "platform.claude.com", free: false,
    note: E("Trò chuyện tự nhiên, sửa lỗi kỹ. Trả phí theo lượt.", "Very natural, careful corrections. Pay per use.") },
  openai: { name: "ChatGPT", by: "OpenAI", icon: "🟢", model: "gpt-4o-mini", keyRe: /^sk-/, keyPh: "sk-…",
    url: "https://platform.openai.com/api-keys", host: "platform.openai.com", free: false,
    endpoint: "https://api.openai.com/v1/chat/completions", maxField: "max_completion_tokens",
    note: E("Khoá API riêng (khác tài khoản ChatGPT Plus). Trả phí theo lượt.", "Needs an API key (separate from ChatGPT Plus). Pay per use.") },
  gemini: { name: "Gemini", by: "Google", icon: "🔵", model: "gemini-2.5-flash", keyRe: /^(AIza|AQ\.)/, keyPh: "AIza… / AQ.…",
    url: "https://aistudio.google.com/apikey", host: "aistudio.google.com", free: true,
    note: E("Có gói miễn phí (giới hạn số lượt mỗi ngày). Lấy khoá bằng tài khoản Google.", "Free tier (daily limits). Get a key with a Google account.") },
  groq: { name: "Groq", by: "Llama", icon: "⚡", model: "llama-3.3-70b-versatile", keyRe: /^gsk_/, keyPh: "gsk_…",
    url: "https://console.groq.com/keys", host: "console.groq.com", free: true,
    endpoint: "https://api.groq.com/openai/v1/chat/completions", maxField: "max_tokens",
    note: E("Rất nhanh, có gói miễn phí. Sửa lỗi kém kỹ hơn một chút.", "Very fast, free tier. Corrections a bit less careful.") },
  openrouter: { name: "OpenRouter", by: E("nhiều AI", "many AIs"), icon: "🌐", model: "openrouter/auto", keyRe: /^sk-or-/, keyPh: "sk-or-…",
    url: "https://openrouter.ai/keys", host: "openrouter.ai", free: false,
    endpoint: "https://openrouter.ai/api/v1/chat/completions", maxField: "max_tokens",
    note: E("Một khoá dùng được hàng trăm model (DeepSeek, Mistral, Qwen…). Gõ tên model muốn dùng.", "One key for hundreds of models (DeepSeek, Mistral, Qwen…). Type the model name you want.") }
};
const aiKeyStore = p => (p === "claude" ? AI_KEY_STORE : AI_KEY_STORE + "-" + p);
function getAiKey(p = "claude") { try { return localStorage.getItem(aiKeyStore(p)) || ""; } catch (e) { return ""; } }
function setAiKey(k, p = "claude") { try { k ? localStorage.setItem(aiKeyStore(p), k) : localStorage.removeItem(aiKeyStore(p)); } catch (e) { /* bỏ qua */ } if (p === "claude") aiClientCache = null; }
const aiEnabled = (p = "claude") => !!getAiKey(p);
const aiProvName = p => { const v = AI_PROVIDERS[p] || AI_PROVIDERS.claude; return `${v.icon} ${v.name}`; };
function aiModel(p) { return ((state.aiModels || {})[p] || "").trim() || AI_PROVIDERS[p].model; }

let aiSdk = null, aiClientCache = null;
async function aiClient() {
  if (!aiSdk) aiSdk = (await import(AI_SDK_URL)).default;
  if (!aiClientCache) aiClientCache = new aiSdk({ apiKey: getAiKey(), dangerouslyAllowBrowser: true, maxRetries: 1, timeout: 60_000 });
  return { Anthropic: aiSdk, client: aiClientCache };
}

const LANG_NAME = { vi: "Vietnamese", en: "English" };

/**
 * Dịch theo ngữ cảnh.
 * history: [{src, dst, from}] — các câu trước trong cuộc trò chuyện
 * situation: mô tả tình huống (tuỳ chọn), tone: khoá trong AI_TONES
 */
async function aiTranslate(text, from, to, { history = [], situation = "", tone = "natural" } = {}) {
  const convo = history.slice(-6).map(h => `[${h.from.toUpperCase()}] ${h.src}\n  → [${(h.from === "vi" ? "en" : "vi").toUpperCase()}] ${h.dst}`).join("\n");
  const prompt =
`Situation: ${situation || "not specified"}
Register: ${(AI_TONES[tone] || AI_TONES.natural).en}
${convo ? `Conversation so far (oldest first):\n${convo}\n` : ""}
Translate this ${LANG_NAME[from]} utterance into ${LANG_NAME[to]}:
<utterance>${text}</utterance>`;

  return aiCall({ system: AI_SYSTEM, messages: [{ role: "user", content: prompt }], provider: aiTransProv() });
}

/** Gọi AI (mặc định Claude), trả về chữ. Lỗi được đổi thành AiError có thông báo dễ hiểu. */
async function aiCall({ system, messages, maxTokens = 4000, effort = "low", provider = "claude" }) {
  if (provider !== "claude" && AI_PROVIDERS[provider]) return aiCallHttp(provider, { system, messages, maxTokens });
  const { Anthropic, client } = await aiClient();
  try {
    const res = await client.beta.messages.create({
      model: AI_MODEL,
      max_tokens: maxTokens,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // nếu bị từ chối vì bộ lọc an toàn, máy chủ tự chạy lại trên model dự phòng
      output_config: { effort }, // câu ngắn: ưu tiên nhanh
      system,
      messages
    });
    if (res.stop_reason === "refusal") throw new AiError("refusal", tr("AI từ chối trả lời nội dung này", "The AI declined to answer this"));
    const out = res.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
    if (!out) throw new AiError("empty", tr("AI không trả lời", "The AI returned nothing"));
    return out;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("auth", tr("Khoá API không đúng hoặc đã bị thu hồi", "The API key is wrong or has been revoked"));
    if (e instanceof Anthropic.PermissionDeniedError) throw new AiError("auth", tr("Khoá API không có quyền dùng model này", "This API key can't use this model"));
    if (e instanceof Anthropic.RateLimitError) throw new AiError("rate", tr("Gửi quá nhiều yêu cầu, thử lại sau ít phút", "Too many requests — try again in a few minutes"));
    if (e instanceof Anthropic.APIConnectionError) throw new AiError("network", tr("Không kết nối được tới AI", "Could not reach the AI"));
    if (e instanceof Anthropic.APIError) throw new AiError("api", `${tr("Lỗi AI", "AI error")} (${e.status ?? "?"})`);
    throw new AiError("other", tr("Không dùng được AI lúc này", "AI is not available right now"));
  }
}
class AiError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

/** Gọi ChatGPT / Groq / OpenRouter (cùng kiểu OpenAI) hoặc Gemini qua HTTP.
    Nếu model không còn (nhà cung cấp đổi tên), tự hỏi danh sách model và chọn model hợp nhất. */
async function aiCallHttp(p, opts) {
  try { return await aiCallHttpOnce(p, opts); }
  catch (e) {
    if (e.code !== "model" || !["gemini", "groq", "openai"].includes(p)) throw e;
    const m = bestChatModel(p, await aiListModels(p));
    if (!m || m === aiModel(p)) throw e;
    state.aiModels = { ...(state.aiModels || {}), [p]: m }; save();
    toast(tr(`Model cũ không còn — đã tự chuyển sang ${m}`, `Old model is gone — switched to ${m}`));
    if ($("#acModel")) $("#acModel").value = m;
    return aiCallHttpOnce(p, opts);
  }
}
/** Danh sách model mà khoá này dùng được (để tự chọn hoặc gợi ý). */
async function aiListModels(p) {
  const v = AI_PROVIDERS[p], key = getAiKey(p);
  if (!key || p === "claude") return [];
  try {
    if (p === "gemini") {
      const u = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000";
      let r = await fetch(u, { headers: { "x-goog-api-key": key } });
      if (!r.ok && !/^AIza/.test(key)) r = await fetch(u, { headers: { Authorization: "Bearer " + key } });
      if (!r.ok) return [];
      const d = await r.json();
      return (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name.replace(/^models\//, ""));
    }
    const r = await fetch(v.endpoint.replace(/\/chat\/completions$/, "") + "/models", { headers: { Authorization: "Bearer " + key } });
    if (!r.ok) return [];
    const d = await r.json();
    return (d.data || []).map(m => m.id);
  } catch (e) { return []; }
}
/** Chọn model trò chuyện tốt nhất: ưu tiên bản ổn định, nhanh (flash/mini), số phiên bản mới nhất. */
function bestChatModel(p, ids) {
  const bad = /(image|tts|audio|live|embed|vision|robotics|computer|native|transcri|realtime|search|moderation|whisper|dall|guard|learnlm|gemma|aqa|imagen|veo|lyria|instruct|codex|o\d-|-o\d|deep-research|oss)/i;
  let c = ids.filter(id => !bad.test(id));
  if (p === "gemini") c = c.filter(id => /gemini/i.test(id));
  if (p === "openai") c = c.filter(id => /^gpt-/i.test(id));
  const stable = c.filter(id => !/(preview|exp|experimental|\d{4}-\d{2}-\d{2}|\d{4}$)/i.test(id));
  const pool = stable.length ? stable : c;
  const score = id => {
    const ver = parseFloat((id.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]) || 0;
    return (/flash|mini|versatile|instant/i.test(id) ? 1000 : 0) - (/lite|nano/i.test(id) ? 400 : 0) + ver * 10 + (/latest/i.test(id) ? 1 : 0);
  };
  return pool.sort((a, b) => score(b) - score(a))[0] || "";
}

async function aiCallHttpOnce(p, { system, messages, maxTokens }) {
  const v = AI_PROVIDERS[p], key = getAiKey(p), model = aiModel(p);
  if (!key) throw new AiError("auth", tr(`Chưa có khoá API ${v.name}`, `No ${v.name} API key yet`));
  let url, headers = { "Content-Type": "application/json" }, body;
  if (p === "gemini") {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    headers["x-goog-api-key"] = key;
    body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }))
    };
  } else {
    url = v.endpoint;
    headers.Authorization = "Bearer " + key;
    if (p === "openrouter") headers["X-Title"] = "Hoc Tieng Anh";
    body = { model, messages: [{ role: "system", content: system }, ...messages], [v.maxField]: maxTokens };
  }
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60_000);
  let res, data;
  try {
    res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: ctl.signal });
    data = await res.json().catch(() => ({}));
    // Khoá Google kiểu mới (không bắt đầu bằng AIza): nếu bị từ chối thì thử gửi dạng Bearer
    if (p === "gemini" && !/^AIza/.test(key) && (res.status === 401 || res.status === 403 || res.status === 400)) {
      const h2 = { "Content-Type": "application/json", Authorization: "Bearer " + key };
      const r2 = await fetch(url, { method: "POST", headers: h2, body: JSON.stringify(body), signal: ctl.signal });
      if (r2.ok || r2.status === 429 || r2.status === 404) { res = r2; data = await r2.json().catch(() => ({})); }
    }
  } catch (e) {
    throw new AiError("network", tr(`Không kết nối được tới ${v.name}`, `Could not reach ${v.name}`));
  } finally { clearTimeout(timer); }
  if (!res.ok) {
    const msg = String((data.error && (data.error.message || data.error)) || "").slice(0, 140);
    if (res.status === 401 || (res.status === 400 && /api key/i.test(msg))) throw new AiError("auth", tr(`Khoá API ${v.name} không đúng hoặc đã bị thu hồi`, `The ${v.name} API key is wrong or revoked`));
    if (res.status === 403) throw new AiError("auth", tr(`Khoá ${v.name} không có quyền dùng model “${model}”`, `This ${v.name} key can't use the model “${model}”`));
    if (res.status === 404) throw new AiError("model", tr(`Không tìm thấy model “${model}” — sửa tên model trong phần chọn công cụ AI`, `Model “${model}” not found — fix the model name in the AI tool settings`));
    if (res.status === 402) throw new AiError("rate", tr(`Tài khoản ${v.name} hết tiền / hết hạn mức`, `Your ${v.name} account is out of credit`));
    if (res.status === 429) throw new AiError("rate", tr(`${v.name}: quá nhiều yêu cầu hoặc hết lượt miễn phí, thử lại sau`, `${v.name}: too many requests or free quota used up — try again later`));
    throw new AiError("api", `${tr("Lỗi", "Error")} ${v.name} (${res.status})${msg ? ": " + msg : ""}`);
  }
  let out = "";
  if (p === "gemini") {
    const c = (data.candidates || [])[0];
    if (!c && data.promptFeedback && data.promptFeedback.blockReason) throw new AiError("refusal", tr("AI từ chối trả lời nội dung này", "The AI declined to answer this"));
    out = c && c.content && c.content.parts ? c.content.parts.map(x => x.text || "").join("") : "";
  } else {
    const c = (data.choices || [])[0];
    out = c && c.message ? c.message.content || "" : "";
  }
  out = out.replace(/<think>[\s\S]*?<\/think>/g, "").trim(); // bỏ phần “suy nghĩ” của một số model
  if (!out) throw new AiError("empty", tr("AI không trả lời", "The AI returned nothing"));
  return out;
}

/* ---------- Ô nhập khoá API (dùng ở Phiên dịch và Trò chuyện với AI) ---------- */
function aiKeyHTML(p = "claude") {
  const v = AI_PROVIDERS[p];
  return `
    <label class="muted" style="font-size:13px">${tr("Khoá API", "API key")} ${v.name}
      <input type="password" id="aiKey" placeholder="${v.keyPh}" autocomplete="off" spellcheck="false">
    </label>
    <button class="btn primary" id="aiSave">${tr("Lưu & bật", "Save & turn on")}</button>
    <p class="muted" style="font-size:12px;margin:0">
      ${tr("Lấy khoá tại", "Get a key at")} <a href="${v.url}" target="_blank" rel="noopener">${v.host}</a>
      ${v.free ? tr("(có gói miễn phí, giới hạn số lượt).", "(free tier with limits).") : tr("(cần nạp tiền, tính phí theo lượt dùng — mỗi câu ngắn chỉ vài phần nghìn đô-la).", "(prepaid credit, billed per use — a short sentence costs a fraction of a cent).")}
      ${tr("Khoá chỉ lưu trên thiết bị này, không có trong file sao lưu. Không dùng app trên máy người khác khi đã lưu khoá.", "The key is stored only on this device and is not in backups. Don't save your key on someone else's device.")}
    </p>`;
}
function bindAiKey(onChange, p = "claude") {
  if (!$("#aiSave")) return;
  const v = AI_PROVIDERS[p];
  $("#aiSave").onclick = async () => {
    const k = $("#aiKey").value.trim();
    if (k.length < 20 || /\s/.test(k)) { toast(tr("Khoá API chưa đúng — hãy sao chép lại toàn bộ khoá", "That doesn't look like a full API key — copy the whole key again")); return; }
    // Nhà cung cấp có thể đổi dạng khoá: không chặn, chỉ nhắc rồi vẫn thử kết nối thật
    if (!v.keyRe.test(k)) toast(tr(`Khoá có dạng lạ — đang thử kết nối với ${v.name}…`, `Unusual key format — testing it with ${v.name}…`));
    setAiKey(k, p);
    $("#aiSave").disabled = true; $("#aiSave").textContent = tr("Đang kiểm tra…", "Checking…");
    try {
      await aiCall({ provider: p, system: "Reply with the single word OK.", messages: [{ role: "user", content: "Hi" }], maxTokens: 200 });
      toast(tr(`Đã bật ${v.name} ✔`, `${v.name} is on ✔`)); onChange();
    } catch (e) {
      if (e.code === "auth") { setAiKey("", p); toast(e.message); onChange(); }
      else { toast(e.message + tr(" — khoá vẫn được lưu", " — the key is still saved")); onChange(); }
    }
  };
}

/* ---------- Khung cài đặt (dùng trong màn hình Phiên dịch) ---------- */
// Công cụ AI dùng để dịch: lựa chọn của người dùng, nếu chưa chọn thì lấy công cụ đầu tiên đã có khoá
function aiTransProv() {
  if (AI_PROVIDERS[state.aiTransProv]) return state.aiTransProv;
  return Object.keys(AI_PROVIDERS).find(k => aiEnabled(k)) || "claude";
}
const aiTransOn = () => aiEnabled(aiTransProv());
function aiSettingsHTML() {
  const pv = aiTransProv(), v = AI_PROVIDERS[pv];
  const on = aiEnabled(pv);
  return `
    <details class="card ai-box" ${on ? "" : "open"}>
      <summary><b>🤖 ${tr("Dịch thông minh bằng AI", "Smart AI translation")}</b> <span class="ai-chip ${on ? "on" : ""}">${on ? `${tr("Đang bật", "On")} · ${v.icon} ${v.name}` : tr("Chưa bật", "Off")}</span></summary>
      <p class="muted" style="font-size:14px;margin:10px 0">
        ${tr("Dùng AI để dịch <b>theo ngữ cảnh</b> cuộc trò chuyện: chọn cách xưng hô, giọng điệu phù hợp, dịch thành ngữ tự nhiên — không dịch từng chữ. Khi chưa bật, app dùng Google Dịch như bình thường.", "Uses AI to translate <b>in the context</b> of the conversation: fitting pronouns and tone, natural idioms — not word for word. When it is off, the app uses Google Translate as usual.")}
      </p>
      <div class="muted" style="font-size:13px;margin-bottom:6px">${tr("Chọn công cụ AI", "Choose an AI tool")}</div>
      <div class="ac-provs">${Object.entries(AI_PROVIDERS).map(([k, p]) => `
        <button class="card ac-prov ${k === pv ? "active" : ""}" data-tprov="${k}">
          <b>${p.icon} ${p.name}</b><small>${esc(typeof p.by === "string" ? p.by : T2(p.by))}</small>
          <span class="ac-badge ${aiEnabled(k) ? "on" : p.free ? "free" : ""}">${aiEnabled(k) ? "✔ " + tr("Đã có khoá", "Key saved") : p.free ? tr("Miễn phí", "Free tier") : tr("Trả phí", "Paid")}</span>
        </button>`).join("")}
      </div>
      <div class="muted" style="font-size:13px;margin:8px 0 10px">${esc(T2(v.note))}</div>
      <div class="form-grid">
        <label class="muted" style="font-size:13px">${tr("Giọng điệu", "Tone")}
          <select id="aiTone">${Object.entries(AI_TONES).map(([k, v]) => `<option value="${k}" ${state.aiTone === k ? "selected" : ""}>${tr(v.vi, v.ui)}</option>`).join("")}</select>
        </label>
        <label class="muted" style="font-size:13px">${tr("Tình huống (không bắt buộc)", "Situation (optional)")}
          <input type="text" id="aiSituation" value="${esc(state.aiSituation || "")}" placeholder="${tr("vd: hỏi đường ở sân bay, nói chuyện với đồng nghiệp…", "e.g. asking directions at the airport, talking with a colleague…")}">
        </label>
        ${on ? `
          ${pv === "claude" ? "" : `<label class="muted" style="font-size:13px">${tr("Model", "Model")}
            <input type="text" id="aiTModel" list="aiTModelList" value="${esc(aiModel(pv))}" placeholder="${esc(v.model)}" autocomplete="off" spellcheck="false"><datalist id="aiTModelList"></datalist>
          </label>`}
          <div class="row"><button class="btn" id="aiTest">${tr("Kiểm tra kết nối", "Test connection")}</button><button class="btn bad" id="aiRemove">${tr("Gỡ khoá API", "Remove API key")}</button></div>`
        : aiKeyHTML(pv)}
      </div>
    </details>`;
}
function bindAiSettings(onChange) {
  $("#aiTone").onchange = e => { state.aiTone = e.target.value; save(); };
  $("#aiSituation").onchange = e => { state.aiSituation = e.target.value.trim(); save(); };
  const pv = aiTransProv();
  bindAiKey(onChange, pv);
  document.querySelectorAll("[data-tprov]").forEach(b => b.onclick = () => { state.aiTransProv = b.dataset.tprov; save(); onChange(); setTimeout(() => { const d = $(".ai-box"); if (d) d.open = true; }, 0); });
  if ($("#aiRemove")) $("#aiRemove").onclick = () => { setAiKey("", pv); toast(tr("Đã gỡ khoá API", "API key removed")); onChange(); };
  if ($("#aiTModel")) {
    $("#aiTModel").onchange = e => { state.aiModels = { ...(state.aiModels || {}), [pv]: e.target.value.trim() }; save(); };
    aiListModels(pv).then(ids => {
      if (!ids.length || !$("#aiTModelList")) return;
      $("#aiTModelList").innerHTML = ids.map(id => `<option value="${esc(id)}">`).join("");
      const best = bestChatModel(pv, ids);
      if (pv !== "openrouter" && best && !ids.includes(aiModel(pv))) {
        state.aiModels = { ...(state.aiModels || {}), [pv]: best }; save();
        $("#aiTModel").value = best;
        toast(tr(`Model cũ không còn — đã tự chọn ${best}`, `Old model is gone — picked ${best}`));
      }
    });
  }
  if ($("#aiTest")) $("#aiTest").onclick = async () => {
    $("#aiTest").disabled = true;
    try { const t = await aiTranslate("Anh ơi, cho em hỏi nhà vệ sinh ở đâu ạ?", "vi", "en", { tone: state.aiTone }); toast(tr("Kết nối tốt: ", "Connected: ") + t); }
    catch (e) { toast(e.message); }
    $("#aiTest").disabled = false;
  };
}
