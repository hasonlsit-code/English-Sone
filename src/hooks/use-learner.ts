import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { useWordProgress } from "@/lib/progress";
import { isMastered, saigonToday, type ProgressMap } from "@/lib/srs";
import { LEVELS, vocabQuery, type Level } from "@/lib/vocab";

/** Vocabulary + the signed-in learner's word progress, with handy derived counts. */
export function useLearner() {
  const vocab = useQuery(vocabQuery);
  const progressQ = useWordProgress();
  const progress: ProgressMap = progressQ.data ?? {};
  const today = saigonToday();

  const derived = useMemo(() => {
    const masteredByLevel: Record<Level, number> = { A1: 0, A2: 0, B1: 0, B2: 0 };
    let due = 0;
    let mastered = 0;
    if (vocab.data) {
      for (const w of vocab.data.words) {
        const p = progress[w.id];
        if (isMastered(p)) {
          masteredByLevel[w.lv]++;
          mastered++;
        }
        if (p && p.next_review <= today) due++;
      }
    }
    return { masteredByLevel, due, mastered };
  }, [vocab.data, progress, today]);

  return {
    vocab: vocab.data,
    progress,
    today,
    loading: vocab.isLoading || progressQ.isLoading,
    error: vocab.error ?? progressQ.error,
    levels: LEVELS,
    ...derived,
  };
}
