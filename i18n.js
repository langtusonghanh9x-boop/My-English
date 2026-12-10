/* =========================================================
   NGÔN NGỮ GIAO DIỆN — Tiếng Việt / English
   tr("chữ tiếng Việt", "English text") trả về theo ngôn ngữ đang chọn.
   Nội dung học (nghĩa tiếng Việt của từ, câu hội thoại) giữ nguyên.
   ========================================================= */

let uiLang = (() => {
  try { return (JSON.parse(localStorage.getItem("hoc-tieng-anh-v1")) || {}).uiLang === "en" ? "en" : "vi"; }
  catch (e) { return "vi"; }
})();
const tr = (vi, en) => (uiLang === "en" ? en : vi);

const TOPIC_EN = {
  "Chào hỏi": "Greetings", "Gia đình": "Family", "Đồ ăn": "Food", "Công việc": "Work", "Du lịch": "Travel",
  "Cảm xúc": "Feelings", "Của tôi": "My words", "Con vật": "Animals", "Trái cây": "Fruit", "Màu sắc": "Colors",
  "Số đếm": "Numbers", "Cơ thể": "Body", "Xe cộ": "Vehicles", "Thiên nhiên": "Nature", "Đồ dùng học tập": "School things",
  "Quần áo": "Clothes", "Trong nhà": "At home", "Hoạt động": "Activities", "Nghề nghiệp": "Jobs", "Địa điểm": "Places",
  "Động vật biển": "Sea animals", "Rau củ": "Vegetables", "Đồ uống": "Drinks", "Đồ chơi": "Toys",
  "Thời tiết": "Weather & seasons", "Nhạc cụ": "Music", "Công nghệ": "Technology", "Sức khỏe": "Health"
};
const topicLabel = n => (uiLang === "en" ? TOPIC_EN[n] || n : n);

const NAV_LABELS = {
  home: ["Trang chủ", "Home"], dict: ["Tra từ", "Dictionary"], pics: ["Hình ảnh", "Pictures"],
  convo: ["Giao tiếp", "Talk"], tests: ["Kiểm tra", "Tests"], interp: ["Phiên dịch", "Translate"], cards: ["Thẻ nhớ", "Flashcards"],
  quiz: ["Trắc nghiệm", "Quiz"], listen: ["Nghe viết", "Dictation"], speak: ["Phát âm", "Pronounce"],
  words: ["Từ vựng", "Word list"]
};

function applyUiLang() {
  document.documentElement.lang = uiLang;
  document.title = tr("Học Tiếng Anh", "Learn English");
  document.querySelectorAll(".nav button[data-view]").forEach(b => {
    const l = NAV_LABELS[b.dataset.view];
    if (l) b.lastElementChild.textContent = tr(l[0], l[1]);
  });
  const brand = document.querySelector(".nav .brand span");
  if (brand) brand.textContent = tr("Học Tiếng Anh", "Learn English");
}

function langSwitchHTML() {
  return `<div class="lang-switch" role="group" aria-label="${tr("Ngôn ngữ giao diện", "Interface language")}">
    <button data-lang="vi" title="Tiếng Việt">VI</button><button data-lang="en" title="English">EN</button>
  </div>`;
}

function setUiLang(l) {
  if (l === uiLang) return;
  uiLang = l;
  state.uiLang = l;
  save();
  applyUiLang();
  go(location.hash.slice(1) || "home");
}
document.addEventListener("click", e => {
  const b = e.target.closest(".lang-switch button");
  if (b) setUiLang(b.dataset.lang);
});
