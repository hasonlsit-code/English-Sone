import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Volume2, AlertTriangle, Check, Mic, ArrowRight, Sparkles } from "lucide-react";

import { GuestSpeakingTrial } from "./GuestSpeakingTrial";
import { LevelPill } from "./bits";
import { openTutor } from "@/components/chat/tutor-store";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { GUEST_TRIAL_SCENARIOS } from "@/lib/guest-trial";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { trackVisitor } from "@/lib/visitors";

type DemoTab = "ipa" | "vietlish" | "speak" | "sona";

const VIET_QUIZ = [
  {
    vi: "Cho tôi một ly latte đá ít đường nhé (lịch sự ở quán)",
    options: [
      { text: "Give me one iced latte, less sugar.", ok: false },
      { text: "Could I get an iced latte with less sugar, please?", ok: true },
    ],
    why: "“Give me…” dịch thẳng từ tiếng Việt, nghe như ra lệnh với nhân viên. Dùng “Could I get…” hoặc “I’d like…” sẽ tự nhiên và lịch sự hơn.",
  },
  {
    vi: "Mình hoàn toàn đồng ý với ý kiến của bạn",
    options: [
      { text: "I am very agree with your idea.", ok: false },
      { text: "I totally agree with you.", ok: true },
    ],
    why: "“Agree” là động từ nên không đi sau “am” và không dùng “very agree”. Collocation chuẩn là “totally agree” hoặc “completely agree”.",
  },
] as const;

export function StudioDemo() {
  const { user } = useAuth();
  const [tab, setTab] = useState<DemoTab>("speak");
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [slowPlayed, setSlowPlayed] = useState(false);

  const quiz = VIET_QUIZ[quizIdx]!;

  useEffect(() => () => stopSpeaking(), [tab]);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <h2 className="text-3xl leading-tight font-[950] sm:text-[42px]">Thử một câu với Sona</h2>
        <div
          className="grid w-full grid-cols-2 gap-1 rounded-2xl bg-primary-soft p-1 sm:flex sm:w-auto"
          role="group"
          aria-label="Chọn kỹ năng"
        >
          {(
            [
              { id: "speak", label: "Nói thử AI", icon: Mic },
              { id: "ipa", label: "Nghe & IPA", icon: Volume2 },
              { id: "vietlish", label: "Sửa Vietlish", icon: AlertTriangle },
              { id: "sona", label: "Hội thoại AI", icon: Sparkles },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-card hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Interactive Canvas */}
      <div className="mt-6 rounded-3xl border border-border bg-card p-4 sm:p-8">
        {tab === "ipa" && (
          <div className="animate-pop grid gap-6 md:grid-cols-[1.25fr_0.95fr] md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LevelPill level="A1" />
                <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  Lịch sự
                </span>
                <span className="text-xs text-muted-foreground">Gọi món ở quán cà phê</span>
              </div>
              <p className="mt-4 font-display text-2xl font-extrabold leading-snug text-foreground sm:text-3xl">
                Could I get an iced latte with less sugar, please?
              </p>
              <p className="mt-2 font-mono text-sm text-primary">
                /kʊd aɪ ɡet ən aɪst ˈlɑːteɪ wɪð les ˈʃʊɡər pliːz/
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Cho tôi một ly latte đá ít đường nhé.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Button
                  size="lg"
                  onClick={() => {
                    setSlowPlayed(false);
                    trackVisitor("demo", "ipa");
                    speak("Could I get an iced latte with less sugar, please?", 0.95);
                  }}
                >
                  <Volume2 className="size-4" /> Nghe mẫu
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    setSlowPlayed(true);
                    trackVisitor("demo", "ipa");
                    speak("Could I get an iced latte with less sugar, please?", 0.6);
                  }}
                >
                  Nghe chậm
                </Button>
              </div>
              {slowPlayed && (
                <p className="mt-2.5 text-xs font-medium text-primary">
                  Khi nghe chậm, hãy chú ý âm cuối /t/ ở “iced” và /z/ ở “please”.
                </p>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-background p-5">
              <p className="text-base font-extrabold">Mẹo nói tự nhiên</p>
              <div className="rounded-xl bg-card p-3 ring-1 ring-border">
                <p className="text-sm font-bold text-primary">Nối âm</p>
                <p className="mt-1 font-mono text-xs text-foreground">
                  Could_I → /kʊd-aɪ/ · get_an → /ɡed-ən/
                </p>
              </div>
              <div className="rounded-xl bg-card p-3 ring-1 ring-border">
                <p className="text-sm font-bold text-primary">Thử đổi món</p>
                <p className="mt-1 text-xs text-foreground">
                  Could I get <b className="text-primary">[món đồ]</b> with{" "}
                  <b className="text-primary">[tùy chọn]</b>, please?
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "vietlish" && (
          <div className="animate-pop mx-auto max-w-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive-soft px-3 py-1 text-xs font-bold text-destructive">
                <AlertTriangle className="size-3.5" /> Thử nhanh bẫy Vietlish ({quizIdx + 1}/
                {VIET_QUIZ.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx((i) => (i + 1) % VIET_QUIZ.length);
                  setPicked(null);
                }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Đổi câu khác
              </button>
            </div>

            <p className="mt-4 font-display text-xl font-extrabold text-foreground sm:text-2xl">
              “{quiz.vi}”
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Chọn cách nói tự nhiên mà người bản xứ thực sự dùng:
            </p>

            <div className="mt-4 grid gap-2.5">
              {quiz.options.map((opt, idx) => {
                const chosen = picked === idx;
                const reveal = picked !== null;
                return (
                  <button
                    key={opt.text}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => {
                      setPicked(idx);
                      trackVisitor("demo", "vietlish");
                      if (opt.ok) speak(opt.text, 0.95);
                    }}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all sm:text-base",
                      !reveal &&
                        "border-border bg-background hover:border-primary/50 hover:bg-primary-soft/50",
                      reveal && opt.ok && "border-success bg-success-soft text-foreground",
                      reveal &&
                        !opt.ok &&
                        chosen &&
                        "border-destructive bg-destructive-soft text-foreground",
                      reveal && !opt.ok && !chosen && "border-border bg-background opacity-55",
                    )}
                  >
                    <span>{opt.text}</span>
                    {reveal && opt.ok && <Check className="size-5 shrink-0 text-success" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="animate-pop mt-4 rounded-2xl border border-border bg-background p-4 text-sm">
                <p className="font-bold text-foreground">
                  {quiz.options[picked]?.ok
                    ? "🎉 Chính xác! Bạn đã tránh được lỗi Vietlish rất hay gặp."
                    : "⚠️ Đây là bẫy dịch thẳng rất phổ biến của người Việt:"}
                </p>
                <p className="mt-1 leading-relaxed text-muted-foreground">{quiz.why}</p>
              </div>
            )}
          </div>
        )}

        {tab === "speak" && (
          <div className="animate-pop space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-foreground">
                  Nói 10–15 giây, Sona chấm điểm ngay
                </h3>
                <p className="text-xs text-muted-foreground">
                  Bấm micro và đọc theo. Bạn nhận điểm 4 tiêu chí cùng cách sửa từng lỗi, không cần
                  tài khoản.
                </p>
              </div>
              <Button variant="link" className="px-0 text-xs font-bold" asChild>
                <Link to="/learn/$trackId" params={{ trackId: "pronunciation" }}>
                  Khóa phát âm <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
            <GuestSpeakingTrial allowPicker initialScenario={GUEST_TRIAL_SCENARIOS[0]} />
          </div>
        )}

        {tab === "sona" && (
          <div className="animate-pop space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-extrabold text-foreground">
                  Thử một lượt hội thoại cùng Sona
                </h3>
                <p className="text-xs text-muted-foreground">
                  Nghe câu hỏi, bật micro và đáp lại. Sona chấm độ tự nhiên, bắt lỗi Vietlish và gợi
                  ý câu hay hơn.
                </p>
              </div>
              {user && (
                <Button size="default" onClick={() => openTutor({ mode: "ielts" })}>
                  <Sparkles className="size-4" /> Mở Sona đầy đủ
                </Button>
              )}
            </div>
            <GuestSpeakingTrial allowPicker initialScenario={GUEST_TRIAL_SCENARIOS[4]} />
          </div>
        )}
      </div>
    </section>
  );
}
