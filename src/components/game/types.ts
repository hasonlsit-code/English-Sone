import type { Answer } from "@/lib/srs";
import type { Word } from "@/lib/vocab";

export interface GameProps {
  words: Word[];
  pool: Word[];
  onDone: (answers: Answer[]) => void;
}
