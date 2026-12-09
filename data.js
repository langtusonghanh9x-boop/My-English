// Bộ từ vựng mặc định. Mỗi từ: [tiếng Anh, phiên âm, nghĩa tiếng Việt, câu ví dụ]
const TOPICS = {
  "Chào hỏi": [
    ["hello", "/həˈloʊ/", "xin chào", "Hello, how are you today?"],
    ["goodbye", "/ˌɡʊdˈbaɪ/", "tạm biệt", "She said goodbye and left."],
    ["thank you", "/ˈθæŋk juː/", "cảm ơn", "Thank you for your help."],
    ["please", "/pliːz/", "làm ơn", "Please sit down."],
    ["sorry", "/ˈsɑːri/", "xin lỗi", "Sorry, I am late."],
    ["welcome", "/ˈwelkəm/", "chào mừng", "Welcome to our home."],
    ["nice to meet you", "/naɪs tə miːt juː/", "rất vui được gặp bạn", "Hi Anna, nice to meet you."],
    ["excuse me", "/ɪkˈskjuːz miː/", "xin phép / làm phiền", "Excuse me, where is the bank?"],
    ["morning", "/ˈmɔːrnɪŋ/", "buổi sáng", "I drink coffee every morning."],
    ["friend", "/frend/", "bạn bè", "He is my best friend."]
  ],
  "Gia đình": [
    ["family", "/ˈfæməli/", "gia đình", "I love my family."],
    ["mother", "/ˈmʌðər/", "mẹ", "My mother is a teacher."],
    ["father", "/ˈfɑːðər/", "bố", "My father works in a bank."],
    ["brother", "/ˈbrʌðər/", "anh/em trai", "My brother plays football."],
    ["sister", "/ˈsɪstər/", "chị/em gái", "My sister likes music."],
    ["grandparents", "/ˈɡrænperənts/", "ông bà", "We visit our grandparents on Sunday."],
    ["husband", "/ˈhʌzbənd/", "chồng", "Her husband is a doctor."],
    ["wife", "/waɪf/", "vợ", "His wife cooks very well."],
    ["child", "/tʃaɪld/", "đứa trẻ", "The child is sleeping."],
    ["cousin", "/ˈkʌzn/", "anh chị em họ", "My cousin lives in Hanoi."]
  ],
  "Đồ ăn": [
    ["rice", "/raɪs/", "cơm, gạo", "We eat rice every day."],
    ["bread", "/bred/", "bánh mì", "I buy bread in the morning."],
    ["water", "/ˈwɔːtər/", "nước", "Can I have some water?"],
    ["chicken", "/ˈtʃɪkɪn/", "thịt gà", "This chicken is delicious."],
    ["vegetable", "/ˈvedʒtəbl/", "rau củ", "Vegetables are good for you."],
    ["fruit", "/fruːt/", "trái cây", "I eat fruit after dinner."],
    ["breakfast", "/ˈbrekfəst/", "bữa sáng", "What did you have for breakfast?"],
    ["delicious", "/dɪˈlɪʃəs/", "ngon", "The soup is delicious."],
    ["hungry", "/ˈhʌŋɡri/", "đói", "I am hungry. Let's eat."],
    ["menu", "/ˈmenjuː/", "thực đơn", "Can I see the menu, please?"]
  ],
  "Công việc": [
    ["job", "/dʒɑːb/", "công việc", "She has a new job."],
    ["office", "/ˈɑːfɪs/", "văn phòng", "I work in an office."],
    ["meeting", "/ˈmiːtɪŋ/", "cuộc họp", "The meeting starts at nine."],
    ["salary", "/ˈsæləri/", "lương", "He gets a good salary."],
    ["colleague", "/ˈkɑːliːɡ/", "đồng nghiệp", "My colleagues are friendly."],
    ["boss", "/bɔːs/", "sếp", "My boss is very kind."],
    ["deadline", "/ˈdedlaɪn/", "hạn chót", "The deadline is tomorrow."],
    ["email", "/ˈiːmeɪl/", "thư điện tử", "Please send me an email."],
    ["interview", "/ˈɪntərvjuː/", "phỏng vấn", "I have a job interview today."],
    ["skill", "/skɪl/", "kỹ năng", "English is an important skill."]
  ],
  "Du lịch": [
    ["airport", "/ˈerpɔːrt/", "sân bay", "We arrived at the airport early."],
    ["ticket", "/ˈtɪkɪt/", "vé", "I bought two tickets."],
    ["hotel", "/hoʊˈtel/", "khách sạn", "The hotel is near the beach."],
    ["passport", "/ˈpæspɔːrt/", "hộ chiếu", "Don't forget your passport."],
    ["beach", "/biːtʃ/", "bãi biển", "Let's go to the beach."],
    ["map", "/mæp/", "bản đồ", "Can you show me on the map?"],
    ["luggage", "/ˈlʌɡɪdʒ/", "hành lý", "My luggage is very heavy."],
    ["trip", "/trɪp/", "chuyến đi", "How was your trip?"],
    ["reservation", "/ˌrezərˈveɪʃn/", "đặt chỗ", "I have a reservation for two."],
    ["direction", "/dəˈrekʃn/", "phương hướng", "Can you give me directions?"]
  ],
  "Cảm xúc": [
    ["happy", "/ˈhæpi/", "vui vẻ", "I am happy to see you."],
    ["sad", "/sæd/", "buồn", "Why are you sad?"],
    ["angry", "/ˈæŋɡri/", "tức giận", "Don't be angry with me."],
    ["tired", "/ˈtaɪərd/", "mệt mỏi", "I am tired after work."],
    ["excited", "/ɪkˈsaɪtɪd/", "hào hứng", "The kids are excited about the trip."],
    ["worried", "/ˈwɜːrid/", "lo lắng", "She is worried about the exam."],
    ["bored", "/bɔːrd/", "chán", "I am bored. Let's go out."],
    ["scared", "/skerd/", "sợ hãi", "He is scared of dogs."],
    ["proud", "/praʊd/", "tự hào", "I am proud of you."],
    ["calm", "/kɑːm/", "bình tĩnh", "Stay calm and listen."]
  ]
};
