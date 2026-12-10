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
    ["🐸", "frog", "/frɔːɡ/", "con ếch"], ["🦋", "butterfly", "/ˈbʌtərflaɪ/", "con bướm"], ["🐍", "snake", "/sneɪk/", "con rắn"],
    ["🐭", "mouse", "/maʊs/", "con chuột"], ["🐑", "sheep", "/ʃiːp/", "con cừu"], ["🐐", "goat", "/ɡoʊt/", "con dê"],
    ["🐃", "buffalo", "/ˈbʌfəloʊ/", "con trâu"], ["🦒", "giraffe", "/dʒəˈræf/", "hươu cao cổ"], ["🦓", "zebra", "/ˈziːbrə/", "ngựa vằn"],
    ["🐼", "panda", "/ˈpændə/", "gấu trúc"], ["🐨", "koala", "/koʊˈɑːlə/", "gấu túi"], ["🦊", "fox", "/fɑːks/", "con cáo"],
    ["🐺", "wolf", "/wʊlf/", "chó sói"], ["🦘", "kangaroo", "/ˌkæŋɡəˈruː/", "chuột túi"], ["🐪", "camel", "/ˈkæməl/", "lạc đà"],
    ["🐢", "turtle", "/ˈtɜːrtl/", "con rùa"], ["🐊", "crocodile", "/ˈkrɑːkədaɪl/", "cá sấu"], ["🦛", "hippo", "/ˈhɪpoʊ/", "hà mã"],
    ["🦏", "rhino", "/ˈraɪnoʊ/", "tê giác"], ["🐆", "leopard", "/ˈlepərd/", "con báo"], ["🦌", "deer", "/dɪr/", "con hươu"],
    ["🐿️", "squirrel", "/ˈskwɜːrəl/", "con sóc"], ["🦔", "hedgehog", "/ˈhedʒhɑːɡ/", "con nhím"], ["🐹", "hamster", "/ˈhæmstər/", "chuột hamster"],
    ["🦇", "bat", "/bæt/", "con dơi"], ["🦉", "owl", "/aʊl/", "con cú"], ["🐧", "penguin", "/ˈpeŋɡwɪn/", "chim cánh cụt"],
    ["🦜", "parrot", "/ˈpærət/", "con vẹt"], ["🦅", "eagle", "/ˈiːɡl/", "đại bàng"], ["🦢", "swan", "/swɑːn/", "thiên nga"],
    ["🦚", "peacock", "/ˈpiːkɑːk/", "con công"], ["🦩", "flamingo", "/fləˈmɪŋɡoʊ/", "chim hồng hạc"], ["🐓", "rooster", "/ˈruːstər/", "gà trống"],
    ["🐝", "bee", "/biː/", "con ong"], ["🐜", "ant", "/ænt/", "con kiến"], ["🐞", "ladybug", "/ˈleɪdibʌɡ/", "bọ rùa"],
    ["🐛", "caterpillar", "/ˈkætərpɪlər/", "sâu bướm"], ["🐌", "snail", "/sneɪl/", "ốc sên"], ["🕷️", "spider", "/ˈspaɪdər/", "con nhện"],
    ["🦟", "mosquito", "/məˈskiːtoʊ/", "con muỗi"]
  ]},
  { name: "Trái cây", icon: "🍎", level: 1, words: [
    ["🍎", "apple", "/ˈæpl/", "quả táo"], ["🍌", "banana", "/bəˈnænə/", "quả chuối"], ["🍊", "orange", "/ˈɔːrɪndʒ/", "quả cam"],
    ["🍇", "grapes", "/ɡreɪps/", "quả nho"], ["🍉", "watermelon", "/ˈwɔːtərmelən/", "dưa hấu"], ["🍓", "strawberry", "/ˈstrɔːberi/", "dâu tây"],
    ["🍍", "pineapple", "/ˈpaɪnæpl/", "quả dứa"], ["🥭", "mango", "/ˈmæŋɡoʊ/", "quả xoài"], ["🍋", "lemon", "/ˈlemən/", "quả chanh vàng"],
    ["🍑", "peach", "/piːtʃ/", "quả đào"], ["🥥", "coconut", "/ˈkoʊkənʌt/", "quả dừa"], ["🍒", "cherry", "/ˈtʃeri/", "quả anh đào"],
    ["🍐", "pear", "/per/", "quả lê"], ["🥝", "kiwi", "/ˈkiːwiː/", "quả kiwi"], ["🥑", "avocado", "/ˌævəˈkɑːdoʊ/", "quả bơ"],
    ["🍈", "melon", "/ˈmelən/", "dưa lưới"], ["🫐", "blueberries", "/ˈbluːberiz/", "quả việt quất"], ["🍏", "green apple", "/ˌɡriːn ˈæpl/", "táo xanh"]
  ]},
  { name: "Màu sắc", icon: "🎨", level: 1, words: [
    ["#ef4444", "red", "/red/", "màu đỏ"], ["#3b82f6", "blue", "/bluː/", "màu xanh dương"], ["#22c55e", "green", "/ɡriːn/", "màu xanh lá"],
    ["#facc15", "yellow", "/ˈjeloʊ/", "màu vàng"], ["#f97316", "orange", "/ˈɔːrɪndʒ/", "màu cam"], ["#a855f7", "purple", "/ˈpɜːrpl/", "màu tím"],
    ["#ec4899", "pink", "/pɪŋk/", "màu hồng"], ["#92400e", "brown", "/braʊn/", "màu nâu"], ["#111827", "black", "/blæk/", "màu đen"],
    ["#ffffff", "white", "/waɪt/", "màu trắng"], ["#9ca3af", "gray", "/ɡreɪ/", "màu xám"],
    ["#f59e0b", "gold", "/ɡoʊld/", "màu vàng kim"], ["#cbd5e1", "silver", "/ˈsɪlvər/", "màu bạc"], ["#1e3a8a", "navy blue", "/ˌneɪvi ˈbluː/", "xanh hải quân"],
    ["#7dd3fc", "light blue", "/ˌlaɪt ˈbluː/", "xanh da trời nhạt"], ["#166534", "dark green", "/ˌdɑːrk ˈɡriːn/", "xanh lá đậm"], ["#14b8a6", "turquoise", "/ˈtɜːrkwɔɪz/", "xanh ngọc"],
    ["#7f1d1d", "maroon", "/məˈruːn/", "màu đỏ sẫm"], ["#e7d3b0", "beige", "/beɪʒ/", "màu be"]
  ]},
  { name: "Số đếm", icon: "🔢", level: 1, words: [
    ["1*🍎", "one", "/wʌn/", "số một"], ["2*🍎", "two", "/tuː/", "số hai"], ["3*🍎", "three", "/θriː/", "số ba"],
    ["4*🍎", "four", "/fɔːr/", "số bốn"], ["5*🍎", "five", "/faɪv/", "số năm"], ["6*⭐", "six", "/sɪks/", "số sáu"],
    ["7*⭐", "seven", "/ˈsevn/", "số bảy"], ["8*⭐", "eight", "/eɪt/", "số tám"], ["9*⭐", "nine", "/naɪn/", "số chín"],
    ["10*⭐", "ten", "/ten/", "số mười"],
    ["11*⭐", "eleven", "/ɪˈlevn/", "mười một"], ["12*⭐", "twelve", "/twelv/", "mười hai"], ["13*⭐", "thirteen", "/ˌθɜːrˈtiːn/", "mười ba"],
    ["14*⭐", "fourteen", "/ˌfɔːrˈtiːn/", "mười bốn"], ["15*⭐", "fifteen", "/ˌfɪfˈtiːn/", "mười lăm"], ["16*⭐", "sixteen", "/ˌsɪksˈtiːn/", "mười sáu"],
    ["17*⭐", "seventeen", "/ˌsevnˈtiːn/", "mười bảy"], ["18*⭐", "eighteen", "/ˌeɪˈtiːn/", "mười tám"], ["19*⭐", "nineteen", "/ˌnaɪnˈtiːn/", "mười chín"],
    ["20*⭐", "twenty", "/ˈtwenti/", "hai mươi"]
  ]},
  { name: "Cơ thể", icon: "✋", level: 1, words: [
    ["👁️", "eye", "/aɪ/", "con mắt"], ["👂", "ear", "/ɪr/", "cái tai"], ["👃", "nose", "/noʊz/", "cái mũi"],
    ["👄", "mouth", "/maʊθ/", "cái miệng"], ["✋", "hand", "/hænd/", "bàn tay"], ["🦶", "foot", "/fʊt/", "bàn chân"],
    ["🦷", "tooth", "/tuːθ/", "cái răng"], ["💪", "arm", "/ɑːrm/", "cánh tay"], ["🦵", "leg", "/leɡ/", "cái chân"],
    ["👅", "tongue", "/tʌŋ/", "cái lưỡi"], ["👩‍🦰", "hair", "/her/", "mái tóc"],
    ["🧔", "beard", "/bɪrd/", "bộ râu"], ["☝️", "finger", "/ˈfɪŋɡər/", "ngón tay"], ["💅", "nail", "/neɪl/", "móng tay"],
    ["🧠", "brain", "/breɪn/", "bộ não"], ["❤️", "heart", "/hɑːrt/", "trái tim"], ["🦴", "bone", "/boʊn/", "xương"],
      ]},
  { name: "Xe cộ", icon: "🚗", level: 1, words: [
    ["🚗", "car", "/kɑːr/", "ô tô"], ["🚌", "bus", "/bʌs/", "xe buýt"], ["🚲", "bicycle", "/ˈbaɪsɪkl/", "xe đạp"],
    ["🏍️", "motorbike", "/ˈmoʊtərbaɪk/", "xe máy"], ["✈️", "plane", "/pleɪn/", "máy bay"], ["🚢", "ship", "/ʃɪp/", "tàu thủy"],
    ["🚆", "train", "/treɪn/", "tàu hỏa"], ["🚁", "helicopter", "/ˈhelɪkɑːptər/", "trực thăng"], ["🚕", "taxi", "/ˈtæksi/", "xe taxi"],
    ["🚀", "rocket", "/ˈrɑːkɪt/", "tên lửa"],
    ["🚚", "truck", "/trʌk/", "xe tải"], ["🚑", "ambulance", "/ˈæmbjələns/", "xe cứu thương"], ["🚒", "fire engine", "/ˈfaɪər endʒɪn/", "xe cứu hỏa"],
    ["🚓", "police car", "/pəˈliːs kɑːr/", "xe cảnh sát"], ["🚜", "tractor", "/ˈtræktər/", "máy cày"], ["🛴", "scooter", "/ˈskuːtər/", "xe trượt scooter"],
    ["🚤", "speedboat", "/ˈspiːdboʊt/", "ca nô"], ["⛵", "sailboat", "/ˈseɪlboʊt/", "thuyền buồm"], ["🛶", "canoe", "/kəˈnuː/", "chiếc xuồng"],
    ["🚇", "subway", "/ˈsʌbweɪ/", "tàu điện ngầm"], ["🚠", "cable car", "/ˈkeɪbl kɑːr/", "cáp treo"], ["🚐", "van", "/væn/", "xe van"]
  ]},
  { name: "Đồ ăn", icon: "🍰", level: 1, words: [
    ["🍞", "bread", "/bred/", "bánh mì"], ["🍚", "rice", "/raɪs/", "cơm"], ["🍜", "noodles", "/ˈnuːdlz/", "mì, phở"],
    ["🥚", "egg", "/eɡ/", "quả trứng"], ["🥛", "milk", "/mɪlk/", "sữa"], ["🍰", "cake", "/keɪk/", "bánh ngọt"],
    ["🍦", "ice cream", "/ˈaɪs kriːm/", "kem"], ["🍕", "pizza", "/ˈpiːtsə/", "bánh pizza"], ["🍔", "hamburger", "/ˈhæmbɜːrɡər/", "bánh hamburger"],
    ["🧀", "cheese", "/tʃiːz/", "phô mai"], ["🍲", "soup", "/suːp/", "món canh, súp"], ["🥗", "salad", "/ˈsæləd/", "rau trộn"], ["🍟", "French fries", "/ˌfrentʃ ˈfraɪz/", "khoai tây chiên"],
    ["🌭", "hot dog", "/ˈhɑːt dɔːɡ/", "bánh mì kẹp xúc xích"], ["🥪", "sandwich", "/ˈsænwɪtʃ/", "bánh sandwich"], ["🍗", "fried chicken", "/ˌfraɪd ˈtʃɪkɪn/", "gà rán"],
    ["🥩", "meat", "/miːt/", "thịt"], ["🍣", "sushi", "/ˈsuːʃi/", "món sushi"], ["🥟", "dumpling", "/ˈdʌmplɪŋ/", "bánh bao, sủi cảo"],
    ["🍪", "cookie", "/ˈkʊki/", "bánh quy"], ["🍫", "chocolate", "/ˈtʃɔːklət/", "sô-cô-la"], ["🍬", "candy", "/ˈkændi/", "cái kẹo"],
    ["🍯", "honey", "/ˈhʌni/", "mật ong"], ["🍿", "popcorn", "/ˈpɑːpkɔːrn/", "bỏng ngô"], ["🥞", "pancakes", "/ˈpænkeɪks/", "bánh kếp"],
    ["🍩", "donut", "/ˈdoʊnʌt/", "bánh vòng"], ["🧈", "butter", "/ˈbʌtər/", "bơ (làm từ sữa)"]
  ]},
  { name: "Thiên nhiên", icon: "🌈", level: 1, words: [
    ["☀️", "sun", "/sʌn/", "mặt trời"], ["🌙", "moon", "/muːn/", "mặt trăng"], ["⭐", "star", "/stɑːr/", "ngôi sao"],
    ["☁️", "cloud", "/klaʊd/", "đám mây"], ["🌧️", "rain", "/reɪn/", "mưa"], ["❄️", "snow", "/snoʊ/", "tuyết"],
    ["🌈", "rainbow", "/ˈreɪnboʊ/", "cầu vồng"], ["🌳", "tree", "/triː/", "cái cây"], ["🌸", "flower", "/ˈflaʊər/", "bông hoa"],
    ["🌊", "sea", "/siː/", "biển"], ["⛰️", "mountain", "/ˈmaʊntn/", "ngọn núi"], ["🔥", "fire", "/ˈfaɪər/", "lửa"],
    ["🌋", "volcano", "/vɑːlˈkeɪnoʊ/", "núi lửa"], ["🏝️", "island", "/ˈaɪlənd/", "hòn đảo"],
    ["🏜️", "desert", "/ˈdezərt/", "sa mạc"], ["🌲", "forest", "/ˈfɔːrɪst/", "khu rừng"], ["🌾", "field", "/fiːld/", "cánh đồng"],
    ["🍃", "leaf", "/liːf/", "chiếc lá"], ["🌵", "cactus", "/ˈkæktəs/", "cây xương rồng"], ["🌍", "earth", "/ɜːrθ/", "trái đất"],
    ["⚡", "lightning", "/ˈlaɪtnɪŋ/", "tia chớp"], ["🪨", "rock", "/rɑːk/", "hòn đá"], ["🌻", "sunflower", "/ˈsʌnflaʊər/", "hoa hướng dương"],
    ["🌹", "rose", "/roʊz/", "hoa hồng"], ["🌷", "tulip", "/ˈtuːlɪp/", "hoa tulip"]
  ]},
  { name: "Đồ dùng học tập", icon: "🎒", level: 1, words: [
    ["📚", "book", "/bʊk/", "quyển sách"], ["✏️", "pencil", "/ˈpensl/", "bút chì"], ["🖊️", "pen", "/pen/", "bút bi"],
    ["🎒", "bag", "/bæɡ/", "cặp sách"], ["✂️", "scissors", "/ˈsɪzərz/", "cái kéo"], ["📏", "ruler", "/ˈruːlər/", "thước kẻ"],
    ["🖍️", "crayon", "/ˈkreɪɑːn/", "bút sáp màu"], ["🏫", "school", "/skuːl/", "trường học"],
    ["📓", "notebook", "/ˈnoʊtbʊk/", "quyển vở"], ["📐", "set square", "/ˈset skwer/", "thước ê-ke"], ["📎", "paper clip", "/ˈpeɪpər klɪp/", "kẹp giấy"],
    ["🖌️", "paintbrush", "/ˈpeɪntbrʌʃ/", "cây cọ vẽ"], ["🌐", "globe", "/ɡloʊb/", "quả địa cầu"], ["🔬", "microscope", "/ˈmaɪkrəskoʊp/", "kính hiển vi"],
    ["📅", "calendar", "/ˈkæləndər/", "tờ lịch"], ["🖥️", "computer", "/kəmˈpjuːtər/", "máy tính"], ["📋", "clipboard", "/ˈklɪpbɔːrd/", "bìa kẹp giấy"],
      ]},
  { name: "Động vật biển", icon: "🐳", level: 1, words: [
    ["🐳", "whale", "/weɪl/", "cá voi"], ["🐬", "dolphin", "/ˈdɑːlfɪn/", "cá heo"], ["🦈", "shark", "/ʃɑːrk/", "cá mập"],
    ["🐙", "octopus", "/ˈɑːktəpəs/", "bạch tuộc"], ["🦀", "crab", "/kræb/", "con cua"], ["🦐", "shrimp", "/ʃrɪmp/", "con tôm"],
    ["🦑", "squid", "/skwɪd/", "con mực"], ["🦞", "lobster", "/ˈlɑːbstər/", "tôm hùm"], ["🐡", "pufferfish", "/ˈpʌfərfɪʃ/", "cá nóc"],
    ["🐚", "shell", "/ʃel/", "vỏ ốc"], ["🦭", "seal", "/siːl/", "hải cẩu"], ["🐠", "clownfish", "/ˈklaʊnfɪʃ/", "cá hề"]
  ]},
  { name: "Rau củ", icon: "🥕", level: 1, words: [
    ["🥕", "carrot", "/ˈkærət/", "cà rốt"], ["🍅", "tomato", "/təˈmeɪtoʊ/", "cà chua"], ["🥔", "potato", "/pəˈteɪtoʊ/", "khoai tây"],
    ["🌽", "corn", "/kɔːrn/", "bắp ngô"], ["🥦", "broccoli", "/ˈbrɑːkəli/", "bông cải xanh"], ["🥒", "cucumber", "/ˈkjuːkʌmbər/", "dưa chuột"],
    ["🍆", "eggplant", "/ˈeɡplænt/", "cà tím"], ["🌶️", "chili", "/ˈtʃɪli/", "quả ớt"], ["🧄", "garlic", "/ˈɡɑːrlɪk/", "củ tỏi"],
    ["🧅", "onion", "/ˈʌnjən/", "củ hành tây"], ["🍄", "mushroom", "/ˈmʌʃruːm/", "cây nấm"], ["🥬", "lettuce", "/ˈletɪs/", "rau xà lách"],
    ["🫑", "bell pepper", "/ˈbel pepər/", "ớt chuông"], ["🍠", "sweet potato", "/ˌswiːt pəˈteɪtoʊ/", "khoai lang"], ["🥜", "peanut", "/ˈpiːnʌt/", "củ lạc"],
    ["🎃", "pumpkin", "/ˈpʌmpkɪn/", "quả bí ngô"]
  ]},
  { name: "Đồ uống", icon: "🧃", level: 1, words: [
    ["💧", "water", "/ˈwɔːtər/", "nước"], ["☕", "coffee", "/ˈkɔːfi/", "cà phê"], ["🍵", "tea", "/tiː/", "trà"],
    ["🧃", "juice", "/dʒuːs/", "nước ép"], ["🥤", "soda", "/ˈsoʊdə/", "nước ngọt"], ["🧋", "bubble tea", "/ˈbʌbl tiː/", "trà sữa trân châu"],
    ["🍹", "smoothie", "/ˈsmuːði/", "sinh tố"], ["🧊", "ice", "/aɪs/", "nước đá"]
  ]},
  { name: "Gia đình", icon: "👨‍👩‍👧", level: 1, words: [
    ["👨", "father", "/ˈfɑːðər/", "bố"], ["👩", "mother", "/ˈmʌðər/", "mẹ"], ["👦", "brother", "/ˈbrʌðər/", "anh / em trai"],
    ["👧", "sister", "/ˈsɪstər/", "chị / em gái"], ["👶", "baby", "/ˈbeɪbi/", "em bé"], ["👴", "grandfather", "/ˈɡrænfɑːðər/", "ông"],
    ["👵", "grandmother", "/ˈɡrænmʌðər/", "bà"], ["👨‍👩‍👧", "family", "/ˈfæməli/", "gia đình"], ["👫", "friends", "/frendz/", "bạn bè"]
  ]},
  { name: "Đồ chơi", icon: "🧸", level: 1, words: [
    ["🎈", "balloon", "/bəˈluːn/", "bóng bay"], ["🪁", "kite", "/kaɪt/", "con diều"], ["🪀", "yo-yo", "/ˈjoʊjoʊ/", "con yo-yo"],
    ["🧩", "puzzle", "/ˈpʌzl/", "trò ghép hình"], ["🎲", "dice", "/daɪs/", "xúc xắc"], ["🤖", "robot", "/ˈroʊbɑːt/", "người máy"],
    ["🎮", "video game", "/ˈvɪdioʊ ɡeɪm/", "trò chơi điện tử"], ["🛹", "skateboard", "/ˈskeɪtbɔːrd/", "ván trượt"], ["🎁", "gift", "/ɡɪft/", "món quà"],
    ["🎠", "carousel", "/ˌkærəˈsel/", "đu quay ngựa gỗ"], ["🪆", "doll", "/dɑːl/", "búp bê"], ["🥎", "ball", "/bɔːl/", "quả bóng"]
  ]},
  { name: "Quần áo", icon: "👕", level: 2, words: [
    ["👕", "T-shirt", "/ˈtiː ʃɜːrt/", "áo phông"], ["👖", "jeans", "/dʒiːnz/", "quần bò"], ["👗", "dress", "/dres/", "váy liền"],
    ["👟", "shoes", "/ʃuːz/", "đôi giày"], ["🧦", "socks", "/sɑːks/", "đôi tất"], ["🧢", "cap", "/kæp/", "mũ lưỡi trai"],
    ["🧥", "coat", "/koʊt/", "áo khoác"], ["🧣", "scarf", "/skɑːrf/", "khăn quàng"], ["🧤", "gloves", "/ɡlʌvz/", "găng tay"],
    ["👓", "glasses", "/ˈɡlæsɪz/", "kính mắt"],
    ["👢", "boots", "/buːts/", "đôi bốt"], ["👠", "high heels", "/ˌhaɪ ˈhiːlz/", "giày cao gót"], ["👒", "hat", "/hæt/", "cái mũ"],
    ["🩳", "shorts", "/ʃɔːrts/", "quần đùi"], ["👔", "shirt", "/ʃɜːrt/", "áo sơ mi"], ["👚", "blouse", "/blaʊs/", "áo kiểu nữ"],
    ["🩱", "swimsuit", "/ˈswɪmsuːt/", "đồ bơi"], ["🩴", "flip-flops", "/ˈflɪp flɑːps/", "dép tông"], ["👜", "handbag", "/ˈhændbæɡ/", "túi xách"],
    ["👛", "purse", "/pɜːrs/", "cái ví"], ["⌚", "watch", "/wɑːtʃ/", "đồng hồ đeo tay"], ["💍", "ring", "/rɪŋ/", "chiếc nhẫn"],
    ["🎀", "ribbon", "/ˈrɪbən/", "cái nơ"], ["🥽", "goggles", "/ˈɡɑːɡlz/", "kính bơi"]
  ]},
  { name: "Trong nhà", icon: "🏠", level: 2, words: [
    ["🛏️", "bed", "/bed/", "cái giường"], ["🪑", "chair", "/tʃer/", "cái ghế"], ["🚪", "door", "/dɔːr/", "cửa ra vào"],
    ["📺", "television", "/ˈtelɪvɪʒn/", "ti vi"], ["🛁", "bathtub", "/ˈbæθtʌb/", "bồn tắm"], ["⏰", "clock", "/klɑːk/", "đồng hồ"],
    ["💡", "light bulb", "/ˈlaɪt bʌlb/", "bóng đèn"], ["🔑", "key", "/kiː/", "chìa khóa"], ["📱", "phone", "/foʊn/", "điện thoại"],
    ["💻", "laptop", "/ˈlæptɑːp/", "máy tính xách tay"], ["🍳", "frying pan", "/ˈfraɪɪŋ pæn/", "cái chảo"], ["🧸", "teddy bear", "/ˈtedi ber/", "gấu bông"],
    ["🛋️", "sofa", "/ˈsoʊfə/", "ghế sofa"], ["🪟", "window", "/ˈwɪndoʊ/", "cửa sổ"], ["🚿", "shower", "/ˈʃaʊər/", "vòi hoa sen"],
    ["🚽", "toilet", "/ˈtɔɪlət/", "bồn cầu"], ["🪞", "mirror", "/ˈmɪrər/", "cái gương"], ["🧹", "broom", "/bruːm/", "cái chổi"],
    ["🧺", "basket", "/ˈbæskɪt/", "cái giỏ"], ["🥄", "spoon", "/spuːn/", "cái thìa"], ["🔪", "knife", "/naɪf/", "con dao"],
    ["🥢", "chopsticks", "/ˈtʃɑːpstɪks/", "đôi đũa"], ["🍽️", "plate", "/pleɪt/", "cái đĩa"], ["🫖", "teapot", "/ˈtiːpɑːt/", "ấm trà"],
    ["🪥", "toothbrush", "/ˈtuːθbrʌʃ/", "bàn chải đánh răng"], ["🧼", "soap", "/soʊp/", "xà phòng"], ["🕯️", "candle", "/ˈkændl/", "cây nến"],
    ["☂️", "umbrella", "/ʌmˈbrelə/", "cái ô"], ["🗑️", "trash can", "/ˈtræʃ kæn/", "thùng rác"], ["🖼️", "picture", "/ˈpɪktʃər/", "bức tranh"],
    ["🪴", "plant pot", "/ˈplænt pɑːt/", "chậu cây"], ["📦", "box", "/bɑːks/", "cái hộp"]
  ]},
  { name: "Hoạt động", icon: "⚽", level: 2, words: [
    ["⚽", "football", "/ˈfʊtbɔːl/", "bóng đá"], ["🏀", "basketball", "/ˈbæskɪtbɔːl/", "bóng rổ"], ["🏸", "badminton", "/ˈbædmɪntən/", "cầu lông"],
    ["🏊", "swim", "/swɪm/", "bơi"], ["🏃", "run", "/rʌn/", "chạy"], ["🚴", "cycle", "/ˈsaɪkl/", "đạp xe"],
    ["📖", "read", "/riːd/", "đọc"], ["✍️", "write", "/raɪt/", "viết"], ["🎤", "sing", "/sɪŋ/", "hát"],
    ["💃", "dance", "/dæns/", "nhảy múa"], ["😴", "sleep", "/sliːp/", "ngủ"], ["🎨", "paint", "/peɪnt/", "vẽ tranh"],
    ["🎾", "tennis", "/ˈtenɪs/", "quần vợt"], ["🏓", "table tennis", "/ˈteɪbl tenɪs/", "bóng bàn"], ["🏐", "volleyball", "/ˈvɑːlibɔːl/", "bóng chuyền"],
    ["🧗", "climb", "/klaɪm/", "leo trèo"], ["🎣", "go fishing", "/ˌɡoʊ ˈfɪʃɪŋ/", "đi câu cá"], ["⛸️", "ice skating", "/ˈaɪs skeɪtɪŋ/", "trượt băng"],
    ["🧘", "yoga", "/ˈjoʊɡə/", "tập yoga"], ["🚶", "walk", "/wɔːk/", "đi bộ"], ["🏋️", "lift weights", "/ˌlɪft ˈweɪts/", "nâng tạ"],
    ["🥊", "boxing", "/ˈbɑːksɪŋ/", "đấm bốc"], ["🏄", "surf", "/sɜːrf/", "lướt sóng"], ["⛷️", "ski", "/skiː/", "trượt tuyết"],
    ["🛒", "go shopping", "/ˌɡoʊ ˈʃɑːpɪŋ/", "đi mua sắm"], ["🤳", "take a selfie", "/ˌteɪk ə ˈselfi/", "chụp ảnh tự sướng"], ["🗣️", "talk", "/tɔːk/", "nói chuyện"],
    ["🧑‍🍳", "cook", "/kʊk/", "nấu ăn"]
  ]},
  { name: "Cảm xúc", icon: "😀", level: 2, words: [
    ["😀", "happy", "/ˈhæpi/", "vui vẻ"], ["😢", "sad", "/sæd/", "buồn"], ["😠", "angry", "/ˈæŋɡri/", "tức giận"],
    ["😨", "scared", "/skerd/", "sợ hãi"], ["😮", "surprised", "/sərˈpraɪzd/", "ngạc nhiên"], ["🥱", "tired", "/ˈtaɪərd/", "mệt mỏi"],
    ["🤒", "sick", "/sɪk/", "bị ốm"], ["🥶", "cold", "/koʊld/", "lạnh"], ["🥵", "hot", "/hɑːt/", "nóng"],
    ["😕", "confused", "/kənˈfjuːzd/", "bối rối"], ["😋", "delicious", "/dɪˈlɪʃəs/", "ngon"],
    ["🤩", "excited", "/ɪkˈsaɪtɪd/", "hào hứng"], ["😳", "embarrassed", "/ɪmˈbærəst/", "ngượng, xấu hổ"], ["😪", "sleepy", "/ˈsliːpi/", "buồn ngủ"],
    ["😒", "bored", "/bɔːrd/", "chán"], ["😟", "worried", "/ˈwɜːrid/", "lo lắng"], ["😬", "nervous", "/ˈnɜːrvəs/", "hồi hộp"],
    ["😌", "calm", "/kɑːm/", "bình tĩnh"], ["😎", "cool", "/kuːl/", "ngầu"], ["🤔", "curious", "/ˈkjʊriəs/", "tò mò"],
    ["🥰", "loved", "/lʌvd/", "được yêu thương"], ["😭", "crying", "/ˈkraɪɪŋ/", "đang khóc"], ["😂", "laughing", "/ˈlæfɪŋ/", "cười lớn"],
    ["🤗", "friendly", "/ˈfrendli/", "thân thiện"], ["😤", "proud", "/praʊd/", "tự hào"]
  ]},
  { name: "Thời tiết", icon: "⛅", level: 2, words: [
    ["🌞", "sunny", "/ˈsʌni/", "trời nắng"], ["⛅", "cloudy", "/ˈklaʊdi/", "nhiều mây"], ["🌦️", "rainy", "/ˈreɪni/", "trời mưa"],
    ["🌨️", "snowy", "/ˈsnoʊi/", "có tuyết"], ["💨", "windy", "/ˈwɪndi/", "có gió"], ["🌫️", "foggy", "/ˈfɑːɡi/", "có sương mù"],
    ["⛈️", "stormy", "/ˈstɔːrmi/", "có bão"], ["🌪️", "tornado", "/tɔːrˈneɪdoʊ/", "lốc xoáy"], ["🌱", "spring", "/sprɪŋ/", "mùa xuân"],
    ["⛱️", "summer", "/ˈsʌmər/", "mùa hè"], ["🍂", "autumn", "/ˈɔːtəm/", "mùa thu"], ["⛄", "winter", "/ˈwɪntər/", "mùa đông"]
  ]},
  { name: "Nhạc cụ", icon: "🎸", level: 2, words: [
    ["🎸", "guitar", "/ɡɪˈtɑːr/", "đàn ghi-ta"], ["🎹", "piano", "/piˈænoʊ/", "đàn piano"], ["🥁", "drum", "/drʌm/", "cái trống"],
    ["🎻", "violin", "/ˌvaɪəˈlɪn/", "đàn vi-ô-lông"], ["🎺", "trumpet", "/ˈtrʌmpɪt/", "kèn trumpet"], ["🎷", "saxophone", "/ˈsæksəfoʊn/", "kèn saxophone"],
    ["🪕", "banjo", "/ˈbændʒoʊ/", "đàn banjo"], ["🪗", "accordion", "/əˈkɔːrdiən/", "đàn accordion"], ["🎧", "headphones", "/ˈhedfoʊnz/", "tai nghe"],
    ["🔔", "bell", "/bel/", "cái chuông"], ["🎵", "music", "/ˈmjuːzɪk/", "âm nhạc"], ["📻", "radio", "/ˈreɪdioʊ/", "cái đài"]
  ]},
  { name: "Nghề nghiệp", icon: "👩‍⚕️", level: 3, words: [
    ["👨‍⚕️", "doctor", "/ˈdɑːktər/", "bác sĩ"], ["👩‍⚕️", "nurse", "/nɜːrs/", "y tá"], ["👩‍🏫", "teacher", "/ˈtiːtʃər/", "giáo viên"],
    ["👨‍🍳", "chef", "/ʃef/", "đầu bếp"], ["👮", "police officer", "/pəˈliːs ɔːfɪsər/", "cảnh sát"], ["👨‍🚒", "firefighter", "/ˈfaɪərfaɪtər/", "lính cứu hỏa"],
    ["👩‍🌾", "farmer", "/ˈfɑːrmər/", "nông dân"], ["👨‍✈️", "pilot", "/ˈpaɪlət/", "phi công"], ["👩‍🔬", "scientist", "/ˈsaɪəntɪst/", "nhà khoa học"],
    ["👨‍🎨", "artist", "/ˈɑːrtɪst/", "họa sĩ"], ["👩‍💻", "programmer", "/ˈproʊɡræmər/", "lập trình viên"], ["👷", "builder", "/ˈbɪldər/", "thợ xây"],
    ["💇", "hairdresser", "/ˈherdresər/", "thợ làm tóc"], ["🧑‍🔧", "mechanic", "/məˈkænɪk/", "thợ sửa máy"], ["🧑‍⚖️", "judge", "/dʒʌdʒ/", "thẩm phán"],
    ["🧑‍🎤", "singer", "/ˈsɪŋər/", "ca sĩ"], ["🕵️", "detective", "/dɪˈtektɪv/", "thám tử"], ["💂", "guard", "/ɡɑːrd/", "lính gác"],
    ["🧑‍💼", "office worker", "/ˈɔːfɪs wɜːrkər/", "nhân viên văn phòng"], ["🧑‍🚀", "astronaut", "/ˈæstrənɔːt/", "phi hành gia"], ["🧑‍🏭", "factory worker", "/ˈfæktəri wɜːrkər/", "công nhân"],
    ["📬", "postman", "/ˈpoʊstmən/", "người đưa thư"], ["🤵", "waiter", "/ˈweɪtər/", "bồi bàn"],
    ["📸", "photographer", "/fəˈtɑːɡrəfər/", "nhiếp ảnh gia"], ["💵", "cashier", "/kæˈʃɪr/", "thu ngân"], ["⚓", "sailor", "/ˈseɪlər/", "thủy thủ"],
      ]},
  { name: "Địa điểm", icon: "🏥", level: 3, words: [
    ["🏥", "hospital", "/ˈhɑːspɪtl/", "bệnh viện"], ["🏦", "bank", "/bæŋk/", "ngân hàng"], ["🏪", "shop", "/ʃɑːp/", "cửa hàng"],
    ["🏨", "hotel", "/hoʊˈtel/", "khách sạn"], ["🏠", "house", "/haʊs/", "ngôi nhà"], ["🏛️", "museum", "/mjuˈziːəm/", "bảo tàng"],
    ["🏟️", "stadium", "/ˈsteɪdiəm/", "sân vận động"], ["🏞️", "park", "/pɑːrk/", "công viên"], ["🏖️", "beach", "/biːtʃ/", "bãi biển"],
    ["🛫", "airport", "/ˈerpɔːrt/", "sân bay"], ["🍴", "restaurant", "/ˈrestrɑːnt/", "nhà hàng"], ["📮", "post office", "/ˈpoʊst ɔːfɪs/", "bưu điện"],
    ["⛪", "church", "/tʃɜːrtʃ/", "nhà thờ"], ["🛕", "temple", "/ˈtempl/", "đền, chùa"], ["🏰", "castle", "/ˈkæsl/", "lâu đài"],
    ["🏭", "factory", "/ˈfæktəri/", "nhà máy"], ["🎡", "amusement park", "/əˈmjuːzmənt pɑːrk/", "công viên giải trí"], ["🚉", "train station", "/ˈtreɪn steɪʃn/", "ga tàu"],
    ["🚏", "bus stop", "/ˈbʌs stɑːp/", "trạm xe buýt"], ["⛽", "gas station", "/ˈɡæs steɪʃn/", "trạm xăng"], ["💈", "barbershop", "/ˈbɑːrbərʃɑːp/", "tiệm cắt tóc"],
    ["🏢", "office", "/ˈɔːfɪs/", "văn phòng"], ["🌉", "bridge", "/brɪdʒ/", "cây cầu"], ["🎦", "cinema", "/ˈsɪnəmə/", "rạp chiếu phim"],
    ["🏬", "shopping mall", "/ˈʃɑːpɪŋ mɔːl/", "trung tâm thương mại"], ["🏘️", "village", "/ˈvɪlɪdʒ/", "ngôi làng"], ["🏙️", "city", "/ˈsɪti/", "thành phố"],
    ["🏡", "garden", "/ˈɡɑːrdn/", "khu vườn"]
  ]},
  { name: "Công nghệ", icon: "💻", level: 3, words: [
    ["🖨️", "printer", "/ˈprɪntər/", "máy in"], ["⌨️", "keyboard", "/ˈkiːbɔːrd/", "bàn phím"], ["🖱️", "computer mouse", "/kəmˈpjuːtər maʊs/", "chuột máy tính"],
    ["📷", "camera", "/ˈkæmərə/", "máy ảnh"], ["🔋", "battery", "/ˈbætəri/", "cục pin"], ["🔌", "plug", "/plʌɡ/", "phích cắm"],
    ["📶", "Wi-Fi", "/ˈwaɪfaɪ/", "sóng wifi"], ["🛰️", "satellite", "/ˈsætəlaɪt/", "vệ tinh"], ["🕹️", "joystick", "/ˈdʒɔɪstɪk/", "cần điều khiển"],
    ["🔦", "flashlight", "/ˈflæʃlaɪt/", "đèn pin"], ["💳", "credit card", "/ˈkredɪt kɑːrd/", "thẻ tín dụng"], ["📧", "email", "/ˈiːmeɪl/", "thư điện tử"],
    ["💾", "save", "/seɪv/", "lưu (dữ liệu)"], ["🔒", "password", "/ˈpæswɜːrd/", "mật khẩu"]
  ]},
  { name: "Du lịch", icon: "🧳", level: 3, words: [
    ["🧳", "suitcase", "/ˈsuːtkeɪs/", "va li"], ["🎫", "ticket", "/ˈtɪkɪt/", "tấm vé"], ["🛂", "passport", "/ˈpæspɔːrt/", "hộ chiếu"],
    ["🗺️", "map", "/mæp/", "bản đồ"], ["🧭", "compass", "/ˈkʌmpəs/", "la bàn"], ["⛺", "tent", "/tent/", "cái lều"],
    ["🗼", "tower", "/ˈtaʊər/", "tòa tháp"], ["🗽", "statue", "/ˈstætʃuː/", "bức tượng"], ["💱", "currency exchange", "/ˈkɜːrənsi ɪksˌtʃeɪndʒ/", "đổi tiền"],
    ["🏧", "ATM", "/ˌeɪ tiː ˈem/", "cây ATM"], ["🛎️", "reception", "/rɪˈsepʃn/", "quầy lễ tân"], ["🌅", "sunrise", "/ˈsʌnraɪz/", "bình minh"],
    ["🌇", "sunset", "/ˈsʌnset/", "hoàng hôn"], ["🛳️", "cruise ship", "/ˈkruːz ʃɪp/", "tàu du lịch"], ["🧴", "sunscreen", "/ˈsʌnskriːn/", "kem chống nắng"]
  ]},
  { name: "Sức khỏe", icon: "💊", level: 3, words: [
    ["💊", "medicine", "/ˈmedɪsn/", "thuốc"], ["🩹", "bandage", "/ˈbændɪdʒ/", "băng dán vết thương"], ["💉", "injection", "/ɪnˈdʒekʃn/", "mũi tiêm"],
    ["🩺", "stethoscope", "/ˈsteθəskoʊp/", "ống nghe"], ["🤧", "sneeze", "/sniːz/", "hắt hơi"], ["🌡️", "fever", "/ˈfiːvər/", "sốt"],
    ["🤕", "headache", "/ˈhedeɪk/", "đau đầu"], ["😷", "face mask", "/ˈfeɪs mæsk/", "khẩu trang"], ["🦽", "wheelchair", "/ˈwiːltʃer/", "xe lăn"],
    ["🩸", "blood", "/blʌd/", "máu"], ["🦠", "virus", "/ˈvaɪrəs/", "vi-rút"], ["🤮", "vomit", "/ˈvɑːmɪt/", "nôn"]
  ]}
];
