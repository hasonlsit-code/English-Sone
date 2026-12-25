/** One stop in Milo's day. Each is a course, and `line` is what the learner hears there. */
export interface StoryPlace {
  id: "travel" | "banking" | "office" | "health" | "fnb";
  /** On the day line. */
  label: string;
  title: string;
  text: string;
  line: string;
  vi: string;
  action: string;
}

export const STORY: readonly StoryPlace[] = [
  {
    id: "travel",
    label: "Sân bay",
    title: "Sáng sớm, quầy thủ tục vừa mở",
    text: "Milo có một chiếc vali và một câu đã tập cả tuần. Cậu hít một hơi rồi nói với Kiki.",
    line: "I'd like to check in for my flight to London.",
    vi: "Tôi muốn làm thủ tục cho chuyến bay đi London.",
    action: "Học tiếng Anh du lịch",
  },
  {
    id: "banking",
    label: "Ngân hàng",
    title: "Buổi sáng, mở tài khoản đầu tiên",
    text: "Sảnh ngân hàng rộng và im đến mức nghe rõ tiếng bút. Bơ đẩy tờ đơn qua quầy, chờ Milo lên tiếng.",
    line: "I'd like to open a bank account.",
    vi: "Tôi muốn mở một tài khoản ngân hàng.",
    action: "Học tiếng Anh ngân hàng",
  },
  {
    id: "office",
    label: "Văn phòng",
    title: "Gần trưa, cuộc họp đầu tiên",
    text: "Ai cũng nói nhanh. Milo chưa theo kịp hết, nhưng cậu có một ý và cậu xin nói.",
    line: "Can I add something?",
    vi: "Tôi có thể bổ sung một ý không?",
    action: "Học tiếng Anh công sở",
  },
  {
    id: "health",
    label: "Phòng khám",
    title: "Đầu giờ chiều, cái bụng lên tiếng",
    text: "Milo không biết tả cơn đau thế nào. Mochi chỉ nhờ cậu chọn một con số.",
    line: "On a scale of one to ten, how bad is the pain?",
    vi: "Trên thang điểm từ một đến mười, cơn đau nặng cỡ nào?",
    action: "Học tiếng Anh y tế",
  },
  {
    id: "fnb",
    label: "Quán cà phê",
    title: "Tối mưa, cả nhóm gặp lại",
    text: "Kiki và Mochi đã giữ bàn. Lần này Milo gọi món một mạch, không cần nhẩm trước.",
    line: "Hi, can I get an iced latte and a grilled steak sandwich, please?",
    vi: "Chào bạn, cho mình một ly latte đá và một bánh mì bít-tết nướng nhé.",
    action: "Học tiếng Anh nhà hàng",
  },
];

/** The day line: every stop's jump target (`#noi-<id>`) and its label. */
export const DAY: readonly { id: string; label: string }[] = [
  { id: "vuon", label: "Khu vườn" },
  ...STORY.map(({ id, label }) => ({ id, label })),
  { id: "ve", label: "10 lộ trình" },
];
