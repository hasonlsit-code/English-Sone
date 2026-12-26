import { useEffect, useLayoutEffect, useRef, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";

import { HearButton } from "@/components/learn/HearButton";
import { getTrack, trackLessons } from "@/data/curriculum";
import { FIELD_TRACK_IDS } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { watchStory } from "@/lib/visitors";
import { DAY, STORY, type StoryPlace } from "./story";
import { runStory } from "./story-driver";

/** The night garden's windows, by way in and in learning order. */
const WINDOWS = [
  { title: "Mới bắt đầu", ids: ["core", "pronunciation"] },
  { title: "Nói sâu hơn, luyện IELTS", ids: ["ielts"] },
  { title: "Công việc và chuyến đi", ids: FIELD_TRACK_IDS },
];
const art = (path: string) => `/study/places/${path}.webp`;

/**
 * One day, six places: Milo speaks only English, and every place he visits is a course.
 *
 * The markup is the whole story at rest. story.css stages it when motion is welcome, and the driver
 * then writes straight to the nodes, so nothing here may set the styles or classes it owns
 * (`is-off`, `is-next`, `is-done`, `aria-current`).
 */
export function StoryScroll() {
  const root = useRef<HTMLElement>(null);
  // Before paint: coming back from a course must land on the right place at once.
  useLayoutEffect(() => runStory(root.current!), []);
  useEffect(() => watchStory(root.current!), []);

  return (
    <section ref={root} className="story" aria-labelledby="story-title">
      <Passing />
      <DayLine />
      <div className="place leave" data-place="vuon">
        <Stop id="vuon" />
        <div className="place-view">
          <div className="art" />
          <div className="open">
            <h2 id="story-title" tabIndex={-1}>
              Một ngày Milo chỉ nói tiếng Anh
            </h2>
            <p>
              Cậu rời khu vườn khi trời vừa sáng. Kiki, Mochi và Bơ sẽ thay nhau đóng vai những
              người cậu gặp trên đường.
            </p>
            <a href="#noi-ve" onClick={jump}>
              Xem ngay cả 10 khóa
            </a>
          </div>
        </div>
      </div>
      {STORY.map((place) => (
        <Place key={place.id} place={place} />
      ))}
      <div className="home" data-place="ve">
        <Stop id="ve" />
        <h3 tabIndex={-1}>Còn bạn, mai cần nói ở đâu?</h3>
        <p>
          Mỗi ô cửa sáng đèn là một khóa. Đi từ trái sang, hoặc vào thẳng nơi bạn sắp phải mở lời.
        </p>
        <div className="ways">
          {WINDOWS.map(({ title, ids }) => (
            <div key={title} className="ways-in">
              <h4>{title}</h4>
              <ul className="windows">
                {ids.map((id) => (
                  <Window key={id} id={id} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Window({ id }: { id: string }) {
  const track = getTrack(id)!;
  return (
    <li>
      <Link to="/learn/$trackId" params={{ trackId: id }}>
        <span className="pane">
          <img loading="lazy" src={art(`${id}/thumb`)} alt="" />
        </span>
        <b>{track.title}</b>
        <small>{trackLessons(track).length} bài</small>
      </Link>
    </li>
  );
}

const Stop = ({ id }: { id: string }) => <span className="stop" id={`noi-${id}`} />;

/**
 * Goes to a place without leaving its hash in the address bar: with one there, the router sends
 * Back to that place instead of to where the reader was. The links still work without scripts.
 */
function jump(e: MouseEvent<HTMLAnchorElement>) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const stop = document.getElementById(e.currentTarget.hash.slice(1));
  if (!stop) return;
  e.preventDefault();
  // The next Tab continues from the place, and a screen reader hears where it is.
  stop.parentElement?.querySelector<HTMLElement>("h2, h3")?.focus({ preventScroll: true });
  stop.scrollIntoView();
}

function DayLine() {
  return (
    <nav className="way" aria-label="Các nơi trong câu chuyện">
      <div className="rail" />
      <ol>
        {DAY.map(({ id, label }) => (
          <li key={id}>
            {/* On phones only the current label is drawn, so the name cannot depend on the text. */}
            <a href={`#noi-${id}`} aria-label={label} onClick={jump}>
              {label}
            </a>
          </li>
        ))}
      </ol>
      <div className="orb" aria-hidden="true">
        <i />
        <i />
      </div>
    </nav>
  );
}

/** What passes in front of the lens at each change of place. */
function Passing() {
  return (
    <div className="passing" aria-hidden="true">
      <PassingThing name="bus" />
      <CloudBank name="clouds" sky="day" />
      <PassingThing name="jet" />
      <PassingThing name="doorL" className="door" file="lift" />
      <PassingThing name="doorR" className="door r" file="lift" />
      <PassingThing name="curtain" />
      <PassingThing name="umbrella" />
      <CloudBank name="night" sky="night" />
    </div>
  );
}

function PassingThing({
  name,
  className = name,
  file = name,
}: {
  name: string;
  className?: string;
  file?: string;
}) {
  return (
    <div className={cn("pass", className)} data-pass={name}>
      <img loading="lazy" src={art(`passing/${file}`)} alt="" />
    </div>
  );
}

function CloudBank({ name, sky }: { name: string; sky: "day" | "night" }) {
  // Width and height reserve the shape: the driver measures the bank before the strip has loaded.
  const strip = {
    loading: "lazy",
    src: art(`passing/clouds-${sky}`),
    width: 1600,
    height: 560,
    alt: "",
  } as const;
  return (
    <div className={cn("pass clouds", sky)} data-pass={name}>
      <img {...strip} className="top" />
      <div className="mid">
        <img {...strip} />
        <img {...strip} />
        <img {...strip} />
      </div>
      <img {...strip} className="end" />
    </div>
  );
}

function Place({ place }: { place: StoryPlace }) {
  const { id, title, text, line, action } = place;
  const ticket = id === "fnb";
  return (
    <article className={`place p-${id}`} data-place={id} aria-labelledby={`t-${id}`}>
      <Stop id={id} />
      <div className="place-view">
        <Picture id={id} />
        <div className={cn("copy", ticket && "with-ticket")}>
          <h3 id={`t-${id}`} tabIndex={-1}>
            {title}
          </h3>
          <p>{text}</p>
          {/* Over the wide picture the bubbles are lifted out of the flow, so they come last. */}
          {id !== "office" && !ticket && <Device place={place} />}
          <div className="do">
            <Link to="/learn/$trackId" params={{ trackId: id }} className="cta brand-cta">
              {action}
            </Link>
            <HearButton line={line} />
          </div>
          {id === "office" && <Device place={place} />}
        </div>
        {ticket && <Device place={place} />}
      </div>
    </article>
  );
}

/** Three layers for the wide camera move, one flat picture for the upright layout. CSS shows one. */
function Picture({ id }: { id: StoryPlace["id"] }) {
  const sign = id === "travel" && (
    <div className="sign">
      <span>London</span>
      <span>Gate 12</span>
    </div>
  );
  return (
    <>
      <div className="shot" aria-hidden="true">
        <div className="layer" data-l="back">
          <img loading="lazy" src={art(`${id}/back`)} alt="" />
          {id === "fnb" && <div className="rain" />}
        </div>
        <div className="layer" data-l="cast">
          <img loading="lazy" src={art(`${id}/cast`)} alt="" />
          {sign}
        </div>
        <div className="layer" data-l="front">
          <img loading="lazy" src={art(`${id}/front`)} alt="" />
        </div>
      </div>
      <div className="tall" aria-hidden="true">
        <div className="tall-shot">
          <img loading="lazy" src={art(`${id}/tall`)} alt="" />
          {sign}
        </div>
      </div>
    </>
  );
}

/** The object that carries the English line, a different one in every place. */
function Device({ place: { id, line, vi } }: { place: StoryPlace }) {
  switch (id) {
    case "travel":
      return (
        <div className="board">
          <p className="say" lang="en">
            <span className="sr-only">{line}</span>
            <SplitBoard line={line} />
          </p>
          <p className="vi">{vi}</p>
        </div>
      );
    case "banking":
      return (
        <div className="form">
          <p className="say" lang="en">
            {line}
          </p>
          <p className="vi">{vi}</p>
          <div className="sign-row">
            <span lang="en">Please sign here.</span>
            <div className="ink" data-ink aria-hidden="true">
              {/* "Milo", signed by hand */}
              <svg viewBox="0 0 190 66">
                <path d="M10 50C16 34 24 14 29 13c5 0 1 24 4 25 4 1 14-24 20-24 5 1-5 32 1 34 6 1 12-14 16-17-3 7-6 16-1 17 6 0 16-30 18-37 2-6-4-6-6 2-3 12-5 33 1 34 6 0 13-15 20-16 8 0 5 16-3 16-9 0-7-15 2-16 9 0 13 8 24 3 14-7 30-9 52-6M76 22l1-2" />
              </svg>
            </div>
          </div>
        </div>
      );
    case "office":
      return (
        <div className="talk" data-talk>
          <p className="ask" lang="en">
            So, how should we promote the new product?
          </p>
          <p className="milo">
            <b lang="en">{line}</b>
            <span>{vi}</span>
          </p>
          <p className="yes" lang="en">
            Of course.
          </p>
        </div>
      );
    case "health":
      return (
        <div className="scale">
          <p className="say" lang="en">
            {line}
          </p>
          <p className="vi">{vi}</p>
          <ol className="ticks" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <li key={i}>{i + 1}</li>
            ))}
            <li className="mark" data-mark />
          </ol>
          <p className="answer">
            <b lang="en">Around a six.</b> Cỡ khoảng sáu.
          </p>
        </div>
      );
    case "fnb":
      return (
        <div className="ticket">
          <div className="slip" data-slip>
            <p className="say" lang="en">
              {line}
            </p>
            <p className="vi">{vi}</p>
            <ul lang="en">
              <li>Iced latte, less sugar</li>
              <li>Steak sandwich, medium-rare</li>
              <li>For here</li>
            </ul>
          </div>
        </div>
      );
  }
}

/** The departure board: letters that flip down one by one. Words stay whole when the line wraps. */
function SplitBoard({ line }: { line: string }) {
  return (
    <span aria-hidden="true" data-flap>
      {line.split(" ").map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="flap">
            {[...word].map((letter, i) => (
              <i key={i}>{letter}</i>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
