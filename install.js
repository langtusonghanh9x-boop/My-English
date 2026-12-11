/* =========================================================
   CÀI APP LÊN ĐIỆN THOẠI / MÁY TÍNH
   - Android, máy tính (Chrome, Edge, Cốc Cốc…): nút “Cài app” một chạm
   - iPhone / iPad: hướng dẫn từng bước (Safari không cho cài bằng nút)
   - Mở trong Zalo / Facebook: nhắc mở bằng trình duyệt, có nút sao chép link
   - Máy tính: mã QR để quét bằng điện thoại
   ========================================================= */

const APP_URL_PUBLIC = "https://langtusonghanh9x-boop.github.io/My-English/";
const QR_LIB = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm";
let installEvt = null;

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();            // tự hiện nút của app thay cho thanh nhắc mặc định
  installEvt = e;
  refreshInstallUI();
});
window.addEventListener("appinstalled", () => {
  installEvt = null;
  state.installed = true; save();
  toast(tr("Đã cài app ✔ — mở từ biểu tượng trên màn hình chính", "App installed ✔ — open it from your home screen"));
  refreshInstallUI();
});

function appUrl() {
  return /^(localhost|127\.|\[::1\])/.test(location.hostname) ? APP_URL_PUBLIC : location.origin + location.pathname.replace(/[^/]*$/, "");
}
function isStandalone() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}
function platformInfo() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const inApp = /Zalo/i.test(ua) ? "Zalo" : /FBAN|FBAV|FB_IAB|Messenger/i.test(ua) ? "Facebook" : /Instagram/i.test(ua) ? "Instagram" : /TikTok|musical_ly|BytedanceWebview/i.test(ua) ? "TikTok" : /Line\//i.test(ua) ? "LINE" : "";
  const android = /Android/i.test(ua);
  const samsung = /SamsungBrowser/i.test(ua);
  const iosOther = ios && /CriOS|FxiOS|EdgiOS|CocCoc/i.test(ua);
  return { ios, android, samsung, inApp, iosOther, mobile: ios || android, os: inApp ? "inapp" : ios ? "ios" : android ? "android" : "desktop" };
}

/* ---------- Thẻ “Cài app” trên trang chủ ---------- */
function installCardHTML() {
  if (isStandalone()) return "";
  const later = state.installLater && Date.now() - state.installLater < 7 * 864e5; // “Để sau” → ẩn 7 ngày
  if (later && !installEvt) return "";
  const p = platformInfo();
  const sub = p.os === "inapp"
    ? tr(`Bạn đang mở app trong ${p.inApp} — hãy mở bằng trình duyệt để cài.`, `You're inside ${p.inApp} — open it in your browser to install.`)
    : p.mobile ? tr("Có biểu tượng trên màn hình chính, mở nhanh như app thật, dùng được cả khi mất mạng.", "Get an icon on your home screen, open it like a real app, works offline too.")
      : tr("Quét mã QR bằng điện thoại để cài, hoặc cài ngay trên máy tính này.", "Scan the QR code with your phone, or install on this computer.");
  return `<div class="card install-card" id="installCard">
      <span class="install-ic">📲</span>
      <div class="grow"><b>${p.mobile ? tr("Cài app lên điện thoại", "Install the app on your phone") : tr("Cài app lên điện thoại / máy tính", "Install on your phone / computer")}</b>
        <div class="muted" style="font-size:13px">${sub}</div></div>
      <div class="install-btns">
        <button class="btn primary" id="installBtn">${installEvt ? tr("Cài ngay", "Install") : p.mobile ? tr("Cách cài", "How to") : tr("Mã QR", "QR code")}</button>
        <button class="btn icon" id="installLater" aria-label="${tr("Để sau", "Later")}">✕</button>
      </div>
    </div>`;
}
function bindInstallCard() {
  if (!$("#installCard")) return;
  $("#installBtn").onclick = () => installEvt ? runInstall() : showInstallGuide();
  $("#installLater").onclick = () => { state.installLater = Date.now(); save(); $("#installCard").remove(); toast(tr("Bạn vẫn có thể cài sau ở mục 📲 trên trang chủ", "You can still install later from 📲 on the home page")); };
}
function refreshInstallUI() {
  const c = $("#installCard");
  if (c) { const tmp = document.createElement("div"); tmp.innerHTML = installCardHTML(); c.replaceWith(tmp.firstElementChild || document.createTextNode("")); bindInstallCard(); }
  else if ($("#hero") && installEvt && !isStandalone()) { $("#hero").insertAdjacentHTML("afterend", installCardHTML()); bindInstallCard(); }
  if ($("#igOneTap")) $("#igOneTap").hidden = !installEvt;
}
async function runInstall() {
  if (!installEvt) return showInstallGuide();
  const e = installEvt;
  installEvt = null;
  e.prompt();
  const r = await e.userChoice.catch(() => null);
  if (!r || r.outcome !== "accepted") toast(tr("Chưa cài — bấm lại bất cứ lúc nào", "Not installed — tap again any time"));
  refreshInstallUI();
}

/* ---------- Hướng dẫn cài theo từng máy ---------- */
const SHARE_IC = `<span class="ig-key">⬆️</span>`;
function guideSteps(os) {
  const p = platformInfo();
  if (os === "inapp") return {
    title: tr(`Đang mở trong ${p.inApp || "ứng dụng khác"}`, `Opened inside ${p.inApp || "another app"}`),
    steps: [
      tr(`Trình duyệt bên trong ${p.inApp || "Zalo / Facebook"} <b>không cài được app</b>.`, `The browser inside ${p.inApp || "Zalo / Facebook"} <b>can't install apps</b>.`),
      tr(`Bấm nút <span class="ig-key">⋯</span> hoặc <span class="ig-key">⋮</span> ở góc trên, chọn <b>“Mở bằng trình duyệt”</b> (hoặc “Mở trong Safari / Chrome”).`, `Tap <span class="ig-key">⋯</span> or <span class="ig-key">⋮</span> at the top and choose <b>“Open in browser”</b> (or “Open in Safari / Chrome”).`),
      tr("Hoặc bấm <b>Sao chép link</b> bên dưới rồi dán vào Safari (iPhone) hoặc Chrome (Android).", "Or tap <b>Copy link</b> below and paste it into Safari (iPhone) or Chrome (Android)."),
      tr("Sau đó làm theo hướng dẫn cài cho máy của bạn.", "Then follow the install steps for your phone.")
    ]
  };
  if (os === "ios") return {
    title: "iPhone / iPad",
    steps: [
      (p.iosOther || !p.ios) ? tr("Mở link app bằng <b>Safari</b> (hoặc Chrome bản mới cũng được).", "Open the app link in <b>Safari</b> (recent Chrome works too).")
        : tr("Mở app bằng <b>Safari</b> — bạn đang ở đúng chỗ rồi.", "Open the app in <b>Safari</b> — you're already there."),
      tr(`Bấm nút <b>Chia sẻ</b> ${SHARE_IC} ở thanh dưới cùng (iPad: góc trên bên phải). Nếu không thấy, bấm <span class="ig-key">⋯</span> trước.`, `Tap the <b>Share</b> button ${SHARE_IC} in the bottom bar (iPad: top right). If you don't see it, tap <span class="ig-key">⋯</span> first.`),
      tr(`Kéo xuống, chọn <b>“Thêm vào MH chính”</b> <span class="ig-key">➕</span>.`, `Scroll down and choose <b>“Add to Home Screen”</b> <span class="ig-key">➕</span>.`),
      tr(`Bấm <b>“Thêm”</b> ở góc trên bên phải. Biểu tượng “Tiếng Anh” xuất hiện trên màn hình chính.`, `Tap <b>“Add”</b> at the top right. The “Tiếng Anh” icon appears on your home screen.`),
      tr("Từ giờ mở app bằng biểu tượng đó — toàn màn hình, không có thanh địa chỉ, dùng được khi mất mạng.", "From now on open it from that icon — full screen, no address bar, works offline.")
    ]
  };
  if (os === "android") return {
    title: "Android",
    steps: [
      tr("Mở app bằng <b>Chrome</b> (hoặc Samsung Internet, Cốc Cốc, Edge).", "Open the app in <b>Chrome</b> (or Samsung Internet, Coc Coc, Edge)."),
      tr(`<b>Cách nhanh:</b> bấm nút <b>Cài ngay</b> bên dưới (nếu có) → <b>Cài đặt</b>.`, `<b>Quick way:</b> tap <b>Install</b> below (if shown) → <b>Install</b>.`),
      tr(`Nếu không có nút: bấm <span class="ig-key">⋮</span> góc trên bên phải → <b>“Cài đặt ứng dụng”</b> hoặc <b>“Thêm vào màn hình chính”</b> → <b>Cài đặt</b>.`, `No button? Tap <span class="ig-key">⋮</span> at the top right → <b>“Install app”</b> or <b>“Add to Home screen”</b> → <b>Install</b>.`),
      tr(`Samsung Internet: bấm <span class="ig-key">≡</span> ở dưới → <b>“Thêm trang vào”</b> → <b>“Màn hình chính”</b>.`, `Samsung Internet: tap <span class="ig-key">≡</span> at the bottom → <b>“Add page to”</b> → <b>“Home screen”</b>.`),
      tr("Biểu tượng app xuất hiện trên màn hình chính và trong danh sách ứng dụng.", "The app icon appears on your home screen and in your app list.")
    ]
  };
  return {
    title: tr("Máy tính", "Computer"),
    steps: [
      tr("<b>Cài lên điện thoại:</b> mở Camera (hoặc quét QR trong Zalo) và quét mã bên dưới, rồi làm theo hướng dẫn iPhone / Android.", "<b>Install on your phone:</b> open the Camera (or Zalo's QR scanner), scan the code below, then follow the iPhone / Android steps."),
      tr(`<b>Cài trên máy tính này:</b> bấm <b>Cài ngay</b> (nếu có), hoặc bấm biểu tượng cài đặt <span class="ig-key">⊕</span> ở cuối thanh địa chỉ Chrome / Edge.`, `<b>Install on this computer:</b> tap <b>Install</b> (if shown), or click the install icon <span class="ig-key">⊕</span> at the end of the Chrome / Edge address bar.`),
      tr("App sẽ mở trong cửa sổ riêng và có biểu tượng trên màn hình nền / thanh tác vụ.", "The app opens in its own window with an icon on your desktop / taskbar.")
    ]
  };
}

function showInstallGuide(os) {
  const p = platformInfo();
  os = os || p.os;
  const g = guideSteps(os);
  closeInstallGuide();
  const el = document.createElement("div");
  el.className = "sheet-wrap";
  el.id = "installSheet";
  el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${tr("Cài app", "Install the app")}">
      <div class="row" style="justify-content:space-between;flex-wrap:nowrap">
        <h2 style="margin:0">📲 ${tr("Cài app", "Install the app")}</h2>
        <button class="btn icon" id="igClose" aria-label="${tr("Đóng", "Close")}">✕</button>
      </div>
      <div class="chips" style="margin-top:10px">${[["ios", "🍎 iPhone / iPad"], ["android", "🤖 Android"], ["desktop", tr("💻 Máy tính", "💻 Computer")]].concat(p.inApp ? [["inapp", "💬 " + p.inApp]] : [])
        .map(([k, n]) => `<button class="chip ${k === os ? "active" : ""}" data-ig="${k}">${n}</button>`).join("")}</div>
      <h3 style="margin:6px 0 10px">${esc(g.title)}</h3>
      <ol class="ig-steps">${g.steps.map(s => `<li>${s}</li>`).join("")}</ol>
      <button class="btn primary block" id="igOneTap" ${installEvt ? "" : "hidden"}>⬇️ ${tr("Cài ngay", "Install now")}</button>
      ${os === "desktop" || !p.mobile ? `<div class="ig-qr" id="igQr"><span class="muted">${tr("Đang tạo mã QR…", "Making QR code…")}</span></div>` : ""}
      <div class="ig-link"><code>${esc(appUrl())}</code></div>
      <div class="row" style="justify-content:center">
        <button class="btn" id="igCopy">📋 ${tr("Sao chép link", "Copy link")}</button>
        ${navigator.share ? `<button class="btn" id="igShare">📤 ${tr("Gửi link cho người khác", "Share the link")}</button>` : ""}
      </div>
    </div>`;
  document.body.appendChild(el);
  el.onclick = e => { if (e.target === el) closeInstallGuide(); };
  $("#igClose").onclick = closeInstallGuide;
  el.querySelectorAll("[data-ig]").forEach(b => b.onclick = () => showInstallGuide(b.dataset.ig));
  $("#igOneTap").onclick = () => { closeInstallGuide(); runInstall(); };
  $("#igCopy").onclick = () => copyText(appUrl());
  if ($("#igShare")) $("#igShare").onclick = () => navigator.share({ title: tr("Học Tiếng Anh", "Learn English"), text: tr("App học tiếng Anh miễn phí cho cả nhà", "A free English-learning app for the whole family"), url: appUrl() }).catch(() => {});
  if ($("#igQr")) drawQr($("#igQr"), appUrl());
  document.addEventListener("keydown", escClose);
}
function escClose(e) { if (e.key === "Escape") closeInstallGuide(); }
function closeInstallGuide() { const s = $("#installSheet"); if (s) s.remove(); document.removeEventListener("keydown", escClose); }

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) {
    const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select();
    try { document.execCommand("copy"); } catch (x) { /* bỏ qua */ } a.remove();
  }
  toast(tr("Đã sao chép link ✔", "Link copied ✔"));
}

let qrLib = null;
async function drawQr(box, text) {
  try {
    if (!qrLib) qrLib = (await import(QR_LIB)).default;
    const qr = qrLib(0, "M");
    qr.addData(text);
    qr.make();
    box.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 3, scalable: true }) + `<div class="muted" style="font-size:12px;margin-top:6px">${tr("Quét bằng Camera điện thoại hoặc Zalo", "Scan with your phone camera or Zalo")}</div>`;
  } catch (e) {
    box.innerHTML = `<span class="muted" style="font-size:13px">${tr("Không tạo được mã QR (cần mạng). Hãy gửi link bên dưới sang điện thoại.", "Couldn't make the QR code (needs internet). Send the link below to your phone.")}</span>`;
  }
}
