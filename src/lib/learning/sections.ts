/**
 * Video lesson text, split by the template headings the admin editor inserts:
 *
 *   ## Pontos-chave · ## Para usar · ## A ideia a reter · ## Lição completa
 *
 * Headings are optional and matched without case or accents. Text before the
 * first template heading, and any text with no template headings at all, is
 * treated as the full lesson.
 */

export type LessonSections = {
  keyPoints: string | null;
  toUse: string | null;
  idea: string | null;
  full: string | null;
};

export const SECTION_TEMPLATE = `## Pontos-chave
-
-
-

## Para usar
> Instrução ou modelo para copiar

## A ideia a reter


## Lição completa
`;

const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

const KEYS: Record<string, keyof LessonSections> = {
  "pontos-chave": "keyPoints",
  "pontos chave": "keyPoints",
  "para usar": "toUse",
  "a ideia a reter": "idea",
  "ideia a reter": "idea",
  "licao completa": "full",
};

export function splitSections(body: string | null | undefined): LessonSections {
  const out: LessonSections = { keyPoints: null, toUse: null, idea: null, full: null };
  if (!body?.trim()) return out;
  const parts: Record<keyof LessonSections, string[]> = { keyPoints: [], toUse: [], idea: [], full: [] };
  let current: keyof LessonSections = "full";
  for (const line of body.replace(/\r\n/g, "\n").split("\n")) {
    const h = /^##\s+(.+?)\s*$/.exec(line);
    const key = h ? KEYS[norm(h[1])] : undefined;
    if (key) {
      current = key;
      continue;
    }
    parts[current].push(line);
  }
  for (const k of Object.keys(parts) as (keyof LessonSections)[]) {
    const text = parts[k].join("\n").trim();
    out[k] = text || null;
  }
  return out;
}

/** True when the text uses at least one template heading. */
export function hasSections(s: LessonSections, body: string | null | undefined): boolean {
  return Boolean(s.keyPoints || s.toUse || s.idea) || /^##\s+li[cç][aã]o completa\s*$/im.test(body ?? "");
}
