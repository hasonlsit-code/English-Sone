/**
 * What is said at each course's place, taken from its own lessons. Words between *stars* carry the
 * beat. A course without an entry has no picture yet and keeps its plain card.
 */
export const PLACE_LINES: Record<string, { line: string; vi: string }> = {
  core: {
    line: "Good morning, Linh! How are you?",
    vi: "Chào buổi sáng, Linh! Bạn khỏe không?",
  },
  pronunciation: {
    line: "I *need* a *cup* of *hot tea*.",
    vi: "Tôi cần một tách trà nóng.",
  },
  ielts: {
    line: "I'm really into photography these days.",
    vi: "Dạo này mình cực kỳ mê nhiếp ảnh.",
  },
  travel: {
    line: "I'd like to check in for my flight to London.",
    vi: "Tôi muốn làm thủ tục cho chuyến bay đi London.",
  },
  fnb: {
    line: "Hi, can I get an iced latte and a grilled steak sandwich, please?",
    vi: "Chào bạn, cho mình một ly latte đá và một bánh mì bít-tết nướng nhé.",
  },
  office: {
    line: "Can I add something?",
    vi: "Tôi có thể bổ sung một ý không?",
  },
  tech: {
    line: "I'm blocked by the API issue.",
    vi: "Tôi đang bị chặn bởi lỗi API.",
  },
  sales: {
    line: "I'm looking for a gift for my sister, maybe a small bag.",
    vi: "Mình đang tìm quà tặng em gái, chắc một chiếc túi nhỏ.",
  },
  banking: {
    line: "I'd like to open a bank account.",
    vi: "Tôi muốn mở một tài khoản ngân hàng.",
  },
  health: {
    line: "On a scale of one to ten, how bad is the pain?",
    vi: "Trên thang điểm từ một đến mười, cơn đau nặng cỡ nào?",
  },
};
