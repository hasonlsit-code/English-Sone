import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Flame,
  Gamepad2,
  Gauge,
  Headphones,
  Infinity as InfinityIcon,
  Layers,
  Leaf,
  Play,
  Radio,
  Shield,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";

import { GameCard3DCanvas } from "@/components/three/GameCard3DCanvas";
import {
  DAILY_WAVE_COUNT,
  RUSH_PACES,
  RUSH_PACE_ORDER,
  RUSH_TOPICS,
  type RushMode,
  type RushPace,
  type RushStats,
  type RushTopic,
} from "@/lib/sona-rush";
import { cn } from "@/lib/utils";

interface Props {
  stats: RushStats;
  today: string;
  muted: boolean;
  pace: RushPace;
  topic: RushTopic;
  toggleMute: () => void;
  choosePace: (pace: RushPace) => void;
  setTopic: (topic: RushTopic) => void;
  startRun: (mode: RushMode, topic: RushTopic) => void;
}

const paceIcons = { relaxed: Leaf, standard: Gauge, turbo: Zap };

function paceSummary(id: RushPace) {
  const { timeMult, scoreMult } = RUSH_PACES[id];
  const describe = (multiplier: number) =>
    (multiplier < 1 ? "Giảm " : "Thêm ") + Math.round(Math.abs(multiplier - 1) * 100) + "%";
  if (id === "standard") return "Thời gian và điểm chuẩn";
  return describe(timeMult) + " thời gian · " + describe(scoreMult) + " điểm";
}

const rules = [
  {
    Icon: Shield,
    label: "Tránh bẫy Vietlish",
    tip: "Chọn cách nói tự nhiên hơn giữa hai làn.",
    color: "bg-orange-100 text-orange-700",
  },
  {
    Icon: Radio,
    label: "Bắt sóng hội thoại",
    tip: "Đáp đúng trong 4 giây để nhận điểm thưởng.",
    color: "bg-sky-100 text-sky-700",
  },
  {
    Icon: Layers,
    label: "Ghép cụm từ",
    tip: "Chạm hoặc kéo các cụm từ theo đúng thứ tự.",
    color: "bg-violet-100 text-violet-700",
  },
  {
    Icon: Swords,
    label: "Đấu Boss",
    tip: "Đọc to hoặc gõ câu trả lời để hạ Boss.",
    color: "bg-rose-100 text-rose-700",
  },
];

export function RushLobby({
  stats,
  today,
  muted,
  pace,
  topic,
  toggleMute,
  choosePace,
  setTopic,
  startRun,
}: Props) {
  const [boost, setBoost] = useState(false);
  const played = stats.dailyCompletedDate === today;
  const date = today.split("-").reverse().join("/");
  return (
    <div className="rush-lobby space-y-4 sm:space-y-5">
      <header className="rush-hero relative isolate flex items-center overflow-hidden rounded-3xl px-5 py-6 text-white shadow-pop sm:px-9 sm:py-8">
        <div className="rush-landscape" aria-hidden />
        <div className="relative z-10">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-[#ffcf8e]">
            <Gamepad2 className="size-5" /> Sonevo Arcade
          </p>
          <h1 className="rush-title mt-4 w-fit text-white">
            Sona <span>Rush</span>
          </h1>
          <p className="mt-2 max-w-[11rem] text-base font-extrabold leading-tight text-[#f4efff] sm:max-w-none sm:text-xl">
            Đấu trường phản xạ tiếng Anh
          </p>
          <dl className="mt-6 flex items-center gap-5 text-xs font-bold text-[#dbd5ee] sm:gap-8 sm:text-sm">
            <div>
              <dt>Trận đã chơi</dt>
              <dd>
                <Gamepad2 className="text-[#c6acff]" />
                {stats.gamesPlayed.toLocaleString("vi-VN")}
              </dd>
            </div>
            <div>
              <dt>Combo cao nhất</dt>
              <dd>
                <Flame className="text-[#ff9760]" />
                {stats.bestCombo}
              </dd>
            </div>
            <div>
              <dt>Kỷ lục sinh tồn</dt>
              <dd>
                <Trophy className="text-[#ffda77]" />
                {stats.bestEndlessScore.toLocaleString("vi-VN")}
              </dd>
            </div>
          </dl>
        </div>
        <div
          className="rush-pad"
          onMouseEnter={() => setBoost(true)}
          onMouseLeave={() => setBoost(false)}
        >
          <GameCard3DCanvas hovered={boost} className="size-full" />
        </div>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Bật hiệu ứng âm thanh" : "Tắt hiệu ứng âm thanh"}
          aria-pressed={!muted}
          className="absolute right-3 top-3 z-20 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#191334]/65 p-2.5 text-xs font-extrabold backdrop-blur-sm hover:bg-[#40315d] sm:right-5 sm:top-5 sm:px-4"
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          <span className="hidden md:block">{muted ? "Hiệu ứng tắt" : "Hiệu ứng bật"}</span>
        </button>
      </header>

      <section className="rush-pace grid items-center gap-3 rounded-3xl border border-border bg-card p-3.5 shadow-card sm:p-4 xl:grid-cols-[1fr_3fr] xl:gap-5 xl:pl-6">
        <div className="flex items-center justify-between gap-2 xl:block">
          <h2 className="text-base font-black sm:text-lg">Nhịp độ</h2>
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground sm:text-xs">
            <Headphones className="size-3.5 shrink-0" /> Đồng hồ chờ khi nghe câu hỏi
          </p>
        </div>
        <div
          role="group"
          aria-label="Chọn nhịp độ"
          className="grid grid-cols-3 items-stretch gap-1.5 sm:gap-3"
        >
          {RUSH_PACE_ORDER.map((id) => {
            const active = id === pace;
            const Icon = paceIcons[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => choosePace(id)}
                aria-pressed={active}
                className={cn(
                  "relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2.5 font-extrabold transition-colors sm:flex-row sm:justify-start sm:gap-3 sm:px-3 sm:text-left",
                  active
                    ? "border-primary bg-primary-soft text-primary ring-1 ring-primary"
                    : "border-border bg-background/60 text-muted-foreground hover:border-primary/50",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-xl sm:size-10",
                    active ? "bg-primary text-primary-foreground" : "bg-card shadow-xs",
                  )}
                >
                  <Icon className="size-4 sm:size-5" />
                </span>
                <span className="text-[13px] font-black sm:text-[15px]">
                  {RUSH_PACES[id].label}
                  <span className="mt-0.5 hidden text-xs font-bold sm:block">
                    {paceSummary(id)}
                  </span>
                </span>
                {active && (
                  <Check
                    className="absolute right-1.5 top-1.5 size-3 sm:static sm:ml-auto sm:size-4"
                    strokeWidth={3}
                  />
                )}
              </button>
            );
          })}
        </div>
        <p
          aria-live="polite"
          className="text-center text-xs font-bold text-muted-foreground sm:hidden"
        >
          {paceSummary(pace)}
        </p>
      </section>

      <div className="rush-modes grid grid-cols-1 gap-4 md:grid-cols-2 sm:gap-5">
        <article className="rush-mode rush-daily">
          <img alt="" src="/rush/cup.svg" width={200} height={180} />
          <p className="rush-label">
            <CalendarDays /> Thử thách ngày {date}
          </p>
          <h2>Daily Rush</h2>
          <p className="rush-description">
            {DAILY_WAVE_COUNT} màn chung cho mọi người. Đánh bại Boss ở màn cuối để hoàn thành thử
            thách.
          </p>
          <div className="mt-auto flex min-h-11 items-center gap-2 text-sm font-bold">
            {played ? (
              <>
                <Trophy className="size-5" /> Kỷ lục hôm nay ·{" "}
                {(stats.dailyBestScore ?? 0).toLocaleString("vi-VN")} điểm
              </>
            ) : (
              <>
                <span className="flex gap-1" aria-hidden>
                  {Array.from({ length: DAILY_WAVE_COUNT - 1 }, (_, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-3 skew-x-[-15deg] rounded-[2px] bg-orange-400 sm:w-4"
                    />
                  ))}
                </span>
                <Swords className="size-5" />
                <span className="text-xs font-black">Boss 100 HP</span>
              </>
            )}
          </div>
          <button className="rush-launch" type="button" onClick={() => startRun("daily", "all")}>
            <Play className="size-4 fill-current" />
            {played ? "Chơi lại Daily Rush" : "Chơi Daily Rush"}
          </button>
        </article>

        <article className="rush-mode rush-endless">
          <img alt="" src="/rush/rocket.svg" width={200} height={180} />
          <p className="rush-label">
            <InfinityIcon /> Không giới hạn số màn
          </p>
          <h2>Sinh tồn vô tận</h2>
          <p className="rush-description">
            Chọn một chủ đề và giữ chuỗi trả lời đúng. Tốc độ tăng dần, cứ 5 màn gặp một Boss.
          </p>
          <label className="relative mt-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-current/25 bg-card px-3.5 text-sm font-extrabold">
            <Layers className="size-4 shrink-0" />
            <span className="shrink-0 text-xs text-muted-foreground">Chủ đề</span>
            <select
              value={topic}
              aria-label="Chủ đề sinh tồn"
              onChange={(e) => setTopic(e.target.value as RushTopic)}
              className="h-10 min-w-0 flex-1 cursor-pointer appearance-none truncate rounded-lg bg-card pr-5 text-foreground"
            >
              {RUSH_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 size-4" />
          </label>
          <button className="rush-launch" type="button" onClick={() => startRun("endless", topic)}>
            Bắt đầu sinh tồn <ArrowRight className="size-4" />
          </button>
        </article>
      </div>

      <section
        aria-label="Cách chơi"
        className="grid grid-cols-2 gap-x-3 gap-y-5 px-1 pt-2 lg:grid-cols-4 lg:gap-6"
      >
        {rules.map(({ Icon, label, tip, color }) => (
          <div key={label} className="flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", color)}>
              <Icon className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-black">{label}</h3>
              <p className="mt-0.5 text-xs font-semibold leading-relaxed text-muted-foreground">
                {tip}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
