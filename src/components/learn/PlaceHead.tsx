import type { ReactElement } from "react";
import { Slot } from "@radix-ui/react-slot";

import type { Track } from "@/data/curriculum";
import { cn } from "@/lib/utils";
import { HearButton } from "./HearButton";
import { PLACE_LINES } from "./place-lines";

interface Props {
  track: Track;
  /** The link behind the main button, or nothing when the course is finished. */
  action: ReactElement | null;
}

/** The top of a course page: the place from the landing story, held still. Styles in place-head.css. */
export function PlaceHead({ track, action }: Props) {
  const { id, title, subtitle } = track;
  const { line, vi } = PLACE_LINES[id]!;
  const art = `/study/places/${id}`;
  return (
    <div className="place-head-box">
      <header className={cn("place-head", id, id === "banking" && "flip")}>
        <div className="place-pic" aria-hidden="true">
          <div className="place-shot">
            {/* CSS shows one of the two. Lazy, so the hidden one is never downloaded. */}
            <img loading="lazy" className="wide-img" src={`${art}/scene.webp`} alt="" />
            <img loading="lazy" className="tall-img" src={`${art}/tall.webp`} alt="" />
            {id === "travel" && (
              <div className="sign">
                <span>London</span>
                <span>Gate 12</span>
              </div>
            )}
          </div>
        </div>
        <div className="place-copy">
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <div className="device">
            {id === "tech" && (
              <span className="flag" lang="en">
                Blocked
              </span>
            )}
            <p className="say" lang="en">
              {line.split("*").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}
            </p>
            <p className="vi">{vi}</p>
            {id === "health" && (
              <ol className="ticks" aria-hidden="true">
                {Array.from({ length: 10 }, (_, i) => (
                  <li key={i}>{i + 1}</li>
                ))}
              </ol>
            )}
          </div>
          <div className="do">
            {action && <Slot className="cta brand-cta">{action}</Slot>}
            <HearButton line={line.replaceAll("*", "")} />
          </div>
        </div>
      </header>
    </div>
  );
}
