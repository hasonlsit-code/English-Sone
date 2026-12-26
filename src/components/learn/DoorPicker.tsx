import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { DOORS } from "./doors";
import { StartFinderDialog } from "./StartFinderDialog";

/** The four ways in. The beginner's one is bigger, because most newcomers need it. */
export function DoorPicker() {
  return (
    <ul className="grid gap-3 lg:grid-cols-[1.12fr_1fr] lg:grid-rows-3 lg:gap-4">
      {DOORS.map((d, i) => {
        const big = i === 0;
        return (
          <li key={d.id} className={cn("min-w-0", big && "lg:row-span-3")}>
            <StartFinderDialog path={d.id}>
              <button
                type="button"
                className={cn(
                  "group flex h-full w-full overflow-hidden rounded-3xl border-2 bg-card text-left transition-colors hover:border-primary focus-visible:border-primary",
                  big ? "flex-col border-primary/35" : "items-stretch border-border",
                )}
              >
                {big ? (
                  <img
                    src={`/study/places/${d.art}/scene.webp`}
                    alt=""
                    width={1600}
                    height={900}
                    className="h-36 w-full object-cover object-[100%_78%] sm:h-52 lg:h-auto lg:min-h-0 lg:flex-1"
                  />
                ) : (
                  <img
                    src={`/study/places/${d.art}/thumb.webp`}
                    alt=""
                    width={360}
                    height={450}
                    loading="lazy"
                    className="w-24 shrink-0 object-cover object-[50%_70%] sm:w-32"
                  />
                )}
                <span
                  className={cn(
                    "block min-w-0 flex-1",
                    big ? "p-5 sm:p-6 lg:flex-none" : "self-center p-4 sm:p-5",
                  )}
                >
                  <span
                    className={cn(
                      "block leading-tight font-black text-balance",
                      big ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl",
                    )}
                  >
                    {d.door}
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 block leading-snug text-muted-foreground",
                      big ? "text-base sm:text-lg" : "text-[15px]",
                    )}
                  >
                    {d.who}
                  </span>
                  <span
                    className={cn(
                      "mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-3",
                      big && "mt-4",
                    )}
                  >
                    <span className="text-[15px] leading-snug font-bold">
                      {d.first} · {d.size}
                    </span>
                    {big && (
                      <span className="inline-flex h-12 items-center gap-2 rounded-full bg-sona px-6 text-base font-extrabold text-ink group-hover:bg-[#ff9355] max-sm:w-full max-sm:justify-center">
                        Bắt đầu từ đây <ArrowRight className="size-5" />
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </StartFinderDialog>
          </li>
        );
      })}
    </ul>
  );
}
