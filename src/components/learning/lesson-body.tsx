import type { ReactNode } from "react";
import { CopyQuote } from "@/components/learning/copy-quote";

/**
 * Renders the small Markdown subset used in lesson text: paragraphs, "#"
 * headings, "- " bullet lists, "1. " numbered lists, "> " quotes, "|" tables,
 * **bold** and *italic*. Everything becomes React text nodes, so lesson
 * content can never inject HTML.
 */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

export type Block = { kind: "p" | "h" | "ul" | "ol" | "q" | "table"; lines: string[] };

const cells = (row: string) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isDivider = (row: string) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(row.trim());

export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of source.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    const last = blocks[blocks.length - 1];
    if (!line.trim()) {
      blocks.push({ kind: "p", lines: [] });
      continue;
    }
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    const quote = /^\s*>\s?(.*)$/.exec(line);
    const row = /^\s*\|.*\|\s*$/.test(line);
    if (heading) blocks.push({ kind: "h", lines: [heading[1]] });
    else if (quote) {
      if (last?.kind === "q") last.lines.push(quote[1]);
      else blocks.push({ kind: "q", lines: [quote[1]] });
    } else if (row) {
      if (last?.kind === "table") last.lines.push(line.trim());
      else blocks.push({ kind: "table", lines: [line.trim()] });
    } else if (bullet) {
      if (last?.kind === "ul") last.lines.push(bullet[1]);
      else blocks.push({ kind: "ul", lines: [bullet[1]] });
    } else if (numbered) {
      if (last?.kind === "ol") last.lines.push(numbered[1]);
      else blocks.push({ kind: "ol", lines: [numbered[1]] });
    } else if (last?.kind === "p" && last.lines.length) last.lines.push(line.trim());
    else blocks.push({ kind: "p", lines: [line.trim()] });
  }
  return blocks.filter((b) => b.lines.length > 0);
}

/** Plain text of a quote, for copying: markup removed, lines kept. */
export function quoteText(lines: string[]): string {
  return lines.join("\n").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*\s][^*]*)\*/g, "$1").trim();
}

function Table({ lines }: { lines: string[] }) {
  const rows = lines.filter((l) => !isDivider(l)).map(cells);
  const hasHeader = lines.length > 1 && isDivider(lines[1]);
  const head = hasHeader ? rows[0] : null;
  const body = hasHeader ? rows.slice(1) : rows;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[15px]">
        {head && (
          <thead>
            <tr>{head.map((c, i) => <th key={i} className="border-b border-line px-3 py-2 font-semibold">{inline(c)}</th>)}</tr>
          </thead>
        )}
        <tbody>
          {body.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className="border-b border-line px-3 py-2 align-top">{inline(c)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** `copyQuotes` adds a "Copy" button to each quote (used for AI instructions and templates). */
export function LessonBody({ source, copyQuotes = false }: { source: string; copyQuotes?: boolean }) {
  return (
    <div className="flex flex-col gap-4 text-[16px] leading-relaxed">
      {parseBlocks(source).map((b, i) => {
        if (b.kind === "h") return <h3 key={i} className="mt-2 text-lg">{inline(b.lines[0])}</h3>;
        if (b.kind === "ul")
          return (
            <ul key={i} className="ml-5 list-disc space-y-1.5">
              {b.lines.map((l, j) => <li key={j}>{inline(l)}</li>)}
            </ul>
          );
        if (b.kind === "ol")
          return (
            <ol key={i} className="ml-5 list-decimal space-y-1.5">
              {b.lines.map((l, j) => <li key={j}>{inline(l)}</li>)}
            </ol>
          );
        if (b.kind === "q")
          return (
            <blockquote key={i} className="rounded-[var(--radius-md)] border-l-4 border-indigo bg-surface px-4 py-3">
              <div className="flex flex-col gap-2">{b.lines.filter(Boolean).map((l, j) => <p key={j}>{inline(l)}</p>)}</div>
              {copyQuotes && <CopyQuote text={quoteText(b.lines)} />}
            </blockquote>
          );
        if (b.kind === "table") return <Table key={i} lines={b.lines} />;
        return <p key={i}>{inline(b.lines.join(" "))}</p>;
      })}
    </div>
  );
}
