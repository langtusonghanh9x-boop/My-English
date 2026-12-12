/* =========================================================
   ĐĂNG KÝ / ĐĂNG NHẬP + QUẢN TRỊ (dùng Firebase, miễn phí)
   - Người dùng đăng ký bằng email hoặc số điện thoại + mật khẩu.
   - Người đầu tiên đăng ký trở thành quản trị viên (chủ app).
   - Quản trị viên: duyệt / khoá / xoá người dùng, chọn chế độ đăng ký,
     bắt buộc đăng nhập mới dùng app.
   - Tiến độ học tự đồng bộ theo tài khoản (điện thoại ↔ máy tính).
   Khi FIREBASE_CONFIG để trống, app chạy như cũ (không cần đăng nhập).
   ========================================================= */

const CLOUD = typeof FIREBASE_CONFIG !== "undefined" && !!FIREBASE_CONFIG;
const FB_VER = "11.0.2";
const CLOUD_CACHE = "hoc-tieng-anh-cloud"; // nhớ trạng thái đăng nhập + cấu hình để mở app nhanh
const PHONE_DOMAIN = "sdt.hoctienganh.app"; // số điện thoại được đổi thành “email nội bộ” để đăng nhập bằng mật khẩu

// Trạng thái tài khoản trên máy này
const cloud = {
  ready: false,      // đã biết đăng nhập hay chưa
  user: null,        // { uid, email }
  profile: null,     // hồ sơ trong Firestore: { name, email, phone, method, status, role, … }
  config: null,      // cấu hình app do quản trị viên đặt: { owner, admins, mode, requireLogin }
  syncAt: 0, syncing: false, syncErr: "",
  ...(() => { try { const c = JSON.parse(localStorage.getItem(CLOUD_CACHE) || "{}"); return { config: c.config || null, profile: c.profile || null }; } catch (e) { return {}; } })()
};
function cloudCache() {
  try { localStorage.setItem(CLOUD_CACHE, JSON.stringify({ config: cloud.config, profile: cloud.profile })); } catch (e) { /* bỏ qua */ }
}

/* ---------- Lớp nối với Firebase (gom lại một chỗ để dễ thay / chạy thử) ---------- */
let FB = null;
async function fbLoad() {
  if (FB) return FB;
  const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
  const [{ initializeApp }, A, S] = await Promise.all([
    import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")
  ]);
  const app = initializeApp(FIREBASE_CONFIG), auth = A.getAuth(app), db = S.getFirestore(app);
  A.useDeviceLanguage && A.useDeviceLanguage(auth);
  const ref = path => S.doc(db, ...path.split("/"));
  FB = {
    signUp: (email, pw) => A.createUserWithEmailAndPassword(auth, email, pw).then(c => c.user),
    signIn: (email, pw) => A.signInWithEmailAndPassword(auth, email, pw).then(c => c.user),
    signOut: () => A.signOut(auth),
    reset: email => A.sendPasswordResetEmail(auth, email),
    changePw: async (oldPw, newPw) => {
      const u = auth.currentUser;
      await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, oldPw));
      await A.updatePassword(u, newPw);
    },
    onAuth: cb => A.onAuthStateChanged(auth, cb),
    get: async path => { const s = await S.getDoc(ref(path)); return s.exists() ? s.data() : null; },
    set: (path, data) => S.setDoc(ref(path), data),
    update: (path, data) => S.updateDoc(ref(path), data),
    del: path => S.deleteDoc(ref(path)),
    list: async coll => (await S.getDocs(S.collection(db, coll))).docs.map(d => ({ id: d.id, ...d.data() }))
  };
  return FB;
}

/* ---------- Thông báo lỗi dễ hiểu ---------- */
function authErr(e) {
  const c = (e && (e.code || e.message)) || "";
  const M = {
    "auth/email-already-in-use": ["Email / số điện thoại này đã có tài khoản — hãy đăng nhập", "This email / phone already has an account — sign in instead"],
    "auth/invalid-email": ["Email chưa đúng", "Invalid email"],
    "auth/invalid-credential": ["Sai tài khoản hoặc mật khẩu", "Wrong account or password"],
    "auth/wrong-password": ["Sai mật khẩu", "Wrong password"],
    "auth/user-not-found": ["Chưa có tài khoản này — hãy đăng ký", "No such account — register first"],
    "auth/weak-password": ["Mật khẩu cần ít nhất 6 ký tự", "Password needs at least 6 characters"],
    "auth/too-many-requests": ["Thử sai quá nhiều lần, đợi vài phút rồi thử lại", "Too many attempts — wait a few minutes"],
    "auth/network-request-failed": ["Không có mạng — kiểm tra kết nối", "No connection — check your network"],
    "auth/operation-not-allowed": ["Quản trị viên chưa bật đăng nhập Email/Mật khẩu trong Firebase", "Email/Password sign-in is not enabled in Firebase"],
    "auth/requires-recent-login": ["Hãy đăng nhập lại rồi thử", "Please sign in again and retry"],
    "permission-denied": ["Không có quyền làm việc này", "You don't have permission to do this"],
    "unavailable": ["Không kết nối được máy chủ", "Can't reach the server"]
  };
  for (const k in M) if (c.includes(k)) return tr(M[k][0], M[k][1]);
  return tr("Có lỗi: ", "Error: ") + String(c).replace(/^Firebase:\s*/, "").slice(0, 120);
}

/* ---------- Email hoặc số điện thoại ---------- */
function parseIdent(raw) {
  const s = String(raw || "").trim();
  if (s.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? { method: "email", email: s.toLowerCase(), label: s.toLowerCase() } : null;
  let d = s.replace(/[\s.()-]/g, "");
  if (!/^\+?\d{8,15}$/.test(d)) return null;
  d = d.replace(/^\+/, "");
  if (d.startsWith("0")) d = "84" + d.slice(1); // số Việt Nam 0xxx → 84xxx
  return { method: "phone", phone: "+" + d, email: `${d}@${PHONE_DOMAIN}`, label: "+" + d };
}
const identOf = p => p ? (p.method === "phone" ? p.phone : p.email) : "";
const isAdminProfile = () => !!(cloud.user && cloud.config && (cloud.config.owner === cloud.user.uid || (cloud.config.admins || []).includes(cloud.user.uid)));
const cloudActive = () => !!(cloud.user && cloud.profile && cloud.profile.status === "active");
/** Có phải bắt đăng nhập trước khi dùng app không */
const forceLogin = () => typeof ALWAYS_REQUIRE_LOGIN !== "undefined" && ALWAYS_REQUIRE_LOGIN;
const loginRequired = () => CLOUD && (forceLogin() || !!(cloud.config && cloud.config.requireLogin)) && !(cloud.profile && cloud.profile.status === "active" && (cloud.user || !cloud.ready));

/* ---------- Khởi động ---------- */
async function authInit() {
  if (!CLOUD) return;
  try { await fbLoad(); }
  catch (e) { cloud.ready = true; cloud.syncErr = tr("Không tải được Firebase (mất mạng?)", "Couldn't load Firebase (offline?)"); return; }
  FB.get("config/app").then(c => { cloud.config = c; cloudCache(); authReroute(); }).catch(() => {});
  FB.onAuth(async u => {
    cloud.user = u ? { uid: u.uid, email: u.email } : null;
    if (!u) { cloud.profile = null; cloud.ready = true; cloudCache(); authReroute(); return; }
    try { await loadProfile(); }
    catch (e) {
      if (e && e.code === "closed") { toast(tr("Quản trị viên đang đóng đăng ký", "Registration is closed by the admin")); FB.signOut(); return; }
      cloud.syncErr = authErr(e);
    }
    cloud.ready = true; cloudCache();
    if (cloudActive()) await cloudPull();
    authReroute();
  });
}
/** Vẽ lại màn hình hiện tại khi trạng thái đăng nhập thay đổi */
let authNext = ""; // màn hình người dùng định mở trước khi bị yêu cầu đăng nhập
function authReroute() {
  const cur = location.hash.slice(1) || "home";
  if (loginRequired() && cur !== "account") return go("account");
  // Vừa đăng nhập / được duyệt xong → vào học luôn
  if (cur === "account" && authNext && cloudActive()) { const n = authNext; authNext = ""; return go(n); }
  if (["account", "admin", "home"].includes(cur)) go(cur);
  updateAcctBtn();
}

/** Đọc (hoặc tạo) hồ sơ người dùng sau khi đăng nhập */
async function loadProfile() {
  const uid = cloud.user.uid, extra = authPending || {};
  authPending = null;
  if (!cloud.config) cloud.config = await FB.get("config/app");
  let p = await FB.get("users/" + uid);
  if (!p) {
    // Chưa có quản trị viên → người này là chủ app
    if (!cloud.config) {
      cloud.config = { owner: uid, admins: [], mode: "approval", requireLogin: false, createdAt: Date.now() };
      await FB.set("config/app", cloud.config);
    }
    const owner = cloud.config.owner === uid;
    if (!owner && cloud.config.mode === "closed") throw { code: "closed" };
    const id = extra.ident || parseIdent(cloud.user.email.endsWith("@" + PHONE_DOMAIN) ? "+" + cloud.user.email.split("@")[0] : cloud.user.email);
    p = {
      name: extra.name || state.userName || (id ? id.label : ""), method: id.method,
      email: id.method === "email" ? id.email : "", phone: id.method === "phone" ? id.phone : "",
      role: owner ? "admin" : "user", status: owner || cloud.config.mode === "open" ? "active" : "pending",
      createdAt: Date.now(), lastLogin: Date.now(), stats: {}
    };
    await FB.set("users/" + uid, p);
  } else {
    FB.update("users/" + uid, { lastLogin: Date.now() }).catch(() => {});
  }
  cloud.profile = p;
  if (p.name && !state.userName) { state.userName = p.name; save(); }
}

/* ---------- Đồng bộ tiến độ học ---------- */
const CLOUD_SKIP = ["cloudSync"]; // không gửi lên
function cloudPack() {
  const o = {}; for (const k in state) if (!CLOUD_SKIP.includes(k)) o[k] = state[k];
  return JSON.stringify(o);
}
async function cloudPull() {
  const uid = cloud.user.uid, mine = state.cloudSync || {};
  try {
    const r = await FB.get("progress/" + uid);
    if (r && r.data && (mine.uid !== uid || (r.updatedAt || 0) > (mine.at || 0))) {
      const keepLang = state.uiLang;
      state = { ...JSON.parse(r.data), uiLang: keepLang, cloudSync: { uid, at: r.updatedAt || Date.now() } };
      saveLocal();
      if (typeof applyAge === "function") applyAge();
      cloud.syncAt = r.updatedAt || Date.now();
      toast(tr("Đã tải tiến độ học từ tài khoản ☁️", "Progress loaded from your account ☁️"));
    } else await cloudPush();
  } catch (e) { cloud.syncErr = authErr(e); }
}
let cloudTimer = null;
let authPending = null; // tên + email/sđt vừa nhập ở form đăng ký, dùng khi tạo hồ sơ
/** Gọi mỗi khi lưu: gửi tiến độ lên sau vài giây (gộp nhiều lần lưu) */
function cloudSaveSoon() {
  if (!CLOUD || !cloudActive()) return;
  clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudPush, 4000);
}
async function cloudPush() {
  if (!cloudActive() || cloud.syncing) return;
  clearTimeout(cloudTimer);
  const uid = cloud.user.uid, at = Date.now();
  cloud.syncing = true;
  try {
    await FB.set("progress/" + uid, { data: cloudPack(), updatedAt: at });
    state.cloudSync = { uid, at }; saveLocal();
    cloud.syncAt = at; cloud.syncErr = "";
    const learned = Object.values(state.progress || {}).filter(p => p && p.box >= 1).length;
    FB.update("users/" + uid, { stats: { stars: state.stars || 0, streak: (state.streak || {}).count || 0, learned, level: state.level || 0 } }).catch(() => {});
  } catch (e) { cloud.syncErr = authErr(e); }
  cloud.syncing = false;
  const el = $("#syncInfo"); if (el) el.textContent = syncText();
}
function syncText() {
  if (cloud.syncErr) return "⚠️ " + cloud.syncErr;
  if (!cloud.syncAt && !(state.cloudSync || {}).at) return tr("Chưa đồng bộ", "Not synced yet");
  const t = new Date(cloud.syncAt || state.cloudSync.at);
  return tr("☁️ Đã đồng bộ lúc ", "☁️ Synced at ") + t.toLocaleTimeString(state.uiLang === "en" ? "en-GB" : "vi-VN", { hour: "2-digit", minute: "2-digit" }) + " " + t.toLocaleDateString(state.uiLang === "en" ? "en-GB" : "vi-VN");
}

/* ---------- Nút tài khoản ở trang chủ + thanh điều hướng ---------- */
if (CLOUD) {
  const nav = document.getElementById("nav");
  if (nav) nav.insertAdjacentHTML("beforeend", `<button data-view="account"><span class="ic">👤</span><span>${tr("Tài khoản", "Account")}</span></button>`);
}
function acctBtnHTML() {
  if (!CLOUD) return "";
  const p = cloud.profile, n = p && p.name ? p.name.trim()[0].toUpperCase() : "👤";
  return `<button class="btn icon acct-btn ${cloudActive() ? "on" : ""}" id="acctBtn" title="${tr("Tài khoản", "Account")}">${esc(n)}</button>`;
}
function updateAcctBtn() { const b = $("#acctBtn"); if (b) b.outerHTML = acctBtnHTML(), $("#acctBtn").onclick = () => go("account"); }

/* ---------- Màn hình Tài khoản: đăng nhập / đăng ký / hồ sơ ---------- */
let authTab = "login";
function accountView() {
  if (!CLOUD) return render(`
    <h1>👤 ${tr("Tài khoản", "Account")}</h1>
    <div class="card">
      <p>${tr("App đang chạy <b>không cần đăng nhập</b>: tiến độ học lưu trên từng máy.", "The app runs <b>without sign-in</b>: progress is saved on each device.")}</p>
      <p class="muted" style="font-size:14px">${tr("Quản trị viên có thể bật đăng ký / đăng nhập (email hoặc số điện thoại), duyệt người dùng và đồng bộ tiến độ giữa các máy bằng Firebase miễn phí — xem file <b>HUONG-DAN-DANG-NHAP.md</b> trong mã nguồn.", "The admin can enable sign-up / sign-in (email or phone), approve users and sync progress across devices with free Firebase — see <b>HUONG-DAN-DANG-NHAP.md</b> in the source.")}</p>
    </div>`);
  if (!cloud.ready && !cloud.user) {
    render(`<h1>👤 ${tr("Tài khoản", "Account")}</h1><div class="card muted">${tr("Đang kết nối…", "Connecting…")} ${cloud.syncErr ? "<br>⚠️ " + esc(cloud.syncErr) : ""}</div>`);
    return;
  }
  if (!cloud.user) return authForm();
  const p = cloud.profile || {}, st = p.status;
  const badge = { active: ["on", tr("Đang hoạt động", "Active")], pending: ["", tr("Chờ duyệt", "Pending")], blocked: ["bad", tr("Đã khoá", "Blocked")] }[st] || ["", "?"];
  render(`
    <h1>👤 ${tr("Tài khoản", "Account")}</h1>
    ${st === "pending" ? `<div class="card auth-note">⏳ ${tr("Tài khoản đang <b>chờ quản trị viên duyệt</b>. Khi được duyệt, bấm “Kiểm tra lại”.", "Your account is <b>waiting for admin approval</b>. Once approved, tap “Check again”.")}
      <div class="row" style="margin-top:8px"><button class="btn" id="reCheck">↻ ${tr("Kiểm tra lại", "Check again")}</button></div></div>` : ""}
    ${st === "blocked" ? `<div class="card auth-note bad">🚫 ${tr("Tài khoản đã bị <b>khoá</b>. Hãy liên hệ quản trị viên.", "This account is <b>blocked</b>. Please contact the admin.")}</div>` : ""}
    <div class="card acct-card">
      <div class="row" style="gap:12px;flex-wrap:nowrap">
        <div class="acct-ava">${esc((p.name || "?").trim()[0] || "?").toUpperCase()}</div>
        <div class="grow" style="min-width:0">
          <b style="font-size:18px">${esc(p.name || "")}</b>
          <div class="muted" style="font-size:14px;overflow-wrap:anywhere">${p.method === "phone" ? "📱" : "📧"} ${esc(identOf(p))}</div>
          <div class="row" style="gap:6px;margin-top:4px"><span class="ai-chip ${badge[0]}">${badge[1]}</span>${isAdminProfile() ? `<span class="ai-chip on">👑 ${tr("Quản trị viên", "Admin")}</span>` : ""}</div>
        </div>
      </div>
      ${st === "active" ? `<p class="muted" id="syncInfo" style="font-size:14px;margin:12px 0 0">${esc(syncText())}</p>` : ""}
      <div class="row" style="margin-top:12px">
        ${st === "active" ? `<button class="btn" id="syncNow">☁️ ${tr("Đồng bộ ngay", "Sync now")}</button>` : ""}
        ${isAdminProfile() ? `<button class="btn primary" id="toAdmin">⚙️ ${tr("Quản trị", "Admin")}</button>` : ""}
        <button class="btn bad" id="signOut">${tr("Đăng xuất", "Sign out")}</button>
      </div>
    </div>
    <details class="card">
      <summary><b>✏️ ${tr("Sửa tên & đổi mật khẩu", "Edit name & password")}</b></summary>
      <div class="form-grid" style="margin-top:10px">
        <label class="muted" style="font-size:13px">${tr("Tên hiển thị", "Display name")}<input type="text" id="pfName" value="${esc(p.name || "")}" maxlength="40"></label>
        <button class="btn" id="pfSave">${tr("Lưu tên", "Save name")}</button>
        <label class="muted" style="font-size:13px">${tr("Mật khẩu hiện tại", "Current password")}<input type="password" id="pwOld" autocomplete="current-password"></label>
        <label class="muted" style="font-size:13px">${tr("Mật khẩu mới (ít nhất 6 ký tự)", "New password (6+ characters)")}<input type="password" id="pwNew" autocomplete="new-password"></label>
        <button class="btn" id="pwSave">${tr("Đổi mật khẩu", "Change password")}</button>
      </div>
    </details>`);
  if ($("#reCheck")) $("#reCheck").onclick = async () => { try { await loadProfile(); cloudCache(); if (cloudActive()) { await cloudPull(); toast(tr("Đã được duyệt 🎉", "Approved 🎉")); } else toast(tr("Vẫn đang chờ duyệt", "Still pending")); } catch (e) { toast(authErr(e)); } authReroute(); };
  if ($("#syncNow")) $("#syncNow").onclick = async () => { $("#syncNow").disabled = true; await cloudPull(); accountView(); };
  if ($("#toAdmin")) $("#toAdmin").onclick = () => go("admin");
  $("#signOut").onclick = authSignOut;
  $("#pfSave").onclick = async () => {
    const n = $("#pfName").value.trim(); if (!n) return;
    try { await FB.update("users/" + cloud.user.uid, { name: n }); cloud.profile.name = n; state.userName = n; save(); cloudCache(); toast(tr("Đã lưu tên", "Name saved")); accountView(); }
    catch (e) { toast(authErr(e)); }
  };
  $("#pwSave").onclick = async () => {
    const a = $("#pwOld").value, b = $("#pwNew").value;
    if (b.length < 6) return toast(tr("Mật khẩu mới cần ít nhất 6 ký tự", "New password needs 6+ characters"));
    try { await FB.changePw(a, b); toast(tr("Đã đổi mật khẩu ✔", "Password changed ✔")); $("#pwOld").value = $("#pwNew").value = ""; }
    catch (e) { toast(authErr(e)); }
  };
}

function authForm() {
  const cfg = cloud.config, reg = authTab === "register";
  const closed = cfg && cfg.mode === "closed";
  const note = !cfg ? tr("👑 App chưa có quản trị viên: <b>người đăng ký đầu tiên sẽ là quản trị viên</b>.", "👑 No admin yet: <b>the first person to register becomes the admin</b>.")
    : closed ? tr("🔒 Quản trị viên đang <b>tạm đóng đăng ký</b>. Người đã có tài khoản vẫn đăng nhập được.", "🔒 Registration is <b>closed</b> by the admin. Existing accounts can still sign in.")
    : cfg.mode === "approval" ? tr("📝 Tài khoản mới cần <b>quản trị viên duyệt</b> trước khi dùng.", "📝 New accounts need <b>admin approval</b> before use.")
    : "";
  render(`
    <h1>👤 ${reg ? tr("Đăng ký", "Register") : tr("Đăng nhập", "Sign in")}</h1>
    ${cfg && cfg.requireLogin ? `<p class="muted">${tr("Cần đăng nhập để dùng app.", "Please sign in to use the app.")}</p>` : ""}
    <div class="card auth-card">
      <div class="seg auth-tabs" role="tablist">
        <button data-atab="login" class="${reg ? "" : "active"}">${tr("Đăng nhập", "Sign in")}</button>
        <button data-atab="register" class="${reg ? "active" : ""}">${tr("Đăng ký", "Register")}</button>
      </div>
      ${reg && note ? `<p class="auth-note" style="font-size:14px">${note}</p>` : ""}
      <form class="form-grid" id="authForm" autocomplete="on">
        ${reg ? `<label class="muted" style="font-size:13px">${tr("Họ tên", "Full name")}<input type="text" id="auName" maxlength="40" autocomplete="name" required></label>` : ""}
        <label class="muted" style="font-size:13px">${tr("Email hoặc số điện thoại", "Email or phone number")}
          <input type="text" id="auId" inputmode="email" autocomplete="username" placeholder="${tr("vd: lan@gmail.com hoặc 0912345678", "e.g. lan@gmail.com or 0912345678")}" required></label>
        <label class="muted" style="font-size:13px">${tr("Mật khẩu", "Password")}${reg ? tr(" (ít nhất 6 ký tự)", " (6+ characters)") : ""}
          <span class="pw-wrap"><input type="password" id="auPw" autocomplete="${reg ? "new-password" : "current-password"}" required><button type="button" class="pw-eye" id="auEye" title="${tr("Hiện mật khẩu", "Show password")}">👁</button></span></label>
        ${reg ? `<label class="muted" style="font-size:13px">${tr("Nhập lại mật khẩu", "Repeat password")}<input type="password" id="auPw2" autocomplete="new-password" required></label>` : ""}
        <button class="btn primary big" type="submit" id="auGo" ${reg && closed ? "disabled" : ""}>${reg ? tr("Tạo tài khoản", "Create account") : tr("Đăng nhập", "Sign in")}</button>
        ${reg ? "" : `<button type="button" class="btn link" id="auForgot">${tr("Quên mật khẩu?", "Forgot password?")}</button>`}
      </form>
    </div>
    <p class="muted" style="font-size:13px">${tr("Đăng nhập để giữ tiến độ học khi đổi máy (điện thoại ↔ máy tính). Khoá API AI vẫn chỉ lưu trên máy của bạn.", "Sign in to keep your progress across devices (phone ↔ computer). AI API keys stay on your device only.")}</p>`);
  document.querySelectorAll("[data-atab]").forEach(b => b.onclick = () => { authTab = b.dataset.atab; authForm(); });
  $("#auEye").onclick = () => { const i = $("#auPw"); i.type = i.type === "password" ? "text" : "password"; };
  $("#auId").oninput = e => { e.target.inputMode = /^[\d+\s]/.test(e.target.value) ? "tel" : "email"; };
  if ($("#auForgot")) $("#auForgot").onclick = async () => {
    const id = parseIdent($("#auId").value);
    if (!id) return toast(tr("Nhập email của bạn vào ô trên trước", "Enter your email above first"));
    if (id.method === "phone") return toast(tr("Tài khoản số điện thoại: hãy nhờ quản trị viên hỗ trợ đặt lại", "Phone accounts: ask the admin to help reset"));
    try { await FB.reset(id.email); toast(tr("Đã gửi email đặt lại mật khẩu — kiểm tra hộp thư (cả mục Spam)", "Reset email sent — check your inbox (and Spam)")); }
    catch (e) { toast(authErr(e)); }
  };
  $("#authForm").onsubmit = async ev => {
    ev.preventDefault();
    if (!FB) return toast(tr("Chưa kết nối được máy chủ — kiểm tra mạng rồi mở lại app", "Not connected — check your network and reopen the app"));
    const id = parseIdent($("#auId").value), pw = $("#auPw").value;
    if (!id) return toast(tr("Email hoặc số điện thoại chưa đúng", "Invalid email or phone number"));
    if (reg) {
      const name = $("#auName").value.trim();
      if (!name) return toast(tr("Hãy nhập họ tên", "Please enter your name"));
      if (pw.length < 6) return toast(tr("Mật khẩu cần ít nhất 6 ký tự", "Password needs at least 6 characters"));
      if (pw !== $("#auPw2").value) return toast(tr("Hai mật khẩu chưa giống nhau", "Passwords don't match"));
    }
    $("#auGo").disabled = true;
    try {
      if (reg) {
        authPending = { name: $("#auName").value.trim(), ident: id };
        await FB.signUp(id.email, pw);
      } else await FB.signIn(id.email, pw);
    } catch (e) {
      authPending = null;
      toast(authErr(e));
      if ($("#auGo")) $("#auGo").disabled = false;
    }
  };
}

async function authSignOut() {
  if (!confirm(tr("Đăng xuất khỏi tài khoản trên máy này?", "Sign out on this device?"))) return;
  try { if (cloudActive()) await cloudPush(); } catch (e) { /* bỏ qua */ }
  // Xoá tiến độ của tài khoản khỏi máy (đã lưu trên mây), giữ ngôn ngữ & lứa tuổi
  const keep = { uiLang: state.uiLang, level: state.level, installed: state.installed };
  state = { ...defaultState(), ...keep };
  saveLocal();
  await FB.signOut();
  toast(tr("Đã đăng xuất", "Signed out"));
}

/* ---------- Trang Quản trị ---------- */
let adm = { users: [], filter: "all", q: "", loading: false };
async function adminView() {
  if (!CLOUD || !cloud.user) return go("account");
  if (!isAdminProfile()) { render(`<h1>⚙️ ${tr("Quản trị", "Admin")}</h1><div class="card">${tr("Chỉ quản trị viên mới vào được trang này.", "Only admins can open this page.")}</div>`); return; }
  render(`<h1>⚙️ ${tr("Quản trị", "Admin")}</h1><div class="card muted">${tr("Đang tải danh sách…", "Loading…")}</div>`);
  try {
    const [cfg, users] = await Promise.all([FB.get("config/app"), FB.list("users")]);
    cloud.config = cfg; cloudCache();
    adm.users = users.sort((a, b) => (a.status === "pending" ? -1 : 0) - (b.status === "pending" ? -1 : 0) || (b.createdAt || 0) - (a.createdAt || 0));
  } catch (e) { render(`<h1>⚙️ ${tr("Quản trị", "Admin")}</h1><div class="card">⚠️ ${esc(authErr(e))}</div>`); return; }
  drawAdmin();
}
function drawAdmin() {
  if (location.hash.slice(1) !== "admin") return;
  const cfg = cloud.config || {}, U = adm.users, ownerId = cfg.owner, iAmOwner = cloud.user.uid === ownerId;
  const cnt = s => U.filter(u => u.status === s).length;
  const fmt = t => t ? new Date(t).toLocaleDateString(state.uiLang === "en" ? "en-GB" : "vi-VN") : "—";
  const q = adm.q.toLowerCase();
  const list = U.filter(u => (adm.filter === "all" || u.status === adm.filter) && (!q || [u.name, u.email, u.phone].join(" ").toLowerCase().includes(q)));
  const MODES = [["open", "🟢", tr("Mở tự do", "Open"), tr("Ai đăng ký cũng dùng được ngay", "Anyone can register and use it at once")],
    ["approval", "🟡", tr("Cần duyệt", "Approval"), tr("Đăng ký xong phải chờ bạn duyệt", "New accounts wait for your approval")],
    ["closed", "🔴", tr("Đóng đăng ký", "Closed"), tr("Không nhận người mới", "No new registrations")]];
  const st = { active: ["on", tr("Đang dùng", "Active")], pending: ["", tr("Chờ duyệt", "Pending")], blocked: ["bad", tr("Đã khoá", "Blocked")] };
  render(`
    <div class="row" style="justify-content:space-between"><h1 style="margin:0">⚙️ ${tr("Quản trị", "Admin")}</h1><button class="btn icon" id="admReload">↻ ${tr("Tải lại", "Reload")}</button></div>
    <div class="adm-stats">
      <div class="card"><b>${U.length}</b><span>${tr("Tài khoản", "Accounts")}</span></div>
      <div class="card"><b>${cnt("active")}</b><span>${tr("Đang dùng", "Active")}</span></div>
      <div class="card ${cnt("pending") ? "warn" : ""}"><b>${cnt("pending")}</b><span>${tr("Chờ duyệt", "Pending")}</span></div>
      <div class="card"><b>${cnt("blocked")}</b><span>${tr("Đã khoá", "Blocked")}</span></div>
    </div>
    <div class="card">
      <b>${tr("Chế độ đăng ký", "Registration mode")}</b>
      <div class="ac-provs adm-modes" style="margin-top:8px">${MODES.map(([k, ic, n, d]) => `
        <button class="card ac-prov ${cfg.mode === k ? "active" : ""}" data-mode="${k}"><b>${ic} ${n}</b><small>${d}</small></button>`).join("")}</div>
      <label class="row adm-toggle"><input type="checkbox" id="admReq" ${cfg.requireLogin || forceLogin() ? "checked" : ""} ${forceLogin() ? "disabled" : ""}>
        <span><b>${tr("Bắt buộc đăng nhập", "Require sign-in")}</b><br><small class="muted">${tr("Bật: phải đăng nhập (và được duyệt) mới dùng được app. Tắt: ai cũng dùng được, đăng nhập chỉ để đồng bộ.", "On: people must sign in (and be approved) to use the app. Off: anyone can use it; sign-in is only for syncing.")}${forceLogin() ? "<br>🔒 " + tr("Đang luôn bật (cài trong mã app: firebase-config.js).", "Always on (set in the app code: firebase-config.js).") : ""}</small></span></label>
    </div>
    <div class="card">
      <div class="row" style="gap:8px">
        <input type="search" id="admQ" class="grow" value="${esc(adm.q)}" placeholder="🔎 ${tr("Tìm tên, email, số điện thoại…", "Search name, email, phone…")}">
        ${cnt("pending") ? `<button class="btn primary" id="admApproveAll">✔ ${tr("Duyệt tất cả", "Approve all")} (${cnt("pending")})</button>` : ""}
      </div>
      <div class="row chips" style="margin:10px 0">${[["all", tr("Tất cả", "All")], ["pending", tr("Chờ duyệt", "Pending")], ["active", tr("Đang dùng", "Active")], ["blocked", tr("Đã khoá", "Blocked")]].map(([k, n]) =>
        `<button class="chip ${adm.filter === k ? "active" : ""}" data-af="${k}">${n}</button>`).join("")}</div>
      ${list.length ? list.map(u => {
        const own = u.id === ownerId, adminU = own || (cfg.admins || []).includes(u.id), s = st[u.status] || ["", u.status], S = u.stats || {};
        return `<div class="adm-user">
          <div class="acct-ava sm">${esc((u.name || "?").trim()[0] || "?").toUpperCase()}</div>
          <div class="grow" style="min-width:0">
            <b>${esc(u.name || "—")}</b> ${own ? "👑" : adminU ? "🛡️" : ""} <span class="ai-chip ${s[0]}">${s[1]}</span>
            <div class="muted" style="font-size:13px;overflow-wrap:anywhere">${u.method === "phone" ? "📱" : "📧"} ${esc(identOf(u))}</div>
            <div class="muted" style="font-size:12px">${tr("Đăng ký", "Joined")} ${fmt(u.createdAt)} · ${tr("Vào gần nhất", "Last seen")} ${fmt(u.lastLogin)}${S.stars != null ? ` · ⭐ ${S.stars} · 🔥 ${S.streak || 0} · 📚 ${S.learned || 0}` : ""}</div>
          </div>
          <div class="adm-act">${own ? "" : `
            ${u.status !== "active" ? `<button class="btn sm primary" data-ua="approve" data-uid="${u.id}">✔ ${u.status === "blocked" ? tr("Mở khoá", "Unblock") : tr("Duyệt", "Approve")}</button>` : ""}
            ${u.status !== "blocked" ? `<button class="btn sm" data-ua="block" data-uid="${u.id}">🚫 ${tr("Khoá", "Block")}</button>` : ""}
            ${iAmOwner && u.status === "active" ? `<button class="btn sm" data-ua="${adminU ? "unadmin" : "admin"}" data-uid="${u.id}">${adminU ? tr("Bỏ quyền QT", "Remove admin") : "🛡️ " + tr("Cho làm QT", "Make admin")}</button>` : ""}
            <button class="btn sm bad" data-ua="delete" data-uid="${u.id}" title="${tr("Xoá khỏi danh sách", "Remove from list")}">🗑</button>`}
          </div></div>`;
      }).join("") : `<p class="muted">${tr("Không có ai.", "Nobody here.")}</p>`}
    </div>
    <p class="muted" style="font-size:13px">${tr("“Khoá” chặn người đó dùng app và đồng bộ. “Xoá” bỏ họ khỏi danh sách (họ có thể đăng ký lại nếu đăng ký đang mở — muốn chặn hẳn thì dùng Khoá).", "“Block” stops that person using the app and syncing. “Delete” removes them from the list (they can register again if registration is open — use Block to stop them for good).")}</p>`);
  $("#admReload").onclick = adminView;
  document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => admConfig({ mode: b.dataset.mode }));
  $("#admReq").onchange = e => admConfig({ requireLogin: e.target.checked });
  $("#admQ").oninput = e => { adm.q = e.target.value; const pos = e.target.selectionStart; drawAdmin(); const i = $("#admQ"); i.focus(); i.setSelectionRange(pos, pos); };
  document.querySelectorAll("[data-af]").forEach(b => b.onclick = () => { adm.filter = b.dataset.af; drawAdmin(); });
  if ($("#admApproveAll")) $("#admApproveAll").onclick = async () => {
    const ids = U.filter(u => u.status === "pending").map(u => u.id);
    try { await Promise.all(ids.map(id => FB.update("users/" + id, { status: "active" }))); U.forEach(u => { if (ids.includes(u.id)) u.status = "active"; }); toast(tr(`Đã duyệt ${ids.length} tài khoản`, `Approved ${ids.length} accounts`)); }
    catch (e) { toast(authErr(e)); }
    drawAdmin();
  };
  document.querySelectorAll("[data-ua]").forEach(b => b.onclick = () => admUser(b.dataset.uid, b.dataset.ua));
}
async function admConfig(patch) {
  try { await FB.update("config/app", patch); cloud.config = { ...cloud.config, ...patch }; cloudCache(); toast(tr("Đã lưu cài đặt", "Settings saved")); }
  catch (e) { toast(authErr(e)); }
  drawAdmin();
}
async function admUser(uid, act) {
  const u = adm.users.find(x => x.id === uid); if (!u) return;
  try {
    if (act === "approve") { await FB.update("users/" + uid, { status: "active" }); u.status = "active"; toast(tr(`Đã duyệt ${u.name}`, `Approved ${u.name}`)); }
    if (act === "block") {
      if (!confirm(tr(`Khoá tài khoản “${u.name}”? Người này sẽ không dùng / đồng bộ được nữa.`, `Block “${u.name}”? They won't be able to use or sync anymore.`))) return;
      await FB.update("users/" + uid, { status: "blocked" }); u.status = "blocked";
    }
    if (act === "delete") {
      if (!confirm(tr(`Xoá “${u.name}” khỏi danh sách và xoá tiến độ học đã đồng bộ của họ? Không hoàn tác được.`, `Remove “${u.name}” and their synced progress? This can't be undone.`))) return;
      await FB.del("progress/" + uid).catch(() => {}); await FB.del("users/" + uid);
      adm.users = adm.users.filter(x => x.id !== uid);
    }
    if (act === "admin" || act === "unadmin") {
      const a = new Set(cloud.config.admins || []); act === "admin" ? a.add(uid) : a.delete(uid);
      await FB.update("config/app", { admins: [...a] }); cloud.config.admins = [...a]; cloudCache();
    }
  } catch (e) { toast(authErr(e)); }
  drawAdmin();
}
