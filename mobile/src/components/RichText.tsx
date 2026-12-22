import { Fragment, type ReactNode } from "react";
import { StyleSheet, Text, View, type TextStyle } from "react-native";

interface Props {
  text: string;
  color: string;
  codeBg?: string;
  fontSize?: number;
  lineHeight?: number;
}

/**
 * Clean native React Native Markdown renderer for Sona AI replies:
 * renders **bold**, *italic*, `code`, bullet lists, numbered lists, and paragraphs
 * without showing raw markdown asterisks.
 */
export function RichText({ text, color, codeBg = "rgba(0,0,0,0.06)", fontSize = 15, lineHeight = 22 }: Props) {
  const baseStyle: TextStyle = { color, fontSize, lineHeight };
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] ?? "";
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const bullet = /^[-*•]\s+(.*)$/.exec(trimmed);
    const numbered = /^(\d+[.)])\s+(.*)$/.exec(trimmed);
    const heading = /^#{1,6}\s+(.*)$/.exec(trimmed);

    if (bullet) {
      blocks.push(
        <View key={i} style={styles.listRow}>
          <Text style={[baseStyle, styles.bulletDot]}>•</Text>
          <Text style={[baseStyle, { flex: 1 }]}>
            {renderInline(bullet[1]!, baseStyle, codeBg)}
          </Text>
        </View>,
      );
    } else if (numbered) {
      blocks.push(
        <View key={i} style={styles.listRow}>
          <Text style={[baseStyle, styles.numPrefix]}>{numbered[1]}</Text>
          <Text style={[baseStyle, { flex: 1 }]}>
            {renderInline(numbered[2]!, baseStyle, codeBg)}
          </Text>
        </View>,
      );
    } else if (heading) {
      blocks.push(
        <Text key={i} style={[baseStyle, { fontWeight: "800" }]}>
          {renderInline(heading[1]!, { ...baseStyle, fontWeight: "800" }, codeBg)}
        </Text>,
      );
    } else {
      blocks.push(
        <Text key={i} style={baseStyle}>
          {renderInline(trimmed, baseStyle, codeBg)}
        </Text>,
      );
    }
  }

  return <View style={styles.container}>{blocks}</View>;
}

function renderInline(s: string, base: TextStyle, codeBg: string): ReactNode {
  const parts = s.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g);
  return parts.map((p, idx) => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
      return (
        <Text key={idx} style={[base, { fontWeight: "800" }]}>
          {p.slice(2, -2)}
        </Text>
      );
    }
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
      return (
        <Text
          key={idx}
          style={[
            base,
            {
              fontFamily: "Menlo",
              fontSize: Math.max(12, (base.fontSize ?? 15) - 1),
              backgroundColor: codeBg,
            },
          ]}
        >
          {" "}
          {p.slice(1, -1)}{" "}
        </Text>
      );
    }
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) {
      return (
        <Text key={idx} style={[base, { fontStyle: "italic" }]}>
          {p.slice(1, -1)}
        </Text>
      );
    }
    return <Fragment key={idx}>{p}</Fragment>;
  });
}

/**
 * Extract ONLY natural English phrases/sentences worth pronouncing with an en-US voice.
 * Prevents the English TTS engine from garbling Vietnamese explanation lines.
 */
const VIETNAMESE_CHAR = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

export function speakableEnglish(text: string): string {
  const bold = [...text.matchAll(/\*\*([^*]+)\*\*/g)]
    .map((m) => m[1]!.trim())
    .filter(
      (chunk) =>
        chunk.length > 1 &&
        !VIETNAMESE_CHAR.test(chunk) &&
        /[a-z]{2,}/i.test(chunk) &&
        !/:$/.test(chunk),
    );

  // Prefer full sentences (2+ words) over single isolated words when both exist.
  const sentences = bold.filter((c) => c.split(/\s+/).length >= 2);
  if (sentences.length > 0) return sentences.join(" ");
  if (bold.length > 0) return bold.join(" ");

  // Fallback for plain unbolded English lines (e.g. mission opener).
  const enLines = text
    .split("\n")
    .map((l) => l.replace(/^[•\-*]\s*/, "").replace(/[*_`#]/g, "").trim())
    .filter((l) => l.length > 3 && !VIETNAMESE_CHAR.test(l) && /[a-z]{2,}/i.test(l));
  return enLines.join(" ");
}

const styles = StyleSheet.create({
  container: { gap: 7 },
  listRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  bulletDot: { fontWeight: "800", width: 12 },
  numPrefix: { fontWeight: "700", minWidth: 20 },
});
