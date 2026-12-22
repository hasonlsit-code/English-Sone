import type { Ionicons } from "@expo/vector-icons";

export interface VoiceScenario {
  id: string;
  title: string;
  subtitle: string;
  level: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  role: string;
  scenarioPrompt: string;
  openingEn: string;
  openingVi: string;
  initialSuggestions: string[];
}

export const VOICE_SCENARIOS: VoiceScenario[] = [
  {
    id: "free-talk",
    title: "Trò chuyện tự do",
    subtitle: "Kể về ngày hôm nay & phản xạ tự nhiên",
    level: "Mọi trình độ",
    icon: "chatbubble-ellipses",
    color: "#1D63F4",
    role: "Warm, curious native English friend",
    scenarioPrompt:
      "Casual friendly everyday conversation in English. Ask easy follow-ups about the learner's day, hobbies, plans, or work.",
    openingEn: "Hey! Good to talk to you. How has your day been going so far?",
    openingVi: "Chào bạn! Rất vui được nói chuyện với bạn. Hôm nay của bạn thế nào rồi?",
    initialSuggestions: [
      "Pretty good, thanks! I just finished work.",
      "It's been a busy day, how about yours?",
    ],
  },
  {
    id: "coffee-shop",
    title: "Quán cà phê",
    subtitle: "Gọi món, tùy chỉnh đường đá & thanh toán",
    level: "A1–A2",
    icon: "cafe",
    color: "#D97706",
    role: "Friendly barista at Sonevo Café",
    scenarioPrompt:
      "Ordering drinks and snacks at a café: choosing size, hot or iced, sweetness level, and paying politely.",
    openingEn: "Hi there! Welcome to Sonevo Café. What can I get for you today?",
    openingVi: "Xin chào! Chào mừng đến Sonevo Café. Hôm nay bạn muốn dùng món gì ạ?",
    initialSuggestions: [
      "Could I get an iced latte with less sugar, please?",
      "I'd like a medium iced coffee to go, please.",
    ],
  },
  {
    id: "job-interview",
    title: "Phỏng vấn xin việc",
    subtitle: "Giới thiệu bản thân, điểm mạnh & kinh nghiệm",
    level: "B1",
    icon: "briefcase",
    color: "#7C3AED",
    role: "Friendly hiring manager conducting a job interview",
    scenarioPrompt:
      "Job interview practice: self-introduction, past achievements, strengths, teamwork, and career goals.",
    openingEn:
      "Thanks for coming in today! To start off, could you tell me a little about yourself?",
    openingVi: "Cảm ơn bạn đã đến hôm nay! Mở đầu, bạn có thể giới thiệu đôi nét về bản thân được không?",
    initialSuggestions: [
      "Sure! I've been working in tech for about three years.",
      "I'd love to. I'm currently focusing on product development.",
    ],
  },
  {
    id: "airport-travel",
    title: "Sân bay & Du lịch",
    subtitle: "Check-in, ký gửi hành lý & hỏi đường",
    level: "A2",
    icon: "airplane",
    color: "#0284C7",
    role: "Polite airline check-in agent at the airport",
    scenarioPrompt:
      "Checking in at the airport: destination, passport check, seat preference (window or aisle), and luggage.",
    openingEn:
      "Good morning! Where are you flying to today, and may I see your passport please?",
    openingVi: "Chào buổi sáng! Hôm nay bạn bay đi đâu và cho mình xem hộ chiếu của bạn được không?",
    initialSuggestions: [
      "I'm flying to Singapore. Here is my passport.",
      "Hi, I'm heading to Tokyo. Could I get a window seat?",
    ],
  },
  {
    id: "office-standup",
    title: "Họp nhóm công sở",
    subtitle: "Cập nhật tiến độ, báo vướng mắc & đề xuất",
    level: "B1",
    icon: "people",
    color: "#475569",
    role: "Supportive team lead running a quick daily standup meeting",
    scenarioPrompt:
      "Workplace team standup meeting: giving a brief status update, mentioning blockers, and agreeing on next steps.",
    openingEn:
      "Morning! Before we wrap up, could you give us a quick update on your tasks this week?",
    openingVi: "Chào buổi sáng! Trước khi kết thúc, bạn cập nhật nhanh tiến độ công việc tuần này nhé?",
    initialSuggestions: [
      "Sure, I finished the main design and I'm testing it now.",
      "Things are on track, though I need feedback on one item.",
    ],
  },
  {
    id: "banking-service",
    title: "Giao dịch ngân hàng",
    subtitle: "Mở thẻ, hỏi phí & xử lý giao dịch",
    level: "A2–B1",
    icon: "card",
    color: "#10B981",
    role: "Helpful bank customer service specialist",
    scenarioPrompt:
      "At a bank branch: opening a debit or savings account, checking transfer fees, or resolving a card issue.",
    openingEn: "Hello, welcome! How can I help you with your account today?",
    openingVi: "Xin chào! Hôm nay mình có thể hỗ trợ gì cho tài khoản của bạn ạ?",
    initialSuggestions: [
      "Hi, I'd like to open a new debit card account.",
      "I have a quick question about international transfer fees.",
    ],
  },
  {
    id: "ielts-mock",
    title: "IELTS Speaking",
    subtitle: "Luyện phản xạ hỏi – đáp Part 1 & Part 3",
    level: "B1–B2",
    icon: "school",
    color: "#F97316",
    role: "Friendly IELTS Speaking examiner",
    scenarioPrompt:
      "Interactive IELTS Speaking practice (Part 1 warming into Part 3). Encourage expanding answers with a reason and example.",
    openingEn: "Let's practice! First, do you work or are you a student right now?",
    openingVi: "Bắt đầu luyện nhé! Đầu tiên, hiện tại bạn đang đi làm hay còn đi học?",
    initialSuggestions: [
      "I'm working full-time right now, mostly in an office.",
      "I'm currently a university student studying business.",
    ],
  },
];

export function getVoiceScenario(id?: string): VoiceScenario {
  return VOICE_SCENARIOS.find((s) => s.id === id) ?? VOICE_SCENARIOS[0]!;
}
