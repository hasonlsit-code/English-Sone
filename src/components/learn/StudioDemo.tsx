import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Volume2, AlertTriangle, Check, Mic, ArrowRight, Sparkles } from "lucide-react";

import { PronunciationPractice } from "./PronunciationPractice";
import { LevelPill } from "./bits";
import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { openTutor } from "@/components/chat/tutor-store";
import { Button } from "@/components/ui/button";
import { speak, stopSpeaking } from "@/lib/speech";
import { cn } from "@/lib/utils";

type DemoTab = "ipa" | "vietlish" | "speak" | "sona";

const VIET_QUIZ = [
  {
    vi: "Cho tôi một ly latte đá ít đường nhé (lịch sự ở quán)",
    options: [
      { text: "Give me one iced latte, less sugar.", ok: false },
      { text: "Could I get an iced latte with less sugar, please?", ok: true },
    ],
    why: "“Give me…” dịch thẳng từ tiếng Việt, nghe như ra lệnh với nhân viên. Dùng “Could I get…” hoặc “I’d like…” sẽ tự nhiên và lịch sự chuẩn bản xứ.",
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
  const [tab, setTab] = useState<DemoTab>("ipa");
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [slowPlayed, setSlowPlayed] = useState(false);

  const quiz = VIET_QUIZ[quizIdx]!;

  useEffect(() => () => stopSpeaking(), [tab]);

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
        <h2 className="text-2xl font-[850] tracking-tight sm:text-[28px]">Góc luyện tập</h2>
        <div
          className="grid w-full grid-cols-2 gap-1 rounded-2xl bg-secondary p-1 sm:flex sm:w-auto"
          role="group"
          aria-label="Chọn kỹ năng"
        >
          {(
            [
              { id: "ipa", label: "Nghe & IPA", icon: Volume2 },
              { id: "vietlish", label: "Sửa lỗi", icon: AlertTriangle },
              { id: "speak", label: "Phát âm", icon: Mic },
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
                    ? "bg-card text-primary shadow-xs"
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
      <div className="p-6 sm:p-8">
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
                Đổi câu khác →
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
          <div className="grid items-center gap-6 md:grid-cols-[1.25fr_0.95fr]">
            <PronunciationPractice text="I've worked in marketing for three years." />
            <div className="rounded-2xl bg-primary-soft p-5">
              <h3 className="text-xl font-extrabold">Nghe kỹ âm cuối của “worked”</h3>
              <p className="mt-2 text-sm leading-relaxed">
                Đọc /wɜːrkt/ trong một nhịp và bật nhẹ âm /t/ cuối. Khi bật mic, bạn sẽ thấy những
                từ trình duyệt nhận ra trong câu mẫu.
              </p>
              <Button variant="link" className="mt-2 px-0" asChild>
                <Link to="/learn/$trackId" params={{ trackId: "pronunciation" }}>
                  Lộ trình phát âm <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        )}

        {tab === "sona" && (
          <div className="animate-pop grid gap-6 md:grid-cols-[1.15fr_0.95fr] md:items-center">
            <div className="space-y-3 rounded-2xl border border-border bg-background p-4 text-sm">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-primary-foreground">
                  I very like reading books because it helps me relax.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <SonaAvatar className="size-8" />
                <div className="flex-1 space-y-2 rounded-2xl rounded-tl-sm bg-card p-3.5 ring-1 ring-border">
                  <p className="font-medium text-foreground">
                    Nice! Reading is such a great way to unwind.
                  </p>
                  <div className="rounded-xl bg-accent-soft px-3 py-2 text-xs text-foreground">
                    <b className="text-accent">Gợi ý</b> Thay{" "}
                    <span className="line-through opacity-75">I very like reading</span> bằng{" "}
                    <b>“I really enjoy reading”</b> để câu tự nhiên hơn.
                  </div>
                  <p className="text-xs font-semibold text-primary">
                    → What kind of books do you usually read?
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xl font-extrabold text-foreground">
                Luyện hội thoại cùng Sona
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Chọn một chủ đề để bắt đầu. Sona sẽ gợi ý cách sửa câu và hỏi tiếp để bạn có thêm cơ
                hội luyện nói.
              </p>
              <Button size="lg" className="mt-5" onClick={() => openTutor({ mode: "ielts" })}>
                <Sparkles className="size-4" /> Mở Sona ngay
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
