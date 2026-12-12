// Service worker: cho phép app chạy offline sau lần mở đầu tiên.
// Khi sửa file, tăng số phiên bản để điện thoại tải bản mới.
const CACHE = "hoc-tieng-anh-v20";
const FILES = [
  "./", "./index.html", "./style.css", "./app.js", "./i18n.js", "./data.js", "./dict.js", "./pics.js", "./picture.js", "./convo-data.js", "./convo.js", "./interp.js", "./ai.js", "./ai-chat.js", "./home.js", "./install.js", "./lessons.js", "./tests-data.js", "./grammar.js", "./tests-gen.js", "./tests.js", "./firebase-config.js", "./auth.js",
  "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-maskable.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ưu tiên mạng (để luôn có bản mới), mất mạng thì dùng bản đã lưu
self.addEventListener("fetch", e => {
  // Chỉ lưu file của app; tra từ điển (API bên ngoài) luôn đi thẳng ra mạng
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }) // luôn hỏi máy chủ xem có bản mới không
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
