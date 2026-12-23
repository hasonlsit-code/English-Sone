import type { PlacementResult } from "./placement";
import type { GoalId } from "./preferences";
import type { SpeakingEvaluation } from "./speaking-eval";

export interface GuestTrialScenario {
  id: "greeting" | "coffee" | "intro" | "travel" | "ielts";
  label: string;
  level: "A1" | "A2" | "B1";
  context: string;
  partnerName: string;
  partnerPromptEn: string;
  partnerPromptVi: string;
  targetEn: string;
  targetVi: string;
  ipa: string;
  pronunciationTip: string;
  vietlishWrong: string;
  vietlishWhy: string;
}

/**
 * Curated server-side allowlist for anonymous 10–15s AI speaking trials.
 * Clients only send `trialId`, never arbitrary prompts, preventing proxy abuse.
 */
export const GUEST_TRIAL_SCENARIOS: readonly GuestTrialScenario[] = [
  {
    id: "coffee",
    label: "Gọi đồ ở quán cà phê",
    level: "A1",
    context: "Bạn gọi một ly latte đá ít đường thật lịch sự tại quán cà phê.",
    partnerName: "Barista",
    partnerPromptEn: "Hi there! What can I get for you today?",
    partnerPromptVi: "Chào bạn! Hôm nay bạn muốn gọi món gì?",
    targetEn: "Could I get an iced latte with less sugar, please?",
    targetVi: "Cho tôi một ly latte đá ít đường nhé.",
    ipa: "/kʊd aɪ ɡet ən aɪst ˈlɑːteɪ wɪð les ˈʃʊɡər pliːz/",
    pronunciationTip: "Nối 'Could_I' (/kʊd-aɪ/), bật nhẹ âm cuối /t/ ở 'iced' và /z/ ở 'please'.",
    vietlishWrong: "Give me one ice latte, less sugar.",
    vietlishWhy: "“Give me…” nghe như ra lệnh; người bản xứ dùng “Could I get…” cho lịch sự.",
  },
  {
    id: "greeting",
    label: "Chào hỏi hằng ngày",
    level: "A1",
    context: "Gặp đồng nghiệp buổi sáng và đáp lại lời hỏi thăm thật tự nhiên.",
    partnerName: "Alex",
    partnerPromptEn: "Good morning! How's it going today?",
    partnerPromptVi: "Chào buổi sáng! Hôm nay bạn thế nào?",
    targetEn: "I'm doing well, thanks! How about you?",
    targetVi: "Mình khỏe, cảm ơn! Còn bạn thì sao?",
    ipa: "/aɪm ˈduːɪŋ wel θæŋks haʊ əˈbaʊt juː/",
    pronunciationTip: "Đặt đầu lưỡi giữa hai răng cho /θ/ và bật rõ âm /s/ cuối 'thanks'.",
    vietlishWrong: "I fine, thank. And you?",
    vietlishWhy: "Thiếu động từ to be ('I'm') và thiếu -s trong 'thanks' (hoặc dùng 'thank you').",
  },
  {
    id: "intro",
    label: "Giới thiệu công việc",
    level: "A2",
    context: "Giới thiệu ngắn gọn kinh nghiệm làm việc khi gặp đối tác mới.",
    partnerName: "Sarah",
    partnerPromptEn: "Nice to meet you! What kind of work do you do?",
    partnerPromptVi: "Rất vui được gặp bạn! Bạn đang làm công việc gì vậy?",
    targetEn: "I've worked in marketing for three years.",
    targetVi: "Tôi đã làm trong ngành marketing được ba năm.",
    ipa: "/aɪv wɜːrkt ɪn ˈmɑːrkɪtɪŋ fɔːr θriː jɪərz/",
    pronunciationTip: "Đọc 'worked' một nhịp /wɜːrkt/ (âm cuối /t/, không đọc là 'guốc-kịt').",
    vietlishWrong: "I work marketing three years.",
    vietlishWhy: "Thiếu thì hiện tại hoàn thành 'I've worked in… for…' cho quá trình tới hiện tại.",
  },
  {
    id: "travel",
    label: "Hỏi đường khi du lịch",
    level: "A2",
    context: "Hỏi người dân địa phương đường đến nhà ga gần nhất.",
    partnerName: "Local",
    partnerPromptEn: "Hi, do you need any help finding your way?",
    partnerPromptVi: "Chào bạn, bạn có cần giúp tìm đường không?",
    targetEn: "Could you tell me how to get to the nearest station?",
    targetVi: "Bạn có thể chỉ giúp tôi đường tới nhà ga gần nhất không?",
    ipa: "/kʊd juː tel miː haʊ tə ɡet tə ðə ˈnɪrɪst ˈsteɪʃən/",
    pronunciationTip: "Đọc lướt 'to' thành /tə/ và nhấn trọng âm vào 'NEAR-est' và 'STA-tion'.",
    vietlishWrong: "Show me the way go to station.",
    vietlishWhy: "Dùng khung 'Could you tell me how to get to…?' tự nhiên và lịch sự chuẩn bản xứ.",
  },
  {
    id: "ielts",
    label: "IELTS Speaking Part 1",
    level: "B1",
    context: "Mở rộng câu trả lời về sở thích theo khung A.R.E.A thay vì trả lời cụt.",
    partnerName: "Examiner",
    partnerPromptEn: "What do you usually do to relax in your free time?",
    partnerPromptVi: "Bạn thường làm gì để thư giãn vào thời gian rảnh?",
    targetEn: "I'm really into photography because it helps me unwind after work.",
    targetVi: "Mình cực kỳ mê nhiếp ảnh vì nó giúp mình thư giãn sau giờ làm.",
    ipa: "/aɪm ˈrɪəli ˈɪntə fəˈtɒɡrəfi bɪˈkɒz ɪt helps miː ʌnˈwaɪnd ˈæftər wɜːrk/",
    pronunciationTip: "Nhấn 'REALLY' và 'TOG' (pho-TOG-raphy); nối 'helps_me' mượt mà.",
    vietlishWrong: "I very like photography because it make me relax.",
    vietlishWhy: "Không nói 'very like'; dùng 'really into' và 'helps me unwind' chuẩn Band 7+.",
  },
];

const BY_ID = new Map(GUEST_TRIAL_SCENARIOS.map((s) => [s.id, s]));

export function getGuestTrial(id: string | undefined): GuestTrialScenario | undefined {
  if (!id) return undefined;
  return BY_ID.get(id as GuestTrialScenario["id"]);
}

export function pickGuestTrialForLesson(lessonId?: string): GuestTrialScenario {
  if (!lessonId) return GUEST_TRIAL_SCENARIOS[0]!;
  if (lessonId.startsWith("ielts")) return BY_ID.get("ielts")!;
  if (lessonId.startsWith("travel")) return BY_ID.get("travel")!;
  if (lessonId.startsWith("office") || lessonId.startsWith("tech") || lessonId.startsWith("bank")) {
    return BY_ID.get("intro")!;
  }
  if (lessonId.includes("u4")) return BY_ID.get("coffee")!;
  if (lessonId.startsWith("core-u1")) return BY_ID.get("greeting")!;
  return GUEST_TRIAL_SCENARIOS[0]!;
}

/* ------------------------------------------------------------------ client quota & diagnosis */

export const GUEST_AI_MAX_TURNS = 2;
const QUOTA_KEY = "sonevo:guest_ai_trials_v1";
const DIAGNOSIS_KEY = "sonevo:guest_diagnosis_v1";

export function readGuestAiUsed(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = Number(localStorage.getItem(QUOTA_KEY) ?? "0");
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function getGuestAiRemaining(): number {
  return Math.max(0, GUEST_AI_MAX_TURNS - readGuestAiUsed());
}

export function markGuestAiUsed(): number {
  const next = readGuestAiUsed() + 1;
  try {
    localStorage.setItem(QUOTA_KEY, String(next));
  } catch {
    /* ignore */
  }
  return Math.max(0, GUEST_AI_MAX_TURNS - next);
}

export interface StoredGuestDiagnosis {
  result: PlacementResult;
  goal?: GoalId | undefined;
  workTrack?: string | undefined;
  createdAt: number;
}

export function saveGuestDiagnosis(
  result: PlacementResult,
  opts?: { goal?: GoalId | undefined; workTrack?: string | undefined },
) {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredGuestDiagnosis = {
      result,
      goal: opts?.goal,
      workTrack: opts?.workTrack,
      createdAt: Date.now(),
    };
    localStorage.setItem(DIAGNOSIS_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export function readGuestDiagnosis(): StoredGuestDiagnosis | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DIAGNOSIS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredGuestDiagnosis>;
    if (!parsed?.result?.track || !parsed?.result?.level) return null;
    // Expire after 14 days
    if (typeof parsed.createdAt === "number" && Date.now() - parsed.createdAt > 14 * 86_400_000) {
      return null;
    }
    return parsed as StoredGuestDiagnosis;
  } catch {
    return null;
  }
}

export function clearGuestDiagnosis() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DIAGNOSIS_KEY);
  } catch {
    /* ignore */
  }
}

export async function evaluateGuestSpeaking(params: {
  trialId: GuestTrialScenario["id"];
  audioBase64?: string | undefined;
  mimeType?: string | undefined;
  text?: string | undefined;
}): Promise<SpeakingEvaluation> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      action: "guest_speaking_trial",
      trialId: params.trialId,
      audioBase64: params.audioBase64,
      mimeType: params.mimeType ?? "audio/mp4",
      text: params.text,
    }),
  });

  const body = (await res.json().catch(() => ({}))) as Partial<SpeakingEvaluation> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(body.error ?? "Sona chưa chấm được lượt nói thử vừa rồi, bạn thử lại nhé.");
  }
  return body as SpeakingEvaluation;
}
