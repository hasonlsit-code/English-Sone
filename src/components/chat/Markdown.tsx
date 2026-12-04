import { Fragment, type ReactNode } from "react";

/** Tiny, safe markdown for tutor replies: paragraphs, bullet/numbered lists, **bold**, *italic*, `code`. */
export function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(
      <Tag
        key={blocks.length}
        className={list.ordered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}
      >
        {list.items.map((it, i) => (
          <li key={i}>{inline(it)}</li>
        ))}
      </Tag>,
    );
    list = null;
  };

  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const num = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || num) {
      const ordered = !!num;
      if (list && list.ordered !== ordered) flush();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? num)![1]!);
      continue;
    }
    flush();
    if (!line.trim()) continue;
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    blocks.push(
      <p key={blocks.length} className={heading ? "font-extrabold" : undefined}>
        {inline(heading ? heading[1]! : line)}
      </p>,
    );
  }
  flush();
  return <div className="space-y-2 break-words">{blocks}</div>;
}

function inline(s: string): ReactNode {
  const parts = s.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4)
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2)
      return (
        <code key={i} className="rounded bg-black/5 px-1 py-0.5 text-[0.9em]">
          {p.slice(1, -1)}
        </code>
      );
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2)
      return <em key={i}>{p.slice(1, -1)}</em>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

/** English sentences worth reading aloud: bold fragments that look English. */
export function speakableText(text: string): string {
  const bold = [...text.matchAll(/\*\*([^*]+)\*\*/g)]
    .map((m) => m[1]!)
    .filter((t) => /^[\x20-\x7E’‘“”]+$/.test(t) && /[a-z]{2,}/i.test(t) && !/[:]$/.test(t));
  const pick = bold.filter((t) => t.split(/\s+/).length >= 2);
  return (pick.length ? pick : bold).join(" ");
}
