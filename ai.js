/* =========================================================
   DỊCH THÔNG MINH BẰNG AI (Claude) — dịch theo ngữ cảnh, tự nhiên như người bản xứ
   Dùng khoá API của chính người dùng, chỉ lưu trên thiết bị này.
   ========================================================= */

const AI_KEY_STORE = "hoc-tieng-anh-ai-key"; // để riêng, không nằm trong file sao lưu
const AI_MODEL = "claude-opus-5-5";
const AI_SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.14.0/+esm";

const AI_TONES = {
  natural: { vi: "Tự nhiên", en: "natural, everyday conversational" },
  polite: { vi: "Lịch sự", en: "polite and respectful (e.g. talking to a stranger, staff, or an older person)" },
  casual: { vi: "Thân mật", en: "casual and friendly (talking to a friend or someone younger)" },
  formal: { vi: "Trang trọng", en: "formal and professional (work, business, official settings)" }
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
  const { Anthropic, client } = await aiClient();
  const convo = history.slice(-6).map(h => `[${h.from.toUpperCase()}] ${h.src}\n  → [${(h.from === "vi" ? "en" : "vi").toUpperCase()}] ${h.dst}`).join("\n");
  const prompt =
`Situation: ${situation || "not specified"}
Register: ${(AI_TONES[tone] || AI_TONES.natural).en}
${convo ? `Conversation so far (oldest first):\n${convo}\n` : ""}
Translate this ${LANG_NAME[from]} utterance into ${LANG_NAME[to]}:
<utterance>${text}</utterance>`;

  try {
    const res = await client.beta.messages.create({
      model: AI_MODEL,
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // nếu bị từ chối vì bộ lọc an toàn, máy chủ tự chạy lại trên model dự phòng
      output_config: { effort: "low" }, // câu ngắn: ưu tiên nhanh
      system: AI_SYSTEM,
      messages: [{ role: "user", content: prompt }]
    });
    if (res.stop_reason === "refusal") throw new AiError("refusal", "AI từ chối dịch câu này");
    const out = res.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
    if (!out) throw new AiError("empty", "AI không trả về bản dịch");
    return out;
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("auth", "Khoá API không đúng hoặc đã bị thu hồi");
    if (e instanceof Anthropic.PermissionDeniedError) throw new AiError("auth", "Khoá API không có quyền dùng model này");
    if (e instanceof Anthropic.RateLimitError) throw new AiError("rate", "Gửi quá nhiều yêu cầu, thử lại sau ít phút");
    if (e instanceof Anthropic.APIConnectionError) throw new AiError("network", "Không kết nối được tới AI");
    if (e instanceof Anthropic.APIError) throw new AiError("api", `Lỗi AI (${e.status ?? "?"})`);
    throw new AiError("other", "Không dùng được AI lúc này");
  }
}
class AiError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

/* ---------- Khung cài đặt (dùng trong màn hình Phiên dịch) ---------- */
function aiSettingsHTML() {
  const on = aiEnabled();
  return `
    <details class="card ai-box" ${on ? "" : "open"}>
      <summary><b>🤖 Dịch thông minh bằng AI</b> <span class="ai-chip ${on ? "on" : ""}">${on ? "Đang bật" : "Chưa bật"}</span></summary>
      <p class="muted" style="font-size:14px;margin:10px 0">
        Dùng AI Claude để dịch <b>theo ngữ cảnh</b> cuộc trò chuyện: chọn cách xưng hô, giọng điệu phù hợp, dịch thành ngữ tự nhiên — không dịch từng chữ.
        Khi chưa bật, app dùng Google Dịch như bình thường.
      </p>
      <div class="form-grid">
        <label class="muted" style="font-size:13px">Giọng điệu
          <select id="aiTone">${Object.entries(AI_TONES).map(([k, v]) => `<option value="${k}" ${state.aiTone === k ? "selected" : ""}>${v.vi}</option>`).join("")}</select>
        </label>
        <label class="muted" style="font-size:13px">Tình huống (không bắt buộc)
          <input type="text" id="aiSituation" value="${esc(state.aiSituation || "")}" placeholder="vd: hỏi đường ở sân bay, nói chuyện với đồng nghiệp…">
        </label>
        ${on ? `
          <div class="row"><button class="btn" id="aiTest">Kiểm tra kết nối</button><button class="btn bad" id="aiRemove">Gỡ khoá API</button></div>`
        : `
          <label class="muted" style="font-size:13px">Khoá API Claude
            <input type="password" id="aiKey" placeholder="sk-ant-…" autocomplete="off" spellcheck="false">
          </label>
          <button class="btn primary" id="aiSave">Lưu & bật</button>
          <p class="muted" style="font-size:12px;margin:0">
            Lấy khoá tại <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com</a> (cần nạp tiền, tính phí theo lượt dịch — mỗi câu ngắn chỉ vài phần nghìn đô-la).
            Khoá chỉ lưu trên thiết bị này, không có trong file sao lưu. Không dùng app trên máy người khác khi đã lưu khoá.
          </p>`}
      </div>
    </details>`;
}
function bindAiSettings(onChange) {
  $("#aiTone").onchange = e => { state.aiTone = e.target.value; save(); };
  $("#aiSituation").onchange = e => { state.aiSituation = e.target.value.trim(); save(); };
  if ($("#aiSave")) $("#aiSave").onclick = async () => {
    const k = $("#aiKey").value.trim();
    if (!/^sk-ant-/.test(k)) { toast("Khoá API thường bắt đầu bằng sk-ant-"); return; }
    setAiKey(k);
    $("#aiSave").disabled = true; $("#aiSave").textContent = "Đang kiểm tra…";
    try { await aiTranslate("Xin chào", "vi", "en"); toast("Đã bật dịch bằng AI ✔"); onChange(); }
    catch (e) {
      if (e.code === "auth") { setAiKey(""); toast(e.message); onChange(); }
      else { toast(e.message + " — khoá vẫn được lưu"); onChange(); }
    }
  };
  if ($("#aiRemove")) $("#aiRemove").onclick = () => { setAiKey(""); toast("Đã gỡ khoá API"); onChange(); };
  if ($("#aiTest")) $("#aiTest").onclick = async () => {
    $("#aiTest").disabled = true;
    try { const t = await aiTranslate("Anh ơi, cho em hỏi nhà vệ sinh ở đâu ạ?", "vi", "en", { tone: state.aiTone }); toast("Kết nối tốt: " + t); }
    catch (e) { toast(e.message); }
    $("#aiTest").disabled = false;
  };
}
