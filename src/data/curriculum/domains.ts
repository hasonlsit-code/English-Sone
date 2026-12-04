import type { Track } from "./types";

/**
 * Domain tracks (English for Specific Purposes). Each starts at A2 and assumes the learner
 * has finished, or is taking alongside, the core track. Lessons are written from the point of
 * view of a Vietnamese professional who talks to foreign customers or colleagues.
 */

export const bankingTrack: Track = {
  id: "banking",
  kind: "domain",
  title: "Ngân hàng & Tài chính",
  subtitle: "Giao dịch viên, tư vấn, chăm sóc khách hàng",
  desc: "Mẫu câu và hội thoại thực tế tại quầy giao dịch: mở tài khoản, chuyển tiền, tư vấn thẻ và khoản vay.",
  icon: "Landmark",
  levels: "A2 → B1",
  audience:
    "Nhân viên ngân hàng, tài chính, bảo hiểm phục vụ khách nước ngoài; sinh viên khối kinh tế.",
  status: "growing",
  units: [
    {
      id: "bank-u1",
      title: "Tại quầy giao dịch",
      desc: "Những tình huống phổ biến nhất với khách hàng.",
      lessons: [
        {
          id: "bank-u1-l1",
          title: "Opening an account",
          titleVi: "Mở tài khoản",
          goal: "Chào khách, hỏi nhu cầu và hướng dẫn mở tài khoản thanh toán.",
          level: "A2",
          minutes: 10,
          phrases: [
            { en: "How may I help you today?", vi: "Hôm nay tôi có thể giúp gì cho quý khách?" },
            { en: "I'd like to open a bank account.", vi: "Tôi muốn mở một tài khoản ngân hàng." },
            {
              en: "May I see your passport, please?",
              vi: "Cho tôi xem hộ chiếu của quý khách được không?",
            },
            { en: "Please fill in this form.", vi: "Quý khách vui lòng điền vào mẫu đơn này." },
            { en: "Please sign here.", vi: "Quý khách vui lòng ký vào đây." },
            {
              en: "Your card will be ready in five working days.",
              vi: "Thẻ của quý khách sẽ có sau năm ngày làm việc.",
            },
          ],
          dialogue: {
            context:
              "Một khách hàng người nước ngoài đến quầy muốn mở tài khoản. Bạn là giao dịch viên.",
            speakers: { A: "Khách hàng", B: "Giao dịch viên" },
            you: "B",
            lines: [
              [
                "B",
                "Good morning. How may I help you today?",
                "Chào buổi sáng. Hôm nay tôi có thể giúp gì cho quý khách?",
              ],
              [
                "A",
                "Hi. I'd like to open a bank account.",
                "Chào bạn. Tôi muốn mở một tài khoản ngân hàng.",
              ],
              [
                "B",
                "Certainly. May I see your passport, please?",
                "Vâng ạ. Cho tôi xem hộ chiếu của quý khách được không?",
              ],
              ["A", "Here you are.", "Đây ạ."],
              [
                "B",
                "Thank you. Please fill in this form and sign here.",
                "Cảm ơn quý khách. Vui lòng điền mẫu đơn này và ký vào đây.",
              ],
              ["A", "When can I get my debit card?", "Khi nào tôi nhận được thẻ ghi nợ?"],
              [
                "B",
                "Your card will be ready in five working days.",
                "Thẻ của quý khách sẽ có sau năm ngày làm việc.",
              ],
            ],
          },
          tip: "Trong ngành dịch vụ, dùng “May I…?” và “Certainly” thay cho “Can I…?” và “OK” để thể hiện sự chuyên nghiệp.",
        },
        {
          id: "bank-u1-l2",
          title: "Transfers & exchange",
          titleVi: "Chuyển tiền & đổi ngoại tệ",
          goal: "Xử lý yêu cầu chuyển khoản, đổi tiền và thông báo phí giao dịch.",
          level: "A2",
          minutes: 10,
          phrases: [
            {
              en: "I'd like to transfer money to this account.",
              vi: "Tôi muốn chuyển tiền vào tài khoản này.",
            },
            { en: "How much would you like to transfer?", vi: "Quý khách muốn chuyển bao nhiêu?" },
            {
              en: "There is a transaction fee of two dollars.",
              vi: "Có phí giao dịch là hai đô la.",
            },
            { en: "What's the exchange rate today?", vi: "Tỷ giá hôm nay là bao nhiêu?" },
            {
              en: "I'd like to change dollars into dong.",
              vi: "Tôi muốn đổi đô la sang tiền đồng.",
            },
            { en: "Here is your receipt.", vi: "Đây là biên lai của quý khách." },
          ],
          dialogue: {
            context: "Khách hàng muốn đổi đô la và chuyển một phần cho người thân.",
            speakers: { A: "Khách hàng", B: "Giao dịch viên" },
            you: "B",
            lines: [
              [
                "A",
                "Hello. What's the exchange rate today?",
                "Xin chào. Tỷ giá hôm nay là bao nhiêu?",
              ],
              [
                "B",
                "One US dollar is twenty-five thousand dong.",
                "Một đô la Mỹ bằng hai mươi lăm nghìn đồng.",
              ],
              [
                "A",
                "I'd like to change five hundred dollars into dong.",
                "Tôi muốn đổi năm trăm đô sang tiền đồng.",
              ],
              [
                "B",
                "Certainly. Anything else I can help you with?",
                "Vâng ạ. Quý khách còn cần gì nữa không?",
              ],
              [
                "A",
                "Yes, I'd like to transfer money to this account.",
                "Có, tôi muốn chuyển tiền vào tài khoản này.",
              ],
              ["B", "How much would you like to transfer?", "Quý khách muốn chuyển bao nhiêu?"],
              ["A", "Five million dong, please.", "Năm triệu đồng."],
              [
                "B",
                "There is a transaction fee of ten thousand dong. Here is your receipt.",
                "Có phí giao dịch mười nghìn đồng. Đây là biên lai của quý khách.",
              ],
            ],
          },
          tip: "Số lớn: thousand (nghìn), million (triệu), billion (tỷ). 5.000.000 = five million – không thêm “s”.",
        },
        {
          id: "bank-u1-l3",
          title: "Cards & loans",
          titleVi: "Tư vấn thẻ & khoản vay",
          goal: "Giới thiệu sản phẩm thẻ tín dụng, lãi suất và điều kiện vay cơ bản.",
          level: "B1",
          minutes: 12,
          phrases: [
            {
              en: "Would you be interested in a credit card?",
              vi: "Quý khách có quan tâm đến thẻ tín dụng không?",
            },
            {
              en: "There is no annual fee for the first year.",
              vi: "Năm đầu tiên được miễn phí thường niên.",
            },
            {
              en: "The interest rate is eight percent per year.",
              vi: "Lãi suất là tám phần trăm một năm.",
            },
            {
              en: "You need to provide proof of income.",
              vi: "Quý khách cần cung cấp giấy tờ chứng minh thu nhập.",
            },
            { en: "My card was blocked.", vi: "Thẻ của tôi bị khóa." },
            { en: "I'll look into it right away.", vi: "Tôi sẽ kiểm tra ngay cho quý khách." },
          ],
          dialogue: {
            context: "Khách hàng đến báo thẻ bị khóa, bạn hỗ trợ và giới thiệu thêm sản phẩm.",
            speakers: { A: "Khách hàng", B: "Chuyên viên" },
            you: "B",
            lines: [
              [
                "A",
                "Hi, my card was blocked and I don't know why.",
                "Chào bạn, thẻ của tôi bị khóa mà tôi không biết tại sao.",
              ],
              [
                "B",
                "I'm sorry about that. I'll look into it right away.",
                "Rất xin lỗi quý khách. Tôi sẽ kiểm tra ngay.",
              ],
              [
                "B",
                "You entered the wrong PIN three times. I've unblocked it for you.",
                "Quý khách đã nhập sai mã PIN ba lần. Tôi đã mở khóa cho quý khách.",
              ],
              ["A", "Thank you so much.", "Cảm ơn bạn rất nhiều."],
              [
                "B",
                "By the way, would you be interested in a credit card?",
                "Nhân tiện, quý khách có quan tâm đến thẻ tín dụng không?",
              ],
              ["A", "Maybe. What's the annual fee?", "Có thể. Phí thường niên là bao nhiêu?"],
              [
                "B",
                "There is no annual fee for the first year. You only need to provide proof of income.",
                "Năm đầu được miễn phí thường niên. Quý khách chỉ cần cung cấp giấy tờ chứng minh thu nhập.",
              ],
            ],
          },
          tip: "Bán chéo (cross-selling) nên mở đầu bằng “By the way…” hoặc “May I also suggest…” sau khi đã giải quyết xong vấn đề của khách.",
        },
      ],
    },
  ],
};

export const techTrack: Track = {
  id: "tech",
  kind: "domain",
  title: "Công nghệ & IT",
  subtitle: "Developer, tester, BA, PM",
  desc: "Tiếng Anh cho dân IT làm việc với team và khách hàng quốc tế: daily stand-up, báo lỗi, demo sản phẩm.",
  icon: "Cpu",
  levels: "A2 → B1",
  audience: "Kỹ sư phần mềm, tester, BA, PM làm outsource hoặc trong công ty đa quốc gia.",
  status: "growing",
  units: [
    {
      id: "tech-u1",
      title: "Làm việc với team quốc tế",
      desc: "Báo cáo tiến độ, báo lỗi và trình bày với khách hàng.",
      lessons: [
        {
          id: "tech-u1-l1",
          title: "Daily stand-up",
          titleVi: "Họp daily stand-up",
          goal: "Báo cáo việc đã làm, việc sắp làm và vướng mắc trong cuộc họp hằng ngày.",
          level: "A2",
          minutes: 10,
          phrases: [
            {
              en: "Yesterday, I finished the login page.",
              vi: "Hôm qua tôi đã làm xong trang đăng nhập.",
            },
            {
              en: "Today, I'm going to work on the payment feature.",
              vi: "Hôm nay tôi sẽ làm tính năng thanh toán.",
            },
            {
              en: "I'm blocked by the API issue.",
              vi: "Tôi đang bị chặn bởi lỗi API.",
              note: "“blocked” = không thể tiếp tục vì phụ thuộc việc khác.",
            },
            { en: "I need some help with the database.", vi: "Tôi cần hỗ trợ về cơ sở dữ liệu." },
            { en: "It should be done by Friday.", vi: "Việc này sẽ xong trước thứ Sáu." },
            {
              en: "Let's discuss it after the meeting.",
              vi: "Chúng ta bàn việc đó sau cuộc họp nhé.",
            },
          ],
          dialogue: {
            context: "Buổi daily stand-up 15 phút với Scrum Master người Úc.",
            speakers: { A: "Scrum Master", B: "Bạn" },
            you: "B",
            lines: [
              [
                "A",
                "Good morning, everyone. Let's start. What did you do yesterday?",
                "Chào buổi sáng mọi người. Bắt đầu nhé. Hôm qua bạn làm gì?",
              ],
              [
                "B",
                "Yesterday, I finished the login page.",
                "Hôm qua tôi đã làm xong trang đăng nhập.",
              ],
              ["A", "Great. What are you working on today?", "Tuyệt. Hôm nay bạn làm gì?"],
              [
                "B",
                "Today, I'm going to work on the payment feature.",
                "Hôm nay tôi sẽ làm tính năng thanh toán.",
              ],
              ["A", "Any blockers?", "Có vướng mắc gì không?"],
              [
                "B",
                "Yes, I'm blocked by the API issue. I need some help from the backend team.",
                "Có, tôi đang bị chặn bởi lỗi API. Tôi cần backend hỗ trợ.",
              ],
              [
                "A",
                "OK, let's discuss it after the meeting.",
                "Được, chúng ta bàn sau cuộc họp nhé.",
              ],
            ],
          },
          tip: "Stand-up chỉ cần 3 ý: Yesterday – Today – Blockers. Nói ngắn, dùng thì quá khứ cho việc đã xong và “going to” cho kế hoạch.",
        },
        {
          id: "tech-u1-l2",
          title: "Reporting a bug",
          titleVi: "Báo lỗi & hỗ trợ kỹ thuật",
          goal: "Mô tả lỗi rõ ràng: bước tái hiện, kết quả mong đợi và kết quả thực tế.",
          level: "B1",
          minutes: 12,
          phrases: [
            {
              en: "I found a bug on the checkout page.",
              vi: "Tôi phát hiện một lỗi ở trang thanh toán.",
            },
            { en: "Here are the steps to reproduce it.", vi: "Đây là các bước để tái hiện lỗi." },
            {
              en: "The app crashes when I click this button.",
              vi: "Ứng dụng bị treo khi tôi bấm nút này.",
            },
            {
              en: "It works fine on Chrome but not on Safari.",
              vi: "Nó chạy tốt trên Chrome nhưng không chạy trên Safari.",
            },
            { en: "Could you share your screen?", vi: "Bạn chia sẻ màn hình được không?" },
            { en: "I'll fix it and let you know.", vi: "Tôi sẽ sửa và báo lại cho bạn." },
          ],
          dialogue: {
            context: "Tester (bạn) gọi cho developer nước ngoài để báo một lỗi nghiêm trọng.",
            speakers: { A: "Bạn", B: "Developer" },
            you: "A",
            lines: [
              [
                "A",
                "Hi Mark, I found a bug on the checkout page.",
                "Chào Mark, tôi phát hiện một lỗi ở trang thanh toán.",
              ],
              ["B", "Oh no. What happens?", "Ôi không. Chuyện gì xảy ra vậy?"],
              [
                "A",
                "The app crashes when I click the Pay button.",
                "Ứng dụng bị treo khi tôi bấm nút Thanh toán.",
              ],
              ["B", "Which browser are you using?", "Bạn đang dùng trình duyệt nào?"],
              [
                "A",
                "It works fine on Chrome but not on Safari.",
                "Nó chạy tốt trên Chrome nhưng không chạy trên Safari.",
              ],
              ["B", "Could you share your screen?", "Bạn chia sẻ màn hình được không?"],
              [
                "A",
                "Sure. Here are the steps to reproduce it.",
                "Được. Đây là các bước tái hiện lỗi.",
              ],
              [
                "B",
                "Got it. I'll fix it and let you know.",
                "Hiểu rồi. Tôi sẽ sửa và báo lại cho bạn.",
              ],
            ],
          },
          tip: "Một bug report tốt gồm: Steps to reproduce · Expected result · Actual result · Environment (browser, device, version).",
        },
        {
          id: "tech-u1-l3",
          title: "Product demo",
          titleVi: "Demo sản phẩm cho khách hàng",
          goal: "Dẫn dắt buổi demo, giới thiệu tính năng và tiếp nhận góp ý.",
          level: "B1",
          minutes: 12,
          phrases: [
            {
              en: "Let me walk you through the new features.",
              vi: "Để tôi giới thiệu lần lượt các tính năng mới.",
            },
            { en: "As you can see on the screen…", vi: "Như anh chị thấy trên màn hình…" },
            {
              en: "This feature allows users to pay online.",
              vi: "Tính năng này cho phép người dùng thanh toán trực tuyến.",
            },
            {
              en: "Do you have any questions so far?",
              vi: "Đến giờ anh chị có câu hỏi nào không?",
            },
            { en: "That's a good point.", vi: "Đó là một ý rất hay." },
            {
              en: "We'll take note and update it in the next sprint.",
              vi: "Chúng tôi sẽ ghi nhận và cập nhật trong sprint tiếp theo.",
            },
          ],
          dialogue: {
            context: "Bạn demo phiên bản mới của ứng dụng cho khách hàng Nhật qua Zoom.",
            speakers: { A: "Bạn", B: "Khách hàng" },
            you: "A",
            lines: [
              [
                "A",
                "Thank you for joining. Let me walk you through the new features.",
                "Cảm ơn anh chị đã tham gia. Để tôi giới thiệu các tính năng mới.",
              ],
              [
                "A",
                "As you can see on the screen, this feature allows users to pay online.",
                "Như anh chị thấy trên màn hình, tính năng này cho phép người dùng thanh toán trực tuyến.",
              ],
              [
                "B",
                "It looks good. Can users save their card details?",
                "Trông tốt đấy. Người dùng có lưu được thông tin thẻ không?",
              ],
              [
                "A",
                "Not yet. Do you think it's important?",
                "Hiện chưa. Anh chị có nghĩ điều đó quan trọng không?",
              ],
              [
                "B",
                "Yes, our customers buy every week.",
                "Có, khách hàng của chúng tôi mua hàng mỗi tuần.",
              ],
              [
                "A",
                "That's a good point. We'll take note and update it in the next sprint.",
                "Đó là một ý rất hay. Chúng tôi sẽ ghi nhận và cập nhật trong sprint tới.",
              ],
              [
                "A",
                "Do you have any other questions so far?",
                "Đến giờ anh chị còn câu hỏi nào khác không?",
              ],
            ],
          },
          tip: "Khi khách góp ý, đừng nói “No” ngay. Hãy ghi nhận trước (“That's a good point”), rồi mới giải thích hoặc hẹn thời gian xử lý.",
        },
      ],
    },
  ],
};

export const travelTrack: Track = {
  id: "travel",
  kind: "domain",
  title: "Du lịch & Khách sạn",
  subtitle: "Đi du lịch tự túc hoặc làm trong ngành",
  desc: "Từ sân bay đến khách sạn và điểm tham quan: đủ để bạn tự tin đi du lịch nước ngoài.",
  icon: "Plane",
  levels: "A2",
  audience:
    "Người chuẩn bị đi du lịch, du học, công tác nước ngoài; nhân viên lễ tân, hướng dẫn viên.",
  status: "growing",
  units: [
    {
      id: "travel-u1",
      title: "Chuyến đi đầu tiên",
      desc: "Sân bay, khách sạn và tham quan.",
      lessons: [
        {
          id: "travel-u1-l1",
          title: "At the airport",
          titleVi: "Làm thủ tục ở sân bay",
          goal: "Check-in, gửi hành lý, chọn ghế và trả lời câu hỏi ở cửa an ninh.",
          level: "A2",
          minutes: 10,
          phrases: [
            {
              en: "I'd like to check in for my flight to London.",
              vi: "Tôi muốn làm thủ tục cho chuyến bay đi London.",
            },
            { en: "How many bags are you checking in?", vi: "Anh/chị gửi mấy kiện hành lý?" },
            { en: "Can I have a window seat, please?", vi: "Cho tôi ghế cạnh cửa sổ được không?" },
            {
              en: "Your flight boards at gate twelve.",
              vi: "Chuyến bay của anh/chị lên máy bay ở cửa số 12.",
            },
            { en: "Is my flight on time?", vi: "Chuyến bay của tôi có đúng giờ không?" },
            { en: "The flight has been delayed.", vi: "Chuyến bay đã bị hoãn." },
          ],
          dialogue: {
            context: "Bạn làm thủ tục tại quầy của hãng hàng không.",
            speakers: { A: "Nhân viên", B: "Bạn" },
            you: "B",
            lines: [
              [
                "A",
                "Good morning. Where are you flying today?",
                "Chào buổi sáng. Hôm nay anh/chị bay đi đâu?",
              ],
              [
                "B",
                "I'd like to check in for my flight to London.",
                "Tôi muốn làm thủ tục cho chuyến bay đi London.",
              ],
              [
                "A",
                "May I see your passport? How many bags are you checking in?",
                "Cho tôi xem hộ chiếu. Anh/chị gửi mấy kiện hành lý?",
              ],
              [
                "B",
                "Just one. Can I have a window seat, please?",
                "Chỉ một kiện. Cho tôi ghế cạnh cửa sổ nhé?",
              ],
              [
                "A",
                "Sure. Here is your boarding pass. Your flight boards at gate twelve.",
                "Vâng. Thẻ lên máy bay của anh/chị đây. Lên máy bay ở cửa số 12.",
              ],
              ["B", "Thank you. Is my flight on time?", "Cảm ơn. Chuyến bay có đúng giờ không?"],
              [
                "A",
                "Yes, it's on time. Have a nice flight!",
                "Có, đúng giờ ạ. Chúc anh/chị chuyến bay vui vẻ!",
              ],
            ],
          },
          tip: "Từ vựng sân bay: boarding pass (thẻ lên máy bay), carry-on (hành lý xách tay), departure (khởi hành), arrival (đến).",
        },
        {
          id: "travel-u1-l2",
          title: "Hotel check-in",
          titleVi: "Nhận phòng khách sạn",
          goal: "Nhận phòng, hỏi tiện ích và báo vấn đề với phòng.",
          level: "A2",
          minutes: 10,
          phrases: [
            {
              en: "I have a reservation under the name Nguyen.",
              vi: "Tôi đã đặt phòng dưới tên Nguyễn.",
            },
            { en: "What time is breakfast?", vi: "Bữa sáng lúc mấy giờ?" },
            { en: "What's the Wi-Fi password?", vi: "Mật khẩu Wi-Fi là gì?" },
            { en: "What time is check-out?", vi: "Mấy giờ phải trả phòng?" },
            { en: "The air conditioner isn't working.", vi: "Máy lạnh không hoạt động." },
            {
              en: "Could I have an extra towel, please?",
              vi: "Cho tôi thêm một chiếc khăn tắm được không?",
            },
          ],
          dialogue: {
            context: "Bạn đến khách sạn sau chuyến bay dài.",
            speakers: { A: "Bạn", B: "Lễ tân" },
            you: "A",
            lines: [
              [
                "B",
                "Good evening. Welcome to the Grand Hotel.",
                "Chào buổi tối. Chào mừng đến với khách sạn Grand.",
              ],
              [
                "A",
                "Hi. I have a reservation under the name Nguyen.",
                "Chào bạn. Tôi đã đặt phòng dưới tên Nguyễn.",
              ],
              [
                "B",
                "Yes, a double room for three nights. Here is your key card.",
                "Vâng, phòng đôi ba đêm. Đây là thẻ phòng của quý khách.",
              ],
              ["A", "Thank you. What time is breakfast?", "Cảm ơn. Bữa sáng lúc mấy giờ?"],
              [
                "B",
                "From six to ten in the restaurant on the first floor.",
                "Từ sáu đến mười giờ ở nhà hàng tầng một.",
              ],
              ["A", "And what's the Wi-Fi password?", "Còn mật khẩu Wi-Fi là gì?"],
              [
                "B",
                "It's on the back of your key card. Enjoy your stay!",
                "Ở mặt sau thẻ phòng ạ. Chúc quý khách lưu trú vui vẻ!",
              ],
            ],
          },
          tip: "Ở Anh, “ground floor” là tầng trệt và “first floor” là tầng 2 kiểu Việt Nam. Ở Mỹ, “first floor” là tầng trệt.",
        },
        {
          id: "travel-u1-l3",
          title: "Sightseeing",
          titleVi: "Tham quan & mua vé",
          goal: "Hỏi thông tin điểm tham quan, mua vé và nhờ chụp ảnh.",
          level: "A2",
          minutes: 8,
          phrases: [
            {
              en: "What are the best places to visit here?",
              vi: "Ở đây có những nơi nào nên ghé thăm nhất?",
            },
            { en: "What time does the museum open?", vi: "Bảo tàng mở cửa lúc mấy giờ?" },
            { en: "Two adult tickets, please.", vi: "Cho tôi hai vé người lớn." },
            { en: "Is there a student discount?", vi: "Có giảm giá cho sinh viên không?" },
            {
              en: "Could you take a photo of us?",
              vi: "Bạn chụp giúp chúng tôi một tấm ảnh được không?",
            },
            { en: "Is there a guided tour?", vi: "Có tour có hướng dẫn viên không?" },
          ],
          dialogue: {
            context: "Bạn mua vé tham quan bảo tàng cùng một người bạn.",
            speakers: { A: "Bạn", B: "Nhân viên bán vé" },
            you: "A",
            lines: [
              [
                "A",
                "Hello. What time does the museum close today?",
                "Xin chào. Hôm nay bảo tàng đóng cửa lúc mấy giờ?",
              ],
              ["B", "At six p.m.", "Lúc sáu giờ chiều."],
              [
                "A",
                "Two adult tickets, please. Is there a student discount?",
                "Cho tôi hai vé người lớn. Có giảm giá cho sinh viên không?",
              ],
              [
                "B",
                "Yes, twenty percent off with a student card.",
                "Có, giảm hai mươi phần trăm nếu có thẻ sinh viên.",
              ],
              [
                "A",
                "Great, here's my student card. Is there a guided tour?",
                "Tuyệt, đây là thẻ sinh viên của tôi. Có tour có hướng dẫn viên không?",
              ],
              [
                "B",
                "Yes, the next tour starts at two o'clock.",
                "Có, tour tiếp theo bắt đầu lúc hai giờ.",
              ],
            ],
          },
          tip: "a.m. = buổi sáng (trước 12 giờ trưa), p.m. = buổi chiều/tối. Người nói tiếng Anh ít dùng giờ 24h trong giao tiếp.",
        },
      ],
    },
  ],
};

export const officeTrack: Track = {
  id: "office",
  kind: "domain",
  title: "Công sở & Kinh doanh",
  subtitle: "Họp, email, phỏng vấn",
  desc: "Tiếng Anh văn phòng: tham gia cuộc họp, gọi điện công việc và phỏng vấn xin việc.",
  icon: "Briefcase",
  levels: "A2 → B1",
  audience: "Nhân viên văn phòng, sinh viên sắp ra trường chuẩn bị phỏng vấn công ty nước ngoài.",
  status: "growing",
  units: [
    {
      id: "office-u1",
      title: "Ngày đầu đi làm",
      desc: "Phỏng vấn, giới thiệu bản thân và tham gia cuộc họp.",
      lessons: [
        {
          id: "office-u1-l1",
          title: "Job interview",
          titleVi: "Phỏng vấn xin việc",
          goal: "Trả lời các câu hỏi phỏng vấn phổ biến nhất một cách tự tin.",
          level: "B1",
          minutes: 12,
          phrases: [
            {
              en: "Tell me a little about yourself.",
              vi: "Hãy giới thiệu một chút về bản thân bạn.",
            },
            {
              en: "I have three years of experience in marketing.",
              vi: "Tôi có ba năm kinh nghiệm trong lĩnh vực marketing.",
            },
            {
              en: "My biggest strength is teamwork.",
              vi: "Điểm mạnh lớn nhất của tôi là làm việc nhóm.",
            },
            { en: "Why do you want to work here?", vi: "Tại sao bạn muốn làm việc ở đây?" },
            { en: "I'm a fast learner.", vi: "Tôi là người học hỏi nhanh." },
            {
              en: "Do you have any questions for us?",
              vi: "Bạn có câu hỏi nào cho chúng tôi không?",
            },
          ],
          dialogue: {
            context: "Phỏng vấn vị trí Marketing Executive tại một công ty quốc tế.",
            speakers: { A: "Nhà tuyển dụng", B: "Bạn" },
            you: "B",
            lines: [
              [
                "A",
                "Thanks for coming. Tell me a little about yourself.",
                "Cảm ơn bạn đã đến. Hãy giới thiệu một chút về bản thân.",
              ],
              [
                "B",
                "I graduated from university in 2021. I have three years of experience in marketing.",
                "Tôi tốt nghiệp đại học năm 2021. Tôi có ba năm kinh nghiệm marketing.",
              ],
              ["A", "What is your biggest strength?", "Điểm mạnh lớn nhất của bạn là gì?"],
              [
                "B",
                "My biggest strength is teamwork. I'm also a fast learner.",
                "Điểm mạnh lớn nhất của tôi là làm việc nhóm. Tôi cũng học hỏi rất nhanh.",
              ],
              ["A", "Why do you want to work here?", "Tại sao bạn muốn làm việc ở đây?"],
              [
                "B",
                "I love your products, and I want to grow in an international team.",
                "Tôi yêu thích sản phẩm của công ty và muốn phát triển trong môi trường quốc tế.",
              ],
              [
                "A",
                "Great. Do you have any questions for us?",
                "Tốt lắm. Bạn có câu hỏi nào cho chúng tôi không?",
              ],
              [
                "B",
                "Yes. What does a typical day look like in this role?",
                "Có ạ. Một ngày làm việc điển hình ở vị trí này như thế nào?",
              ],
            ],
          },
          tip: "Luôn chuẩn bị 1–2 câu hỏi cho nhà tuyển dụng. Trả lời “No” khi được hỏi “Any questions?” dễ bị đánh giá là thiếu quan tâm.",
        },
        {
          id: "office-u1-l2",
          title: "In a meeting",
          titleVi: "Tham gia cuộc họp",
          goal: "Đưa ý kiến, đồng ý/không đồng ý lịch sự và xin làm rõ trong cuộc họp.",
          level: "B1",
          minutes: 10,
          phrases: [
            {
              en: "In my opinion, we should focus on social media.",
              vi: "Theo tôi, chúng ta nên tập trung vào mạng xã hội.",
            },
            { en: "I agree with you.", vi: "Tôi đồng ý với bạn." },
            {
              en: "I see your point, but…",
              vi: "Tôi hiểu ý bạn, nhưng…",
              note: "Cách không đồng ý lịch sự.",
            },
            {
              en: "Sorry, could you explain that again?",
              vi: "Xin lỗi, bạn có thể giải thích lại không?",
            },
            { en: "Can I add something?", vi: "Tôi có thể bổ sung một ý không?" },
            { en: "Let's move on to the next point.", vi: "Chúng ta chuyển sang ý tiếp theo." },
          ],
          dialogue: {
            context: "Cuộc họp lên kế hoạch marketing quý tới.",
            speakers: { A: "Quản lý", B: "Bạn" },
            you: "B",
            lines: [
              [
                "A",
                "So, how should we promote the new product?",
                "Vậy chúng ta nên quảng bá sản phẩm mới như thế nào?",
              ],
              [
                "B",
                "In my opinion, we should focus on social media.",
                "Theo tôi, chúng ta nên tập trung vào mạng xã hội.",
              ],
              [
                "A",
                "I see your point, but our customers are mostly over forty.",
                "Tôi hiểu ý bạn, nhưng khách hàng của chúng ta chủ yếu trên bốn mươi tuổi.",
              ],
              [
                "B",
                "That's true. Can I add something?",
                "Đúng vậy. Tôi có thể bổ sung một ý không?",
              ],
              ["A", "Of course.", "Tất nhiên."],
              [
                "B",
                "Many people over forty use Facebook every day.",
                "Nhiều người trên bốn mươi tuổi dùng Facebook hằng ngày.",
              ],
              [
                "A",
                "Good idea. Let's move on to the next point.",
                "Ý hay. Chúng ta chuyển sang ý tiếp theo.",
              ],
            ],
          },
          tip: "Tránh nói “You are wrong”. Hãy dùng “I see your point, but…” hoặc “I'm not sure I agree…” để giữ không khí hợp tác.",
        },
        {
          id: "office-u1-l3",
          title: "Business phone & email",
          titleVi: "Điện thoại & email công việc",
          goal: "Mở đầu, kết thúc cuộc gọi/email công việc và hẹn lịch với đối tác.",
          level: "B1",
          minutes: 10,
          phrases: [
            { en: "I'm calling about the contract.", vi: "Tôi gọi về vấn đề hợp đồng." },
            {
              en: "I'm writing to confirm our meeting.",
              vi: "Tôi viết email này để xác nhận cuộc họp của chúng ta.",
            },
            { en: "Please find the file attached.", vi: "Vui lòng xem tệp đính kèm." },
            {
              en: "Would Tuesday at ten work for you?",
              vi: "Thứ Ba lúc mười giờ có tiện cho anh/chị không?",
            },
            {
              en: "I look forward to hearing from you.",
              vi: "Tôi mong sớm nhận được phản hồi của anh/chị.",
            },
            { en: "Thanks for getting back to me.", vi: "Cảm ơn anh/chị đã phản hồi." },
          ],
          dialogue: {
            context: "Bạn gọi cho đối tác để hẹn lịch ký hợp đồng.",
            speakers: { A: "Bạn", B: "Đối tác" },
            you: "A",
            lines: [
              ["B", "Hello, Peter Jones speaking.", "Xin chào, Peter Jones nghe."],
              [
                "A",
                "Hi Peter, this is Hoa from VNTech. I'm calling about the contract.",
                "Chào Peter, tôi là Hoa từ VNTech. Tôi gọi về vấn đề hợp đồng.",
              ],
              ["B", "Ah yes, thanks for getting back to me.", "À vâng, cảm ơn chị đã phản hồi."],
              [
                "A",
                "We'd like to meet and sign it. Would Tuesday at ten work for you?",
                "Chúng tôi muốn gặp để ký. Thứ Ba lúc mười giờ có tiện cho anh không?",
              ],
              ["B", "Tuesday at ten is perfect.", "Thứ Ba lúc mười giờ rất phù hợp."],
              [
                "A",
                "Great. I'll send you an email to confirm our meeting.",
                "Tuyệt. Tôi sẽ gửi email xác nhận cuộc họp.",
              ],
              ["B", "Thank you. I look forward to it.", "Cảm ơn chị. Tôi rất mong đến buổi gặp."],
            ],
          },
          tip: "Email công việc: mở đầu “Dear Mr./Ms. + họ”, kết thúc “Best regards,” + tên. Không viết tắt kiểu “u”, “thx”.",
        },
      ],
    },
  ],
};

/** Planned domains, listed in the catalog so learners can see what is coming. */
export const upcomingTracks: Track[] = [
  {
    id: "health",
    kind: "domain",
    title: "Y tế & Chăm sóc sức khỏe",
    subtitle: "Bác sĩ, điều dưỡng, dược sĩ",
    desc: "Hỏi bệnh, giải thích triệu chứng, hướng dẫn dùng thuốc.",
    icon: "HeartPulse",
    levels: "A2 → B1",
    audience: "Nhân viên y tế, người đi khám bệnh ở nước ngoài.",
    status: "soon",
    units: [],
  },
  {
    id: "sales",
    kind: "domain",
    title: "Bán hàng & CSKH",
    subtitle: "Sales, retail, call center",
    desc: "Tư vấn sản phẩm, xử lý phàn nàn, chốt đơn với khách quốc tế.",
    icon: "ShoppingBag",
    levels: "A2 → B1",
    audience: "Nhân viên bán hàng, chăm sóc khách hàng, chủ shop online.",
    status: "soon",
    units: [],
  },
  {
    id: "fnb",
    kind: "domain",
    title: "Nhà hàng & F&B",
    subtitle: "Phục vụ, pha chế, quản lý",
    desc: "Chào đón khách, giới thiệu món, xử lý yêu cầu đặc biệt.",
    icon: "Utensils",
    levels: "A2",
    audience: "Nhân viên phục vụ, barista, quản lý nhà hàng.",
    status: "soon",
    units: [],
  },
];
