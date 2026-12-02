import { describe, expect, it } from "vitest";
import { parseBlocks, quoteText } from "@/components/learning/lesson-body";
import { hasSections, SECTION_TEMPLATE, splitSections } from "../sections";
import { canComplete, markPlayed, mergeWatched, watchedPercent, watchedSeconds } from "../viewing";

describe("video lesson sections", () => {
  const body = `Introdução opcional.

## Pontos-chave
- Um
- Dois

## Para usar
> Actue como recrutador.

## A Ideia a Reter
Um bom CV prova.

## Lição completa
### Quarenta e sete CV
Texto integral.`;

  it("splits the template headings, ignoring case and accents", () => {
    expect(splitSections(body)).toEqual({
      keyPoints: "- Um\n- Dois",
      toUse: "> Actue como recrutador.",
      idea: "Um bom CV prova.",
      full: "Introdução opcional.\n\n### Quarenta e sete CV\nTexto integral.",
    });
    expect(hasSections(splitSections(body), body)).toBe(true);
  });

  it("treats text without template headings as the full lesson", () => {
    const plain = "### Uma secção\nTexto sem modelo.";
    const s = splitSections(plain);
    expect(s).toEqual({ keyPoints: null, toUse: null, idea: null, full: plain });
    expect(hasSections(s, plain)).toBe(false);
  });

  it("offers a template whose headings are all recognised", () => {
    const filled = SECTION_TEMPLATE.replace("## A ideia a reter\n", "## A ideia a reter\nFrase.\n") + "Texto";
    expect(Object.values(splitSections(filled)).every((v) => v !== null)).toBe(true);
  });
});

describe("lesson text", () => {
  it("reads quotes and tables", () => {
    const blocks = parseBlocks("> Linha 1\n> Linha 2\n\n| A | B |\n| --- | --- |\n| 1 | 2 |");
    expect(blocks).toEqual([
      { kind: "q", lines: ["Linha 1", "Linha 2"] },
      { kind: "table", lines: ["| A | B |", "| --- | --- |", "| 1 | 2 |"] },
    ]);
    expect(quoteText(["Actue como **recrutador** de *sector*."])).toBe("Actue como recrutador de sector.");
  });
});

describe("video viewing", () => {
  it("counts only normal forward playback", () => {
    let w = "";
    w = markPlayed(w, 0, 1, 10);
    w = markPlayed(w, 1, 2.1, 10);
    w = markPlayed(w, 2.1, 8, 10); // a jump forward
    expect(w).toBe("1110000000");
    w = markPlayed(w, 8, 9, 10);
    expect(watchedSeconds(w)).toBe(4);
  });

  it("merges sessions and applies the 90% rule", () => {
    const first = "1".repeat(50) + "0".repeat(50);
    const second = "0".repeat(50) + "1".repeat(39) + "0".repeat(11);
    const merged = mergeWatched(first, second, 100);
    expect(watchedPercent(merged, 100)).toBe(89);
    expect(canComplete(merged, 100)).toBe(false);
    expect(canComplete(mergeWatched(merged, "0".repeat(89) + "1", 100), 100)).toBe(true);
  });
});
