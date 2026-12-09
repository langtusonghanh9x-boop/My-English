// Kịch bản hội thoại. level: 1 = Bé, 2 = Thiếu nhi, 3 = Người lớn
// Mỗi lượt (node): bot = câu app nói, vi = nghĩa, opts = các cách trả lời gợi ý
// Mỗi gợi ý: say = câu mẫu, vi = nghĩa, kw = nhóm từ khoá (mỗi nhóm cần có ít nhất 1 từ),
//            next = lượt tiếp theo, set = ghi nhớ biến, capture = "name" (bắt tên người nói), any = nhận mọi câu
// {biến} trong câu của bot sẽ được thay bằng giá trị đã ghi nhớ.
const CONVOS = [
  {
    id: "intro", icon: "👋", bot: "👧", title: "Làm quen bạn mới", desc: "Giới thiệu tên, tuổi, sở thích", titleEn: "Meeting a new friend", descEn: "Introduce your name, age and hobbies", level: 1,
    vars: { name: "friend" },
    nodes: {
      start: { bot: "Hi! I'm Emma. What's your name?", vi: "Chào bạn! Mình là Emma. Bạn tên là gì?", opts: [
        { say: "My name is Nam.", vi: "Tên mình là Nam.", kw: [["name", "i'm", "i am", "call me"]], capture: "name", next: "age" }] },
      age: { bot: "Nice to meet you, {name}! How old are you?", vi: "Rất vui được gặp bạn, {name}! Bạn bao nhiêu tuổi?", opts: [
        { say: "I'm ten years old.", vi: "Mình mười tuổi.", kw: [["old", "years", "year", "i'm", "i am"]], next: "from" }] },
      from: { bot: "Cool! Where are you from?", vi: "Tuyệt! Bạn đến từ đâu?", opts: [
        { say: "I'm from Vietnam.", vi: "Mình đến từ Việt Nam.", kw: [["from", "vietnam", "live"]], next: "like" }] },
      like: { bot: "What do you like to do?", vi: "Bạn thích làm gì?", opts: [
        { say: "I like playing football.", vi: "Mình thích chơi bóng đá.", kw: [["like", "love", "enjoy"]], next: "end" },
        { say: "I like reading books.", vi: "Mình thích đọc sách.", kw: [["like", "love", "enjoy"]], next: "end" }] },
      end: { bot: "That sounds fun! It was nice talking to you. Bye bye, {name}!", vi: "Nghe vui quá! Nói chuyện với bạn thật vui. Tạm biệt {name}!", end: true }
    }
  },
  {
    id: "icecream", icon: "🍦", bot: "🧑‍🍳", title: "Mua kem", desc: "Chọn vị, chọn cỡ, trả tiền", titleEn: "Buying ice cream", descEn: "Pick a flavour and size, then pay", level: 1,
    vars: { flavor: "chocolate", size: "big" },
    nodes: {
      start: { bot: "Hello! Welcome to the ice cream shop. What flavor do you want?", vi: "Xin chào! Chào mừng đến tiệm kem. Bạn muốn vị gì?", opts: [
        { say: "Chocolate, please.", vi: "Cho mình vị sô-cô-la.", kw: [["chocolate"]], set: { flavor: "chocolate" }, next: "size" },
        { say: "Strawberry, please.", vi: "Cho mình vị dâu.", kw: [["strawberry"]], set: { flavor: "strawberry" }, next: "size" },
        { say: "Vanilla, please.", vi: "Cho mình vị va-ni.", kw: [["vanilla"]], set: { flavor: "vanilla" }, next: "size" }] },
      size: { bot: "Great choice! Small or big?", vi: "Chọn hay lắm! Cỡ nhỏ hay to?", opts: [
        { say: "A big one, please.", vi: "Cho mình cái to.", kw: [["big", "large"]], set: { size: "big" }, next: "pay" },
        { say: "A small one, please.", vi: "Cho mình cái nhỏ.", kw: [["small", "little"]], set: { size: "small" }, next: "pay" }] },
      pay: { bot: "Here you are. A {size} {flavor} ice cream. That's two dollars.", vi: "Của bạn đây. Một cây kem {flavor} cỡ {size}. Hết hai đô-la.", opts: [
        { say: "Here you are. Thank you!", vi: "Tiền đây ạ. Cảm ơn!", kw: [["thank", "here"]], next: "end" }] },
      end: { bot: "You're welcome! Enjoy your ice cream!", vi: "Không có gì! Ăn kem ngon nhé!", end: true }
    }
  },
  {
    id: "pets", icon: "🐶", bot: "👦", title: "Thú cưng của bạn", desc: "Nói về con vật bạn thích", titleEn: "Your pet", descEn: "Talk about an animal you like", level: 1,
    nodes: {
      start: { bot: "Do you have a pet?", vi: "Bạn có nuôi thú cưng không?", opts: [
        { say: "Yes, I have a dog.", vi: "Có, mình có một con chó.", kw: [["yes", "have", "yeah"]], next: "color" },
        { say: "No, I don't.", vi: "Không, mình không có.", kw: [["no", "don't", "do not"]], next: "want" }] },
      color: { bot: "Wow! What color is it?", vi: "Ồ! Nó màu gì?", opts: [
        { say: "It is brown.", vi: "Nó màu nâu.", kw: [["red", "blue", "green", "yellow", "brown", "black", "white", "gray", "grey", "orange", "pink", "purple"]], next: "sound" }] },
      want: { bot: "What animal do you like?", vi: "Bạn thích con vật nào?", opts: [
        { say: "I like cats.", vi: "Mình thích mèo.", kw: [["like", "love"]], next: "sound" }] },
      sound: { bot: "Animals are great! Can you make an animal sound?", vi: "Con vật thật tuyệt! Bạn bắt chước tiếng con vật được không?", opts: [
        { say: "Woof woof!", vi: "Gâu gâu!", any: true, next: "end" },
        { say: "Meow meow!", vi: "Meo meo!", any: true, next: "end" }] },
      end: { bot: "Ha ha! Great job! Bye bye!", vi: "Ha ha! Giỏi lắm! Tạm biệt!", end: true }
    }
  },
  {
    id: "cafe", icon: "☕", bot: "🧑‍💼", title: "Gọi đồ ở quán cà phê", desc: "Gọi đồ uống, chọn cỡ, thanh toán", titleEn: "Ordering at a café", descEn: "Order a drink, choose a size, pay", level: 2,
    vars: { drink: "coffee" },
    nodes: {
      start: { bot: "Good morning! What can I get for you?", vi: "Chào buổi sáng! Tôi có thể lấy gì cho bạn?", opts: [
        { say: "Can I have a coffee, please?", vi: "Cho tôi một cà phê.", kw: [["coffee"]], set: { drink: "coffee" }, next: "type" },
        { say: "I'd like a cup of tea, please.", vi: "Tôi muốn một tách trà.", kw: [["tea"]], set: { drink: "tea" }, next: "type" },
        { say: "An orange juice, please.", vi: "Cho tôi một nước cam.", kw: [["juice"]], set: { drink: "orange juice" }, next: "size" }] },
      type: { bot: "Hot or iced?", vi: "Nóng hay đá?", opts: [
        { say: "Iced, please.", vi: "Đá nhé.", kw: [["ice", "iced", "cold"]], next: "size" },
        { say: "Hot, please.", vi: "Nóng nhé.", kw: [["hot", "warm"]], next: "size" }] },
      size: { bot: "What size would you like? Small, medium or large?", vi: "Bạn muốn cỡ nào? Nhỏ, vừa hay lớn?", opts: [
        { say: "Medium, please.", vi: "Cỡ vừa nhé.", kw: [["small", "medium", "large", "big", "regular"]], next: "food" }] },
      food: { bot: "Would you like anything to eat?", vi: "Bạn có muốn ăn gì không?", opts: [
        { say: "Yes, a croissant, please.", vi: "Có, cho tôi một bánh sừng bò.", kw: [["yes", "croissant", "cake", "sandwich", "cookie"]], next: "here" },
        { say: "No, thank you.", vi: "Không, cảm ơn.", kw: [["no", "nothing"]], next: "here" }] },
      here: { bot: "For here or to go?", vi: "Dùng tại đây hay mang đi?", opts: [
        { say: "For here, please.", vi: "Dùng tại đây.", kw: [["here", "stay"]], next: "pay" },
        { say: "To go, please.", vi: "Mang đi.", kw: [["go", "take away", "takeaway"]], next: "pay" }] },
      pay: { bot: "That's five dollars, please. Cash or card?", vi: "Hết năm đô-la. Tiền mặt hay thẻ?", opts: [
        { say: "By card, please.", vi: "Trả bằng thẻ.", kw: [["card"]], next: "end" },
        { say: "Cash.", vi: "Tiền mặt.", kw: [["cash"]], next: "end" }] },
      end: { bot: "Thank you! Your {drink} will be ready in a minute. Have a nice day!", vi: "Cảm ơn! {drink} của bạn sẽ có ngay. Chúc một ngày tốt lành!", end: true }
    }
  },
  {
    id: "shopping", icon: "🛍️", bot: "👩‍💼", title: "Mua quần áo", desc: "Hỏi cỡ, màu, giá và trả giá", titleEn: "Buying clothes", descEn: "Ask about size, colour and price, and bargain", level: 2,
    nodes: {
      start: { bot: "Hi! Can I help you?", vi: "Chào bạn! Tôi giúp gì được cho bạn?", opts: [
        { say: "Yes, I'm looking for a T-shirt.", vi: "Vâng, tôi đang tìm một cái áo phông.", kw: [["looking", "tshirt", "shirt", "want", "need"]], next: "size" },
        { say: "No thanks, I'm just looking.", vi: "Không, cảm ơn, tôi chỉ xem thôi.", kw: [["just looking", "no"]], next: "look" }] },
      look: { bot: "OK, let me know if you need anything.", vi: "Vâng, cần gì cứ gọi tôi nhé.", opts: [
        { say: "Excuse me, do you have this in a bigger size?", vi: "Xin lỗi, cái này có cỡ lớn hơn không?", kw: [["size", "bigger", "smaller"]], next: "size" }] },
      size: { bot: "What size are you?", vi: "Bạn mặc cỡ nào?", opts: [
        { say: "Medium, please.", vi: "Cỡ M.", kw: [["small", "medium", "large", "extra"]], next: "color" }] },
      color: { bot: "We have it in white, black and blue. Which color do you like?", vi: "Chúng tôi có màu trắng, đen và xanh. Bạn thích màu nào?", opts: [
        { say: "I'd like the blue one.", vi: "Tôi lấy cái màu xanh.", kw: [["white", "black", "blue"]], next: "try" }] },
      try: { bot: "Here you are. Would you like to try it on?", vi: "Của bạn đây. Bạn có muốn thử không?", opts: [
        { say: "Yes, where is the fitting room?", vi: "Có, phòng thử đồ ở đâu?", kw: [["yes", "fitting", "try"]], next: "fit" },
        { say: "No, it's fine. How much is it?", vi: "Không cần đâu. Cái này bao nhiêu tiền?", kw: [["how much", "price", "cost"]], next: "price" }] },
      fit: { bot: "It's over there, on the right.", vi: "Ở đằng kia, bên phải.", opts: [
        { say: "It fits well. How much is it?", vi: "Vừa lắm. Bao nhiêu tiền vậy?", kw: [["how much", "price", "cost"]], next: "price" }] },
      price: { bot: "It's fifteen dollars.", vi: "Mười lăm đô-la.", opts: [
        { say: "OK, I'll take it.", vi: "Được, tôi lấy cái này.", kw: [["take", "buy", "ok", "okay"]], next: "end" },
        { say: "That's a bit expensive. Can you give me a discount?", vi: "Hơi đắt. Bạn giảm giá được không?", kw: [["expensive", "discount", "cheaper"]], next: "disc" }] },
      disc: { bot: "OK, I can give you ten percent off.", vi: "Được, tôi giảm cho bạn mười phần trăm.", opts: [
        { say: "Great, I'll take it!", vi: "Tuyệt, tôi lấy!", kw: [["take", "ok", "okay", "great", "buy"]], next: "end" }] },
      end: { bot: "Thank you for shopping with us. Have a nice day!", vi: "Cảm ơn bạn đã mua hàng. Chúc một ngày tốt lành!", end: true }
    }
  },
  {
    id: "directions", icon: "🗺️", bot: "👨", title: "Hỏi đường", desc: "Hỏi và hiểu chỉ dẫn đường đi", titleEn: "Asking for directions", descEn: "Ask for and understand directions", level: 2,
    vars: { place: "train station" },
    nodes: {
      start: { bot: "Hi there! You look lost. Can I help you?", vi: "Chào bạn! Trông bạn như bị lạc. Tôi giúp được gì không?", opts: [
        { say: "Yes, please. Where is the train station?", vi: "Vâng. Ga tàu ở đâu ạ?", kw: [["station", "train"]], set: { place: "train station" }, next: "dir" },
        { say: "Excuse me, how can I get to the hospital?", vi: "Xin lỗi, đến bệnh viện đi thế nào ạ?", kw: [["hospital"]], set: { place: "hospital" }, next: "dir" },
        { say: "Is there a bank near here?", vi: "Gần đây có ngân hàng không ạ?", kw: [["bank"]], set: { place: "bank" }, next: "dir" }] },
      dir: { bot: "The {place}? Go straight ahead, then turn left at the traffic lights.", vi: "{place} à? Đi thẳng, rồi rẽ trái ở chỗ đèn giao thông.", opts: [
        { say: "Turn left at the traffic lights?", vi: "Rẽ trái ở đèn giao thông ạ?", kw: [["left"]], next: "conf" },
        { say: "Sorry, can you say that again?", vi: "Xin lỗi, bạn nói lại được không?", kw: [["again", "repeat", "pardon", "sorry"]], next: "dir" }] },
      conf: { bot: "Yes, that's right. It's next to the supermarket.", vi: "Đúng rồi. Nó ở cạnh siêu thị.", opts: [
        { say: "Is it far from here?", vi: "Có xa đây không ạ?", kw: [["far", "long", "how"]], next: "far" }] },
      far: { bot: "No, it's about five minutes on foot.", vi: "Không, đi bộ khoảng năm phút.", opts: [
        { say: "Thank you very much!", vi: "Cảm ơn bạn rất nhiều!", kw: [["thank", "thanks"]], next: "end" }] },
      end: { bot: "You're welcome. Have a good day!", vi: "Không có gì. Chúc bạn một ngày tốt lành!", end: true }
    }
  },
  {
    id: "hotel", icon: "🏨", bot: "👩‍💼", title: "Nhận phòng khách sạn", desc: "Đặt phòng, hỏi giờ trả phòng, wifi", titleEn: "Hotel check-in", descEn: "Check in, ask about checkout time and wifi", level: 3,
    nodes: {
      start: { bot: "Good evening, welcome to Sunrise Hotel. How can I help you?", vi: "Chào buổi tối, chào mừng đến khách sạn Sunrise. Tôi có thể giúp gì?", opts: [
        { say: "Hi, I have a reservation under the name Nguyen.", vi: "Chào, tôi đã đặt phòng tên Nguyễn.", kw: [["reservation", "booking", "booked", "reserved"]], next: "res" },
        { say: "Do you have any rooms available tonight?", vi: "Tối nay còn phòng trống không?", kw: [["room", "available"]], next: "walk" }] },
      res: { bot: "Let me check... Yes, a double room for three nights. May I see your passport, please?", vi: "Để tôi kiểm tra... Vâng, phòng đôi ba đêm. Cho tôi xem hộ chiếu được không?", opts: [
        { say: "Sure, here it is.", vi: "Vâng, đây ạ.", kw: [["here", "sure", "yes", "of course"]], next: "info" }] },
      walk: { bot: "Yes, we have a double room for eighty dollars a night. How many nights will you stay?", vi: "Còn, chúng tôi có phòng đôi tám mươi đô một đêm. Bạn ở mấy đêm?", opts: [
        { say: "Two nights, please.", vi: "Hai đêm.", kw: [["night", "nights", "day", "week"]], next: "pass" }] },
      pass: { bot: "Perfect. May I see your passport, please?", vi: "Tốt quá. Cho tôi xem hộ chiếu được không?", opts: [
        { say: "Sure, here it is.", vi: "Vâng, đây ạ.", kw: [["here", "sure", "yes", "of course"]], next: "info" }] },
      info: { bot: "Thank you. Breakfast is served from six to ten a.m. Do you have any questions?", vi: "Cảm ơn. Bữa sáng phục vụ từ 6 đến 10 giờ. Bạn có câu hỏi gì không?", opts: [
        { say: "What time is check-out?", vi: "Mấy giờ trả phòng?", kw: [["checkout", "check out"]], next: "co" },
        { say: "What's the Wi-Fi password?", vi: "Mật khẩu wifi là gì?", kw: [["wifi", "password", "internet"]], next: "wifi" },
        { say: "No, that's all. Thank you.", vi: "Không, vậy thôi. Cảm ơn.", kw: [["no", "that's all", "thank"]], next: "end" }] },
      co: { bot: "Check-out is at twelve noon. Anything else?", vi: "Trả phòng lúc 12 giờ trưa. Còn gì nữa không?", opts: [
        { say: "What's the Wi-Fi password?", vi: "Mật khẩu wifi là gì?", kw: [["wifi", "password", "internet"]], next: "wifi" },
        { say: "No, that's all. Thank you.", vi: "Không, vậy thôi. Cảm ơn.", kw: [["no", "that's all", "thank"]], next: "end" }] },
      wifi: { bot: "The password is on your key card. Anything else?", vi: "Mật khẩu in trên thẻ phòng. Còn gì nữa không?", opts: [
        { say: "What time is check-out?", vi: "Mấy giờ trả phòng?", kw: [["checkout", "check out"]], next: "co" },
        { say: "No, that's all. Thank you.", vi: "Không, vậy thôi. Cảm ơn.", kw: [["no", "that's all", "thank"]], next: "end" }] },
      end: { bot: "Here is your key. Your room is 305 on the third floor. Enjoy your stay!", vi: "Chìa khoá của bạn đây. Phòng 305 tầng ba. Chúc bạn nghỉ ngơi vui vẻ!", end: true }
    }
  },
  {
    id: "doctor", icon: "🩺", bot: "👨‍⚕️", title: "Đi khám bệnh", desc: "Mô tả triệu chứng, nghe dặn dò", titleEn: "At the doctor's", descEn: "Describe symptoms, follow advice", level: 3,
    nodes: {
      start: { bot: "Hello, what seems to be the problem today?", vi: "Chào bạn, hôm nay bạn bị làm sao?", opts: [
        { say: "I have a headache and a sore throat.", vi: "Tôi bị đau đầu và đau họng.", kw: [["headache", "sore", "throat", "fever", "cough", "pain", "hurt", "sick", "stomach"]], next: "long" }] },
      long: { bot: "I see. How long have you had these symptoms?", vi: "Tôi hiểu. Bạn bị như vậy bao lâu rồi?", opts: [
        { say: "For about three days.", vi: "Khoảng ba ngày rồi.", kw: [["day", "days", "week", "weeks", "since", "yesterday"]], next: "fever" }] },
      fever: { bot: "Do you have a fever?", vi: "Bạn có bị sốt không?", opts: [
        { say: "Yes, a little.", vi: "Có, hơi sốt.", kw: [["yes", "little", "bit"]], next: "allergy" },
        { say: "No, I don't.", vi: "Không ạ.", kw: [["no", "don't"]], next: "allergy" }] },
      allergy: { bot: "Are you allergic to any medicine?", vi: "Bạn có dị ứng thuốc nào không?", opts: [
        { say: "No, I'm not.", vi: "Không ạ.", kw: [["no", "not"]], next: "pres" },
        { say: "Yes, I'm allergic to penicillin.", vi: "Có, tôi dị ứng penicillin.", kw: [["yes", "allergic"]], next: "pres" }] },
      pres: { bot: "OK. I'll give you some medicine. Take it twice a day after meals, and drink plenty of water.", vi: "Được. Tôi kê thuốc cho bạn. Uống hai lần một ngày sau bữa ăn, và uống nhiều nước.", opts: [
        { say: "Thank you, doctor. Should I come back?", vi: "Cảm ơn bác sĩ. Tôi có cần tái khám không?", kw: [["come back", "again", "should"]], next: "back" },
        { say: "Thank you, doctor.", vi: "Cảm ơn bác sĩ.", kw: [["thank", "thanks"]], next: "end" }] },
      back: { bot: "If you don't feel better in three days, come back and see me.", vi: "Nếu ba ngày nữa không đỡ, hãy quay lại gặp tôi.", opts: [
        { say: "OK, thank you very much.", vi: "Vâng, cảm ơn bác sĩ nhiều.", kw: [["ok", "okay", "thank", "thanks"]], next: "end" }] },
      end: { bot: "Get well soon!", vi: "Chúc bạn mau khỏe!", end: true }
    }
  },
  {
    id: "interview", icon: "💼", bot: "👩‍💼", title: "Phỏng vấn xin việc", desc: "Giới thiệu bản thân, điểm mạnh, điểm yếu", titleEn: "Job interview", descEn: "Introduce yourself, strengths and weaknesses", level: 3,
    nodes: {
      start: { bot: "Good morning. Please have a seat. Can you tell me a little about yourself?", vi: "Chào buổi sáng. Mời bạn ngồi. Bạn giới thiệu đôi chút về bản thân nhé?", opts: [
        { say: "My name is Lan. I graduated from university two years ago and I work in marketing.", vi: "Tôi tên Lan. Tôi tốt nghiệp đại học hai năm trước và làm trong ngành marketing.", kw: [["name", "i am", "i'm", "graduated", "work", "studied"]], next: "why" }] },
      why: { bot: "Why do you want to work for our company?", vi: "Vì sao bạn muốn làm việc cho công ty chúng tôi?", opts: [
        { say: "Because your company is a leader in the industry and I want to grow my skills.", vi: "Vì công ty bạn dẫn đầu ngành và tôi muốn phát triển kỹ năng.", kw: [["because", "want", "company", "love", "interested"]], next: "strength" }] },
      strength: { bot: "What are your strengths?", vi: "Điểm mạnh của bạn là gì?", opts: [
        { say: "I'm hardworking, a fast learner and a good team player.", vi: "Tôi chăm chỉ, học nhanh và làm việc nhóm tốt.", kw: [["i'm", "i am", "good", "hard", "strength", "can"]], next: "weak" }] },
      weak: { bot: "And what is your weakness?", vi: "Còn điểm yếu của bạn?", opts: [
        { say: "Sometimes I'm too detail-oriented, but I'm learning to manage my time better.", vi: "Đôi khi tôi quá chú ý chi tiết, nhưng tôi đang học cách quản lý thời gian tốt hơn.", kw: [["sometimes", "i'm", "i am", "weakness", "too", "not"]], next: "q" }] },
      q: { bot: "Do you have any questions for us?", vi: "Bạn có câu hỏi nào cho chúng tôi không?", opts: [
        { say: "Yes. What does a typical day look like in this job?", vi: "Có. Một ngày làm việc điển hình ở vị trí này như thế nào?", kw: [["what", "how", "when", "yes"]], next: "end" },
        { say: "No, thank you. You've answered all my questions.", vi: "Không, cảm ơn. Bạn đã trả lời hết thắc mắc của tôi.", kw: [["no"]], next: "end" }] },
      end: { bot: "Thank you for coming. We will contact you next week. Good luck!", vi: "Cảm ơn bạn đã đến. Chúng tôi sẽ liên hệ vào tuần sau. Chúc may mắn!", end: true }
    }
  }
];
