import { getPath } from "./paths";
import { upgradeOldResult, type PlacementResult } from "./placement";
import type { GoalId } from "./preferences";
import type { SpeakingEvaluation } from "./speaking-eval";

export interface GuestTrialScenario {
  id: "repeat" | "greeting" | "coffee" | "intro" | "travel" | "ielts";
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
    vietlishWhy: "Dùng khung 'Could you tell me how to get to…?' tự nhiên và lịch sự.",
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
    vietlishWhy: "Không nói 'very like'; dùng 'really into' và 'helps me unwind'.",
  },
  {
    id: "repeat",
    label: "Nghe không kịp",
    level: "A1",
    context: "Người đối diện nói nhanh quá. Bạn nhờ họ nói lại.",
    partnerName: "Alex",
    partnerPromptEn: "The meeting is at half past three on the second floor.",
    partnerPromptVi: "Cuộc họp lúc ba giờ rưỡi, ở tầng hai.",
    targetEn: "Can you say that again?",
    targetVi: "Bạn nói lại được không?",
    ipa: "/kæn juː seɪ ðæt əˈɡen/",
    pronunciationTip: "Nối 'that‿again'. Lên giọng nhẹ ở cuối câu.",
    vietlishWrong: "You say again?",
    vietlishWhy: "Muốn nhờ thì bắt đầu bằng “Can you…”, và cần “that” sau “say”.",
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
  if (lessonId === "core-u0-l1") return BY_ID.get("repeat")!;
  if (lessonId.includes("u4")) return BY_ID.get("coffee")!;
  if (lessonId.startsWith("core-u0") || lessonId.startsWith("core-u1"))
    return BY_ID.get("greeting")!;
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

const DIAGNOSIS_EVENT = "sonevo:guest-diagnosis";

/** Calls back when the saved result changes, here or in another tab. */
export function onGuestDiagnosis(callback: () => void) {
  window.addEventListener(DIAGNOSIS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DIAGNOSIS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function rawGuestDiagnosis() {
  try {
    return localStorage.getItem(DIAGNOSIS_KEY);
  } catch {
    return null;
  }
}

/**
 * Stores the result. The page is told separately, with `announceGuestDiagnosis`: showing the new
 * path replaces the doors, and with them the dialog that still shows the result.
 */
export function saveGuestDiagnosis(result: PlacementResult) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DIAGNOSIS_KEY, JSON.stringify({ result, createdAt: Date.now() }));
  } catch {
    /* ignore */
  }
}

export function announceGuestDiagnosis() {
  window.dispatchEvent(new Event(DIAGNOSIS_EVENT));
}

/** What a guest found out on this device, for 14 days. */
export function readGuestDiagnosis(): PlacementResult | null {
  if (typeof window === "undefined") return null;
  const raw = rawGuestDiagnosis();
  if (!raw) return null;
  try {
    const { result, goal, createdAt } = JSON.parse(raw) as {
      result?: Partial<PlacementResult>;
      goal?: GoalId;
      createdAt?: number;
    };
    if (!result?.track || !result.level) return null;
    if (typeof createdAt === "number" && Date.now() - createdAt > 14 * 86_400_000) return null;
    if (!result.path) {
      return upgradeOldResult({ level: result.level, track: result.track, goal }) ?? null;
    }
    const stages = getPath(result.path, result.workTrack)?.stages;
    return stages?.some((s) => s.id === result.startStage) ? (result as PlacementResult) : null;
  } catch {
    return null;
  }
}

export function clearGuestDiagnosis() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DIAGNOSIS_KEY);
    window.dispatchEvent(new Event(DIAGNOSIS_EVENT));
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
