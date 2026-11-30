import "server-only";
import { strFromU8, unzipSync } from "fflate";
import { extractText, getDocumentProxy } from "unpdf";

export type ExtractResult =
  | { ok: true; text: string }
  | { ok: false; reason: "unsupported" | "no-text" | "unreadable" };

/** Below this many letters a PDF is almost certainly a scan or a photo. */
const MIN_LETTERS = 80;
/** Keep the parser's input bounded; a CV never needs more. */
const MAX_CHARS = 60_000;

const letters = (s: string) => (s.match(/\p{L}/gu) ?? []).length;

/** Text of a DOCX file: paragraphs from word/document.xml, one per line. */
function docxText(bytes: Uint8Array): string {
  const files = unzipSync(bytes, { filter: (f) => f.name === "word/document.xml" });
  const xml = files["word/document.xml"];
  if (!xml) return "";
  return strFromU8(xml)
    .replace(/<w:tab\/>/g, " ")
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/**
 * Plain text of a CV, read on Handson's own server. PDF (with a text layer)
 * and DOCX are supported; old .doc files, images and scanned PDFs are not.
 * Nothing is sent to any outside service.
 */
export async function extractCvText(bytes: Uint8Array, format: string): Promise<ExtractResult> {
  if (format !== "pdf" && format !== "docx") return { ok: false, reason: "unsupported" };
  try {
    let text: string;
    if (format === "pdf") {
      const pdf = await getDocumentProxy(bytes);
      const result = await extractText(pdf, { mergePages: true });
      text = Array.isArray(result.text) ? result.text.join("\n") : result.text;
    } else {
      text = docxText(bytes);
    }
    text = text.replace(/\r/g, "").replace(/[ \t ]+/g, " ").slice(0, MAX_CHARS);
    if (letters(text) < MIN_LETTERS) return { ok: false, reason: "no-text" };
    return { ok: true, text };
  } catch (e) {
    console.error("cv text extraction failed", format, e instanceof Error ? e.message : e);
    return { ok: false, reason: "unreadable" };
  }
}
