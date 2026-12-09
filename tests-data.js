/* =========================================================
   DỮ LIỆU NGỮ PHÁP cho bài kiểm tra và bộ chấm cấu trúc câu.
   Đề được ghép ngẫu nhiên từ các mẫu câu + bộ từ dưới đây.
   ========================================================= */

// Chủ ngữ. n: "1s" = I, "2" = you, "pl" = số nhiều, "3s" = ngôi 3 số ít
const G_SUBJ = [
  { w: "I", n: "1s", vi: "Tôi" }, { w: "You", n: "2", vi: "Bạn" }, { w: "We", n: "pl", vi: "Chúng tôi" },
  { w: "They", n: "pl", vi: "Họ" }, { w: "He", n: "3s", vi: "Anh ấy" }, { w: "She", n: "3s", vi: "Cô ấy" },
  { w: "Tom", n: "3s", vi: "Tom" }, { w: "Lan", n: "3s", vi: "Lan" }, { w: "Nam", n: "3s", vi: "Nam" },
  { w: "My brother", n: "3s", vi: "Anh trai tôi" }, { w: "My sister", n: "3s", vi: "Chị gái tôi" },
  { w: "My parents", n: "pl", vi: "Bố mẹ tôi" }, { w: "The children", n: "pl", vi: "Bọn trẻ" },
  { w: "My friends", n: "pl", vi: "Các bạn tôi" }, { w: "Our teacher", n: "3s", vi: "Cô giáo chúng tôi" }
];
const G_PRON = [
  { w: "I", n: "1s", vi: "Tôi", obj: "me", poss: "my" }, { w: "You", n: "2", vi: "Bạn", obj: "you", poss: "your" },
  { w: "He", n: "3s", vi: "Anh ấy", obj: "him", poss: "his" }, { w: "She", n: "3s", vi: "Cô ấy", obj: "her", poss: "her" },
  { w: "We", n: "pl", vi: "Chúng tôi", obj: "us", poss: "our" }, { w: "They", n: "pl", vi: "Họ", obj: "them", poss: "their" }
];

// Động từ: nguyên mẫu, ngôi 3 số ít, quá khứ (V2), quá khứ phân từ (V3), V-ing, nghĩa, có bất quy tắc không, tân ngữ [Anh, Việt]
const G_VERBS = [
  { b: "play", s: "plays", p: "played", pp: "played", ing: "playing", vi: "chơi", o: [["football", "bóng đá"], ["the guitar", "đàn ghi-ta"], ["badminton", "cầu lông"], ["chess", "cờ vua"]] },
  { b: "watch", s: "watches", p: "watched", pp: "watched", ing: "watching", vi: "xem", o: [["TV", "ti vi"], ["a film", "một bộ phim"], ["cartoons", "phim hoạt hình"]] },
  { b: "eat", s: "eats", p: "ate", pp: "eaten", ing: "eating", irr: 1, vi: "ăn", o: [["rice", "cơm"], ["noodles", "mì"], ["an apple", "một quả táo"], ["breakfast", "bữa sáng"]] },
  { b: "drink", s: "drinks", p: "drank", pp: "drunk", ing: "drinking", irr: 1, vi: "uống", o: [["milk", "sữa"], ["orange juice", "nước cam"], ["green tea", "trà xanh"]] },
  { b: "read", s: "reads", p: "read", pp: "read", ing: "reading", irr: 1, vi: "đọc", o: [["books", "sách"], ["a comic", "truyện tranh"], ["the newspaper", "báo"]] },
  { b: "write", s: "writes", p: "wrote", pp: "written", ing: "writing", irr: 1, vi: "viết", o: [["a letter", "một lá thư"], ["an email", "một email"], ["a story", "một câu chuyện"]] },
  { b: "go", s: "goes", p: "went", pp: "gone", ing: "going", irr: 1, vi: "đi", o: [["to school", "học"], ["to the park", "công viên"], ["to the market", "chợ"], ["to the cinema", "xem phim"]] },
  { b: "study", s: "studies", p: "studied", pp: "studied", ing: "studying", vi: "học", o: [["English", "tiếng Anh"], ["maths", "toán"], ["history", "lịch sử"]] },
  { b: "cook", s: "cooks", p: "cooked", pp: "cooked", ing: "cooking", vi: "nấu", o: [["dinner", "bữa tối"], ["lunch", "bữa trưa"], ["fried rice", "cơm chiên"]] },
  { b: "buy", s: "buys", p: "bought", pp: "bought", ing: "buying", irr: 1, vi: "mua", o: [["a new bag", "một chiếc cặp mới"], ["some bread", "ít bánh mì"], ["flowers", "hoa"]] },
  { b: "visit", s: "visits", p: "visited", pp: "visited", ing: "visiting", vi: "thăm", o: [["my grandparents", "ông bà tôi"], ["the museum", "bảo tàng"], ["Da Nang", "Đà Nẵng"]] },
  { b: "clean", s: "cleans", p: "cleaned", pp: "cleaned", ing: "cleaning", vi: "dọn", o: [["the room", "phòng"], ["the kitchen", "bếp"], ["the house", "nhà"]] },
  { b: "ride", s: "rides", p: "rode", pp: "ridden", ing: "riding", irr: 1, vi: "đi", o: [["a bike", "xe đạp"], ["a motorbike", "xe máy"]] },
  { b: "make", s: "makes", p: "made", pp: "made", ing: "making", irr: 1, vi: "làm", o: [["a cake", "một chiếc bánh"], ["a kite", "một con diều"], ["breakfast", "bữa sáng"]] },
  { b: "listen", s: "listens", p: "listened", pp: "listened", ing: "listening", vi: "nghe", o: [["to music", "nhạc"], ["to the radio", "đài"]] },
  { b: "swim", s: "swims", p: "swam", pp: "swum", ing: "swimming", irr: 1, vi: "bơi", o: [["in the pool", "ở bể bơi"], ["in the sea", "ở biển"]] },
  { b: "take", s: "takes", p: "took", pp: "taken", ing: "taking", irr: 1, vi: "chụp", o: [["photos", "ảnh"]] },
  { b: "wash", s: "washes", p: "washed", pp: "washed", ing: "washing", vi: "rửa", o: [["the dishes", "bát đĩa"], ["the car", "xe ô tô"]] },
  { b: "do", s: "does", p: "did", pp: "done", ing: "doing", irr: 1, vi: "làm", o: [["homework", "bài tập về nhà"], ["the housework", "việc nhà"]] },
  { b: "fly", s: "flies", p: "flew", pp: "flown", ing: "flying", irr: 1, vi: "thả", o: [["a kite", "diều"]] },
  { b: "drive", s: "drives", p: "drove", pp: "driven", ing: "driving", irr: 1, vi: "lái", o: [["a car", "ô tô"], ["a bus", "xe buýt"]] },
  { b: "sing", s: "sings", p: "sang", pp: "sung", ing: "singing", irr: 1, vi: "hát", o: [["a song", "một bài hát"], ["English songs", "các bài hát tiếng Anh"]] },
  { b: "help", s: "helps", p: "helped", pp: "helped", ing: "helping", vi: "giúp", o: [["my mother", "mẹ tôi"], ["the old man", "ông cụ"]] },
  { b: "learn", s: "learns", p: "learned", pp: "learned", ing: "learning", vi: "học", o: [["English", "tiếng Anh"], ["the piano", "đàn piano"]] },
  { b: "meet", s: "meets", p: "met", pp: "met", ing: "meeting", irr: 1, vi: "gặp", o: [["my friends", "các bạn tôi"], ["our teacher", "cô giáo"]] }
];
// Động từ chỉ dùng cho bộ chấm câu tự do (nhận biết dạng đúng / sai)
const G_EXTRA_VERBS = [
  ["have", "has", "had", "had", "having"], ["like", "likes", "liked", "liked", "liking"], ["love", "loves", "loved", "loved", "loving"],
  ["want", "wants", "wanted", "wanted", "wanting"], ["need", "needs", "needed", "needed", "needing"], ["live", "lives", "lived", "lived", "living"],
  ["work", "works", "worked", "worked", "working"], ["come", "comes", "came", "come", "coming"], ["see", "sees", "saw", "seen", "seeing"],
  ["get", "gets", "got", "got", "getting"], ["know", "knows", "knew", "known", "knowing"], ["think", "thinks", "thought", "thought", "thinking"],
  ["speak", "speaks", "spoke", "spoken", "speaking"], ["run", "runs", "ran", "run", "running"], ["give", "gives", "gave", "given", "giving"],
  ["sleep", "sleeps", "slept", "slept", "sleeping"], ["walk", "walks", "walked", "walked", "walking"], ["talk", "talks", "talked", "talked", "talking"],
  ["dance", "dances", "danced", "danced", "dancing"], ["travel", "travels", "travelled", "travelled", "travelling"], ["stay", "stays", "stayed", "stayed", "staying"],
  ["try", "tries", "tried", "tried", "trying"], ["finish", "finishes", "finished", "finished", "finishing"], ["start", "starts", "started", "started", "starting"],
  ["open", "opens", "opened", "opened", "opening"], ["close", "closes", "closed", "closed", "closing"], ["teach", "teaches", "taught", "taught", "teaching"],
  ["bring", "brings", "brought", "brought", "bringing"], ["sit", "sits", "sat", "sat", "sitting"], ["stand", "stands", "stood", "stood", "standing"],
  ["leave", "leaves", "left", "left", "leaving"], ["feel", "feels", "felt", "felt", "feeling"], ["find", "finds", "found", "found", "finding"],
  ["pay", "pays", "paid", "paid", "paying"], ["say", "says", "said", "said", "saying"], ["tell", "tells", "told", "told", "telling"],
  ["wear", "wears", "wore", "worn", "wearing"], ["begin", "begins", "began", "begun", "beginning"], ["understand", "understands", "understood", "understood", "understanding"],
  ["call", "calls", "called", "called", "calling"], ["use", "uses", "used", "used", "using"], ["wait", "waits", "waited", "waited", "waiting"],
  ["rain", "rains", "rained", "rained", "raining"], ["miss", "misses", "missed", "missed", "missing"], ["pass", "passes", "passed", "passed", "passing"]
];

// Trạng ngữ thời gian theo thì
const G_TIME = {
  pres: [["every day", "mỗi ngày"], ["every morning", "mỗi sáng"], ["on Sundays", "vào Chủ nhật"], ["after school", "sau giờ học"], ["every weekend", "mỗi cuối tuần"]],
  past: [["yesterday", "hôm qua"], ["last week", "tuần trước"], ["last night", "tối qua"], ["two days ago", "hai ngày trước"], ["last summer", "mùa hè năm ngoái"]],
  cont: [["now", "bây giờ"], ["right now", "ngay lúc này"], ["at the moment", "lúc này"]],
  fut: [["tomorrow", "ngày mai"], ["next week", "tuần sau"], ["next weekend", "cuối tuần tới"]]
};

// Danh từ: số ít, số nhiều, nghĩa, hình
const G_NOUNS = [
  ["cat", "cats", "con mèo", "🐱"], ["dog", "dogs", "con chó", "🐶"], ["apple", "apples", "quả táo", "🍎"], ["egg", "eggs", "quả trứng", "🥚"],
  ["orange", "oranges", "quả cam", "🍊"], ["box", "boxes", "cái hộp", "📦"], ["bus", "buses", "xe buýt", "🚌"], ["watch", "watches", "đồng hồ đeo tay", "⌚"],
  ["baby", "babies", "em bé", "👶"], ["child", "children", "đứa trẻ", "🧒"], ["man", "men", "người đàn ông", "👨"], ["woman", "women", "người phụ nữ", "👩"],
  ["foot", "feet", "bàn chân", "🦶"], ["tooth", "teeth", "cái răng", "🦷"], ["mouse", "mice", "con chuột", "🐭"], ["leaf", "leaves", "chiếc lá", "🍃"],
  ["tomato", "tomatoes", "quả cà chua", "🍅"], ["book", "books", "quyển sách", "📕"], ["pen", "pens", "cái bút", "🖊️"], ["umbrella", "umbrellas", "cái ô", "☂️"],
  ["elephant", "elephants", "con voi", "🐘"], ["ice cream", "ice creams", "cây kem", "🍦"], ["owl", "owls", "con cú", "🦉"], ["ant", "ants", "con kiến", "🐜"],
  ["banana", "bananas", "quả chuối", "🍌"], ["fish", "fish", "con cá", "🐟"], ["sheep", "sheep", "con cừu", "🐑"], ["star", "stars", "ngôi sao", "⭐"],
  ["car", "cars", "ô tô", "🚗"], ["flower", "flowers", "bông hoa", "🌸"], ["igloo", "igloos", "nhà tuyết", "🛖"], ["onion", "onions", "củ hành", "🧅"]
];
const G_NOUN_IRR = { children: 1, men: 1, women: 1, feet: 1, teeth: 1, mice: 1, fish: 1, sheep: 1, leaves: 1 };
// a/an đặc biệt (theo âm đọc, không theo chữ cái)
const G_AN_SPECIAL = [
  ["hour", "an", "giờ", "chữ h câm, đọc bắt đầu bằng nguyên âm /aʊ/", "the h is silent, it starts with the vowel sound /aʊ/"],
  ["honest man", "an", "người đàn ông trung thực", "chữ h câm, đọc /ˈɒnɪst/", "the h is silent: /ˈɒnɪst/"],
  ["university", "a", "trường đại học", "chữ u đọc là /juː/ — phụ âm /j/", "the u sounds like /juː/ — a consonant sound /j/"],
  ["uniform", "a", "bộ đồng phục", "chữ u đọc là /juː/ — phụ âm /j/", "the u sounds like /juː/ — a consonant sound /j/"],
  ["European city", "a", "thành phố châu Âu", "Eu đọc là /jʊə/ — phụ âm /j/", "Eu sounds like /jʊə/ — a consonant sound /j/"],
  ["one-way ticket", "a", "vé một chiều", "one đọc là /wʌn/ — phụ âm /w/", "one sounds like /wʌn/ — a consonant sound /w/"],
  ["useful book", "a", "cuốn sách hữu ích", "useful đọc là /ˈjuːsfl/ — phụ âm /j/", "useful sounds like /ˈjuːsfl/ — a consonant sound /j/"],
  ["umbrella", "an", "cái ô", "u đọc là /ʌ/ — nguyên âm", "u sounds like /ʌ/ — a vowel sound"],
  ["interesting film", "an", "bộ phim thú vị", "i là nguyên âm", "i is a vowel sound"],
  ["old house", "an", "ngôi nhà cũ", "o là nguyên âm", "o is a vowel sound"],
  ["big apple", "a", "quả táo to", "từ ngay sau a/an là big (phụ âm b), không phải apple", "the word right after a/an is big (consonant b), not apple"],
  ["orange", "an", "quả cam", "o là nguyên âm", "o is a vowel sound"]
];

// Tính từ: gốc, so sánh hơn, so sánh nhất, nghĩa, loại
// short = thêm -er/-est; dbl = gấp đôi phụ âm cuối; y = đổi y → i; long = more/most; irr = bất quy tắc
const G_ADJ = [
  ["tall", "taller", "tallest", "cao", "short"], ["small", "smaller", "smallest", "nhỏ", "short"], ["old", "older", "oldest", "già / cũ", "short"],
  ["fast", "faster", "fastest", "nhanh", "short"], ["cheap", "cheaper", "cheapest", "rẻ", "short"], ["long", "longer", "longest", "dài", "short"],
  ["high", "higher", "highest", "cao", "short"], ["big", "bigger", "biggest", "to", "dbl"], ["hot", "hotter", "hottest", "nóng", "dbl"],
  ["thin", "thinner", "thinnest", "gầy", "dbl"], ["happy", "happier", "happiest", "vui", "y"], ["heavy", "heavier", "heaviest", "nặng", "y"],
  ["easy", "easier", "easiest", "dễ", "y"], ["beautiful", "more beautiful", "most beautiful", "đẹp", "long"],
  ["expensive", "more expensive", "most expensive", "đắt", "long"], ["interesting", "more interesting", "most interesting", "thú vị", "long"],
  ["difficult", "more difficult", "most difficult", "khó", "long"], ["good", "better", "best", "tốt / giỏi", "irr"], ["bad", "worse", "worst", "tệ", "irr"],
  ["far", "farther", "farthest", "xa", "irr"]
];
const G_COMPARE = [
  ["An elephant", "a mouse", ["big", "heavy"], "Một con voi", "một con chuột"],
  ["My father", "my brother", ["tall", "old"], "Bố tôi", "anh trai tôi"],
  ["This book", "that book", ["interesting", "expensive", "cheap", "heavy"], "Quyển sách này", "quyển sách kia"],
  ["Ho Chi Minh City", "Da Lat", ["hot", "big"], "Thành phố Hồ Chí Minh", "Đà Lạt"],
  ["A plane", "a car", ["fast", "expensive"], "Máy bay", "ô tô"],
  ["Maths", "English", ["difficult", "easy", "interesting"], "Môn toán", "tiếng Anh"],
  ["This road", "that road", ["long", "bad"], "Con đường này", "con đường kia"],
  ["My house", "your house", ["small", "old", "far", "beautiful"], "Nhà tôi", "nhà bạn"],
  ["Lan", "her sister", ["thin", "happy", "tall"], "Lan", "chị gái cô ấy"],
  ["This test", "the last one", ["easy", "difficult", "good"], "Bài kiểm tra này", "bài lần trước"]
];
const G_SUPER = [
  ["Nam is", "student in my class", ["tall", "good", "fast"], "Nam là học sinh", "nhất lớp tôi"],
  ["This is", "book in the library", ["interesting", "old", "expensive", "heavy"], "Đây là cuốn sách", "nhất thư viện"],
  ["The Nile is", "river in the world", ["long"], "Sông Nile là con sông", "nhất thế giới"],
  ["Today is", "day of the year", ["hot", "good", "bad"], "Hôm nay là ngày", "nhất năm"],
  ["Mount Everest is", "mountain in the world", ["high"], "Everest là ngọn núi", "nhất thế giới"],
  ["It is", "film I have ever seen", ["interesting", "bad", "beautiful"], "Đó là bộ phim", "nhất tôi từng xem"]
];

// Giới từ thời gian
const G_PREP = {
  in: { why: ["in + tháng, năm, mùa, buổi trong ngày (in the morning)", "in + months, years, seasons, parts of the day (in the morning)"],
    x: ["June", "December", "2025", "the summer", "the morning", "the evening", "the winter", "March"] },
  on: { why: ["on + thứ trong tuần, ngày cụ thể, ngày lễ (on Monday, on May 5th)", "on + days of the week, dates, special days (on Monday, on May 5th)"],
    x: ["Monday", "Friday", "May 5th", "my birthday", "Sunday morning", "Christmas Day", "Saturday"] },
  at: { why: ["at + giờ cụ thể, at night, at noon, at the weekend", "at + clock times, at night, at noon, at the weekend"],
    x: ["7 o'clock", "9:30", "night", "noon", "half past six", "midnight"] }
};
const G_PREP_FRAMES = [["We have a test", "Chúng tôi có bài kiểm tra"], ["The party is", "Bữa tiệc diễn ra"], ["My uncle arrives", "Chú tôi đến"], ["The shop opens", "Cửa hàng mở cửa"]];

// Tính từ đơn giản cho câu "to be"
const G_BE_ADJ = [["happy", "vui"], ["tired", "mệt"], ["hungry", "đói"], ["busy", "bận"], ["sad", "buồn"], ["at home", "ở nhà"], ["at school", "ở trường"], ["late", "muộn"], ["ready", "sẵn sàng"], ["sick", "ốm"]];

// Khả năng (can)
const G_ABILITY = [["swim", "bơi"], ["sing", "hát"], ["dance", "nhảy"], ["ride a bike", "đi xe đạp"], ["speak English", "nói tiếng Anh"], ["play the piano", "chơi piano"], ["cook", "nấu ăn"], ["draw", "vẽ"], ["run fast", "chạy nhanh"]];

// Màu của đồ vật (cho bé)
const G_COLOR_FACTS = [
  ["🍌", "banana", "yellow", "quả chuối", "vàng"], ["🍎", "apple", "red", "quả táo", "đỏ"], ["🐸", "frog", "green", "con ếch", "xanh lá"],
  ["❄️", "snow", "white", "tuyết", "trắng"], ["🍊", "orange", "orange", "quả cam", "cam"], ["🍓", "strawberry", "red", "quả dâu", "đỏ"],
  ["🥦", "broccoli", "green", "bông cải xanh", "xanh lá"], ["🍫", "chocolate", "brown", "sô-cô-la", "nâu"], ["🐘", "elephant", "gray", "con voi", "xám"],
  ["🌞", "sun", "yellow", "mặt trời", "vàng"], ["🍆", "eggplant", "purple", "quả cà tím", "tím"], ["🐷", "pig", "pink", "con lợn", "hồng"]
];

// Câu điều kiện loại 1: [chủ ngữ if, động từ (gốc, ngôi 3), phần sau, chủ ngữ chính, động từ chính, phần sau, nghĩa]
const G_COND = [
  ["it", "rain", "rains", "tomorrow", "we", "stay", "at home", "Nếu ngày mai trời mưa, chúng tôi sẽ ở nhà."],
  ["you", "study", "studies", "hard", "you", "pass", "the exam", "Nếu bạn học chăm, bạn sẽ đỗ kỳ thi."],
  ["she", "get", "gets", "up late", "she", "miss", "the bus", "Nếu cô ấy dậy muộn, cô ấy sẽ lỡ chuyến xe buýt."],
  ["I", "have", "has", "free time", "I", "visit", "you", "Nếu tôi có thời gian rảnh, tôi sẽ đến thăm bạn."],
  ["we", "leave", "leaves", "now", "we", "catch", "the train", "Nếu chúng ta đi bây giờ, chúng ta sẽ kịp tàu."],
  ["he", "eat", "eats", "too much", "he", "feel", "sick", "Nếu anh ấy ăn quá nhiều, anh ấy sẽ thấy mệt."],
  ["they", "come", "comes", "early", "they", "get", "good seats", "Nếu họ đến sớm, họ sẽ có chỗ ngồi tốt."],
  ["Lan", "practise", "practises", "every day", "she", "speak", "English well", "Nếu Lan luyện tập mỗi ngày, cô ấy sẽ nói tiếng Anh giỏi."]
];

// Hiện tại hoàn thành: [động từ gốc, V3, phần sau, nghĩa động từ]
const G_PERFECT = [
  ["live", "lived", "here", "sống ở đây"], ["work", "worked", "in this company", "làm việc ở công ty này"],
  ["learn", "learned", "English", "học tiếng Anh"], ["know", "known", "Lan", "quen Lan"], ["play", "played", "the piano", "chơi piano"],
  ["teach", "taught", "at this school", "dạy ở trường này"]
];
const G_PERF_TIME = [["for two years", "được hai năm"], ["since 2020", "từ năm 2020"], ["for a long time", "từ lâu"], ["since last year", "từ năm ngoái"], ["for three months", "được ba tháng"]];

// Bị động: [chủ thể bị tác động, số nhiều?, động từ, người làm, thời gian]
const G_PASSIVE = [
  ["The cake", 0, "make", "my mother", "yesterday", "Chiếc bánh", "mẹ tôi"], ["The letters", 1, "write", "Lan", "last week", "Những lá thư", "Lan"],
  ["The room", 0, "clean", "my brother", "this morning", "Căn phòng", "anh trai tôi"], ["The photos", 1, "take", "Tom", "last summer", "Những bức ảnh", "Tom"],
  ["Dinner", 0, "cook", "my father", "last night", "Bữa tối", "bố tôi"], ["The cars", 1, "wash", "the boys", "yesterday", "Những chiếc xe", "các cậu bé"],
  ["The song", 0, "sing", "the children", "at the party", "Bài hát", "bọn trẻ"]
];
