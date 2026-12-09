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

function getAiKey() { try { return localStorage.getItem(AI_KEY_STORE) || ""; } catch (e) { return ""; } }
function setAiKey(k) { try { k ? localStorage.setItem(AI_KEY_STORE, k) : localStorage.removeItem(AI_KEY_STORE); } catch (e) { /* bỏ qua */ } aiClientCache = null; }
const aiEnabled = () => !!getAiKey();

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

  return aiCall({ system: AI_SYSTEM, messages: [{ role: "user", content: prompt }] });
}

/** Gọi Claude, trả về chữ. Lỗi được đổi thành AiError có thông báo dễ hiểu. */
async function aiCall({ system, messages, maxTokens = 4000, effort = "low" }) {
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

/* ---------- Ô nhập khoá API (dùng ở Phiên dịch và Trò chuyện với AI) ---------- */
function aiKeyHTML() {
  return `
    <label class="muted" style="font-size:13px">${tr("Khoá API Claude", "Claude API key")}
      <input type="password" id="aiKey" placeholder="sk-ant-…" autocomplete="off" spellcheck="false">
    </label>
    <button class="btn primary" id="aiSave">${tr("Lưu & bật", "Save & turn on")}</button>
    <p class="muted" style="font-size:12px;margin:0">
      ${tr("Lấy khoá tại", "Get a key at")} <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com</a> ${tr("(cần nạp tiền, tính phí theo lượt dùng — mỗi câu ngắn chỉ vài phần nghìn đô-la).", "(prepaid credit, billed per use — a short sentence costs a fraction of a cent).")}
      ${tr("Khoá chỉ lưu trên thiết bị này, không có trong file sao lưu. Không dùng app trên máy người khác khi đã lưu khoá.", "The key is stored only on this device and is not in backups. Don't save your key on someone else's device.")}
    </p>`;
}
function bindAiKey(onChange) {
  if (!$("#aiSave")) return;
  $("#aiSave").onclick = async () => {
    const k = $("#aiKey").value.trim();
    if (!/^sk-ant-/.test(k)) { toast(tr("Khoá API thường bắt đầu bằng sk-ant-", "API keys usually start with sk-ant-")); return; }
    setAiKey(k);
    $("#aiSave").disabled = true; $("#aiSave").textContent = tr("Đang kiểm tra…", "Checking…");
    try { await aiTranslate("Xin chào", "vi", "en"); toast(tr("Đã bật AI ✔", "AI is on ✔")); onChange(); }
    catch (e) {
      if (e.code === "auth") { setAiKey(""); toast(e.message); onChange(); }
      else { toast(e.message + tr(" — khoá vẫn được lưu", " — the key is still saved")); onChange(); }
    }
  };
}

/* ---------- Khung cài đặt (dùng trong màn hình Phiên dịch) ---------- */
function aiSettingsHTML() {
  const on = aiEnabled();
  return `
    <details class="card ai-box" ${on ? "" : "open"}>
      <summary><b>🤖 ${tr("Dịch thông minh bằng AI", "Smart AI translation")}</b> <span class="ai-chip ${on ? "on" : ""}">${on ? tr("Đang bật", "On") : tr("Chưa bật", "Off")}</span></summary>
      <p class="muted" style="font-size:14px;margin:10px 0">
        ${tr("Dùng AI Claude để dịch <b>theo ngữ cảnh</b> cuộc trò chuyện: chọn cách xưng hô, giọng điệu phù hợp, dịch thành ngữ tự nhiên — không dịch từng chữ. Khi chưa bật, app dùng Google Dịch như bình thường.", "Uses Claude AI to translate <b>in the context</b> of the conversation: fitting pronouns and tone, natural idioms — not word for word. When it is off, the app uses Google Translate as usual.")}
      </p>
      <div class="form-grid">
        <label class="muted" style="font-size:13px">${tr("Giọng điệu", "Tone")}
          <select id="aiTone">${Object.entries(AI_TONES).map(([k, v]) => `<option value="${k}" ${state.aiTone === k ? "selected" : ""}>${tr(v.vi, v.ui)}</option>`).join("")}</select>
        </label>
        <label class="muted" style="font-size:13px">${tr("Tình huống (không bắt buộc)", "Situation (optional)")}
          <input type="text" id="aiSituation" value="${esc(state.aiSituation || "")}" placeholder="${tr("vd: hỏi đường ở sân bay, nói chuyện với đồng nghiệp…", "e.g. asking directions at the airport, talking with a colleague…")}">
        </label>
        ${on ? `
          <div class="row"><button class="btn" id="aiTest">${tr("Kiểm tra kết nối", "Test connection")}</button><button class="btn bad" id="aiRemove">${tr("Gỡ khoá API", "Remove API key")}</button></div>`
        : aiKeyHTML()}
      </div>
    </details>`;
}
function bindAiSettings(onChange) {
  $("#aiTone").onchange = e => { state.aiTone = e.target.value; save(); };
  $("#aiSituation").onchange = e => { state.aiSituation = e.target.value.trim(); save(); };
  bindAiKey(onChange);
  if ($("#aiRemove")) $("#aiRemove").onclick = () => { setAiKey(""); toast(tr("Đã gỡ khoá API", "API key removed")); onChange(); };
  if ($("#aiTest")) $("#aiTest").onclick = async () => {
    $("#aiTest").disabled = true;
    try { const t = await aiTranslate("Anh ơi, cho em hỏi nhà vệ sinh ở đâu ạ?", "vi", "en", { tone: state.aiTone }); toast(tr("Kết nối tốt: ", "Connected: ") + t); }
    catch (e) { toast(e.message); }
    $("#aiTest").disabled = false;
  };
}
