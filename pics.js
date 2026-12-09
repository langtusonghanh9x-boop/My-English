// Bộ từ có hình. Mỗi chủ đề có cấp độ thấp nhất: 1 = Bé, 2 = Thiếu nhi, 3 = Người lớn
// Mỗi từ: [hình, tiếng Anh, phiên âm, nghĩa]
// Hình: emoji; "#màu" = ô màu; "N*emoji" = lặp emoji N lần (để đếm số)
const PIC_TOPICS = [
  { name: "Con vật", icon: "🐶", level: 1, words: [
    ["🐶", "dog", "/dɔːɡ/", "con chó"], ["🐱", "cat", "/kæt/", "con mèo"], ["🐟", "fish", "/fɪʃ/", "con cá"],
    ["🐦", "bird", "/bɜːrd/", "con chim"], ["🐮", "cow", "/kaʊ/", "con bò"], ["🐷", "pig", "/pɪɡ/", "con lợn"],
    ["🐔", "chicken", "/ˈtʃɪkɪn/", "con gà"], ["🦆", "duck", "/dʌk/", "con vịt"], ["🐘", "elephant", "/ˈelɪfənt/", "con voi"],
    ["🐯", "tiger", "/ˈtaɪɡər/", "con hổ"], ["🦁", "lion", "/ˈlaɪən/", "sư tử"], ["🐵", "monkey", "/ˈmʌŋki/", "con khỉ"],
    ["🐰", "rabbit", "/ˈræbɪt/", "con thỏ"], ["🐴", "horse", "/hɔːrs/", "con ngựa"], ["🐻", "bear", "/ber/", "con gấu"],
    ["🐸", "frog", "/frɔːɡ/", "con ếch"], ["🦋", "butterfly", "/ˈbʌtərflaɪ/", "con bướm"], ["🐍", "snake", "/sneɪk/", "con rắn"]
  ]},
  { name: "Trái cây", icon: "🍎", level: 1, words: [
    ["🍎", "apple", "/ˈæpl/", "quả táo"], ["🍌", "banana", "/bəˈnænə/", "quả chuối"], ["🍊", "orange", "/ˈɔːrɪndʒ/", "quả cam"],
    ["🍇", "grapes", "/ɡreɪps/", "quả nho"], ["🍉", "watermelon", "/ˈwɔːtərmelən/", "dưa hấu"], ["🍓", "strawberry", "/ˈstrɔːberi/", "dâu tây"],
    ["🍍", "pineapple", "/ˈpaɪnæpl/", "quả dứa"], ["🥭", "mango", "/ˈmæŋɡoʊ/", "quả xoài"], ["🍋", "lemon", "/ˈlemən/", "quả chanh vàng"],
    ["🍑", "peach", "/piːtʃ/", "quả đào"], ["🥥", "coconut", "/ˈkoʊkənʌt/", "quả dừa"], ["🍒", "cherry", "/ˈtʃeri/", "quả anh đào"]
  ]},
  { name: "Màu sắc", icon: "🎨", level: 1, words: [
    ["#ef4444", "red", "/red/", "màu đỏ"], ["#3b82f6", "blue", "/bluː/", "màu xanh dương"], ["#22c55e", "green", "/ɡriːn/", "màu xanh lá"],
    ["#facc15", "yellow", "/ˈjeloʊ/", "màu vàng"], ["#f97316", "orange", "/ˈɔːrɪndʒ/", "màu cam"], ["#a855f7", "purple", "/ˈpɜːrpl/", "màu tím"],
    ["#ec4899", "pink", "/pɪŋk/", "màu hồng"], ["#92400e", "brown", "/braʊn/", "màu nâu"], ["#111827", "black", "/blæk/", "màu đen"],
    ["#ffffff", "white", "/waɪt/", "màu trắng"], ["#9ca3af", "gray", "/ɡreɪ/", "màu xám"]
  ]},
  { name: "Số đếm", icon: "🔢", level: 1, words: [
    ["1*🍎", "one", "/wʌn/", "số một"], ["2*🍎", "two", "/tuː/", "số hai"], ["3*🍎", "three", "/θriː/", "số ba"],
    ["4*🍎", "four", "/fɔːr/", "số bốn"], ["5*🍎", "five", "/faɪv/", "số năm"], ["6*⭐", "six", "/sɪks/", "số sáu"],
    ["7*⭐", "seven", "/ˈsevn/", "số bảy"], ["8*⭐", "eight", "/eɪt/", "số tám"], ["9*⭐", "nine", "/naɪn/", "số chín"],
    ["10*⭐", "ten", "/ten/", "số mười"]
  ]},
  { name: "Cơ thể", icon: "✋", level: 1, words: [
    ["👁️", "eye", "/aɪ/", "con mắt"], ["👂", "ear", "/ɪr/", "cái tai"], ["👃", "nose", "/noʊz/", "cái mũi"],
    ["👄", "mouth", "/maʊθ/", "cái miệng"], ["✋", "hand", "/hænd/", "bàn tay"], ["🦶", "foot", "/fʊt/", "bàn chân"],
    ["🦷", "tooth", "/tuːθ/", "cái răng"], ["💪", "arm", "/ɑːrm/", "cánh tay"], ["🦵", "leg", "/leɡ/", "cái chân"]
  ]},
  { name: "Xe cộ", icon: "🚗", level: 1, words: [
    ["🚗", "car", "/kɑːr/", "ô tô"], ["🚌", "bus", "/bʌs/", "xe buýt"], ["🚲", "bicycle", "/ˈbaɪsɪkl/", "xe đạp"],
    ["🏍️", "motorbike", "/ˈmoʊtərbaɪk/", "xe máy"], ["✈️", "plane", "/pleɪn/", "máy bay"], ["🚢", "ship", "/ʃɪp/", "tàu thủy"],
    ["🚆", "train", "/treɪn/", "tàu hỏa"], ["🚁", "helicopter", "/ˈhelɪkɑːptər/", "trực thăng"], ["🚕", "taxi", "/ˈtæksi/", "xe taxi"],
    ["🚀", "rocket", "/ˈrɑːkɪt/", "tên lửa"]
  ]},
  { name: "Đồ ăn", icon: "🍰", level: 1, words: [
    ["🍞", "bread", "/bred/", "bánh mì"], ["🍚", "rice", "/raɪs/", "cơm"], ["🍜", "noodles", "/ˈnuːdlz/", "mì, phở"],
    ["🥚", "egg", "/eɡ/", "quả trứng"], ["🥛", "milk", "/mɪlk/", "sữa"], ["🍰", "cake", "/keɪk/", "bánh ngọt"],
    ["🍦", "ice cream", "/ˈaɪs kriːm/", "kem"], ["🍕", "pizza", "/ˈpiːtsə/", "bánh pizza"], ["🍔", "hamburger", "/ˈhæmbɜːrɡər/", "bánh hamburger"],
    ["🧀", "cheese", "/tʃiːz/", "phô mai"], ["🥕", "carrot", "/ˈkærət/", "cà rốt"], ["🍅", "tomato", "/təˈmeɪtoʊ/", "cà chua"]
  ]},
  { name: "Thiên nhiên", icon: "🌈", level: 1, words: [
    ["☀️", "sun", "/sʌn/", "mặt trời"], ["🌙", "moon", "/muːn/", "mặt trăng"], ["⭐", "star", "/stɑːr/", "ngôi sao"],
    ["☁️", "cloud", "/klaʊd/", "đám mây"], ["🌧️", "rain", "/reɪn/", "mưa"], ["❄️", "snow", "/snoʊ/", "tuyết"],
    ["🌈", "rainbow", "/ˈreɪnboʊ/", "cầu vồng"], ["🌳", "tree", "/triː/", "cái cây"], ["🌸", "flower", "/ˈflaʊər/", "bông hoa"],
    ["🌊", "sea", "/siː/", "biển"], ["⛰️", "mountain", "/ˈmaʊntn/", "ngọn núi"], ["🔥", "fire", "/ˈfaɪər/", "lửa"]
  ]},
  { name: "Đồ dùng học tập", icon: "🎒", level: 1, words: [
    ["📚", "book", "/bʊk/", "quyển sách"], ["✏️", "pencil", "/ˈpensl/", "bút chì"], ["🖊️", "pen", "/pen/", "bút bi"],
    ["🎒", "bag", "/bæɡ/", "cặp sách"], ["✂️", "scissors", "/ˈsɪzərz/", "cái kéo"], ["📏", "ruler", "/ˈruːlər/", "thước kẻ"],
    ["🖍️", "crayon", "/ˈkreɪɑːn/", "bút sáp màu"], ["🏫", "school", "/skuːl/", "trường học"]
  ]},
  { name: "Quần áo", icon: "👕", level: 2, words: [
    ["👕", "T-shirt", "/ˈtiː ʃɜːrt/", "áo phông"], ["👖", "jeans", "/dʒiːnz/", "quần bò"], ["👗", "dress", "/dres/", "váy liền"],
    ["👟", "shoes", "/ʃuːz/", "đôi giày"], ["🧦", "socks", "/sɑːks/", "đôi tất"], ["🧢", "cap", "/kæp/", "mũ lưỡi trai"],
    ["🧥", "coat", "/koʊt/", "áo khoác"], ["🧣", "scarf", "/skɑːrf/", "khăn quàng"], ["🧤", "gloves", "/ɡlʌvz/", "găng tay"],
    ["👓", "glasses", "/ˈɡlæsɪz/", "kính mắt"]
  ]},
  { name: "Trong nhà", icon: "🏠", level: 2, words: [
    ["🛏️", "bed", "/bed/", "cái giường"], ["🪑", "chair", "/tʃer/", "cái ghế"], ["🚪", "door", "/dɔːr/", "cửa ra vào"],
    ["📺", "television", "/ˈtelɪvɪʒn/", "ti vi"], ["🛁", "bathtub", "/ˈbæθtʌb/", "bồn tắm"], ["⏰", "clock", "/klɑːk/", "đồng hồ"],
    ["💡", "light bulb", "/ˈlaɪt bʌlb/", "bóng đèn"], ["🔑", "key", "/kiː/", "chìa khóa"], ["📱", "phone", "/foʊn/", "điện thoại"],
    ["💻", "laptop", "/ˈlæptɑːp/", "máy tính xách tay"], ["🍳", "frying pan", "/ˈfraɪɪŋ pæn/", "cái chảo"], ["🧸", "teddy bear", "/ˈtedi ber/", "gấu bông"]
  ]},
  { name: "Hoạt động", icon: "⚽", level: 2, words: [
    ["⚽", "football", "/ˈfʊtbɔːl/", "bóng đá"], ["🏀", "basketball", "/ˈbæskɪtbɔːl/", "bóng rổ"], ["🏸", "badminton", "/ˈbædmɪntən/", "cầu lông"],
    ["🏊", "swim", "/swɪm/", "bơi"], ["🏃", "run", "/rʌn/", "chạy"], ["🚴", "cycle", "/ˈsaɪkl/", "đạp xe"],
    ["📖", "read", "/riːd/", "đọc"], ["✍️", "write", "/raɪt/", "viết"], ["🎤", "sing", "/sɪŋ/", "hát"],
    ["💃", "dance", "/dæns/", "nhảy múa"], ["😴", "sleep", "/sliːp/", "ngủ"], ["🎨", "paint", "/peɪnt/", "vẽ tranh"]
  ]},
  { name: "Cảm xúc", icon: "😀", level: 2, words: [
    ["😀", "happy", "/ˈhæpi/", "vui vẻ"], ["😢", "sad", "/sæd/", "buồn"], ["😠", "angry", "/ˈæŋɡri/", "tức giận"],
    ["😨", "scared", "/skerd/", "sợ hãi"], ["😮", "surprised", "/sərˈpraɪzd/", "ngạc nhiên"], ["🥱", "tired", "/ˈtaɪərd/", "mệt mỏi"],
    ["🤒", "sick", "/sɪk/", "bị ốm"], ["🥶", "cold", "/koʊld/", "lạnh"], ["🥵", "hot", "/hɑːt/", "nóng"],
    ["😕", "confused", "/kənˈfjuːzd/", "bối rối"], ["😋", "delicious", "/dɪˈlɪʃəs/", "ngon"]
  ]},
  { name: "Nghề nghiệp", icon: "👩‍⚕️", level: 3, words: [
    ["👨‍⚕️", "doctor", "/ˈdɑːktər/", "bác sĩ"], ["👩‍⚕️", "nurse", "/nɜːrs/", "y tá"], ["👩‍🏫", "teacher", "/ˈtiːtʃər/", "giáo viên"],
    ["👨‍🍳", "chef", "/ʃef/", "đầu bếp"], ["👮", "police officer", "/pəˈliːs ɔːfɪsər/", "cảnh sát"], ["👨‍🚒", "firefighter", "/ˈfaɪərfaɪtər/", "lính cứu hỏa"],
    ["👩‍🌾", "farmer", "/ˈfɑːrmər/", "nông dân"], ["👨‍✈️", "pilot", "/ˈpaɪlət/", "phi công"], ["👩‍🔬", "scientist", "/ˈsaɪəntɪst/", "nhà khoa học"],
    ["👨‍🎨", "artist", "/ˈɑːrtɪst/", "họa sĩ"], ["👩‍💻", "programmer", "/ˈproʊɡræmər/", "lập trình viên"], ["👷", "builder", "/ˈbɪldər/", "thợ xây"]
  ]},
  { name: "Địa điểm", icon: "🏥", level: 3, words: [
    ["🏥", "hospital", "/ˈhɑːspɪtl/", "bệnh viện"], ["🏦", "bank", "/bæŋk/", "ngân hàng"], ["🏪", "shop", "/ʃɑːp/", "cửa hàng"],
    ["🏨", "hotel", "/hoʊˈtel/", "khách sạn"], ["🏠", "house", "/haʊs/", "ngôi nhà"], ["🏛️", "museum", "/mjuˈziːəm/", "bảo tàng"],
    ["🏟️", "stadium", "/ˈsteɪdiəm/", "sân vận động"], ["🏞️", "park", "/pɑːrk/", "công viên"], ["🏖️", "beach", "/biːtʃ/", "bãi biển"],
    ["🛫", "airport", "/ˈerpɔːrt/", "sân bay"], ["🍴", "restaurant", "/ˈrestrɑːnt/", "nhà hàng"], ["📮", "post office", "/ˈpoʊst ɔːfɪs/", "bưu điện"]
  ]}
];
