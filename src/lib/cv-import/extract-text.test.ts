import { strToU8, zipSync } from "fflate";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it, vi } from "vitest";
import { extractCvText } from "./extract-text";

vi.mock("server-only", () => ({}));

const LINES = [
  "Amina Jose Macuacua",
  "Telefone: +258 84 123 4567",
  "Licenciatura em Contabilidade, Universidade Eduardo Mondlane",
  "Competencias: Microsoft Excel, comunicacao, gestao de projectos",
];

async function pdfWith(lines: string[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  lines.forEach((l, i) => page.drawText(l, { x: 50, y: 780 - i * 20, size: 12, font }));
  return doc.save();
}

function docxWith(lines: string[]): Uint8Array {
  const body = lines.map((l) => `<w:p><w:r><w:t>${l.replace(/&/g, "&amp;")}</w:t></w:r></w:p>`).join("");
  return zipSync({
    "[Content_Types].xml": strToU8("<Types/>"),
    "word/document.xml": strToU8(`<?xml version="1.0"?><w:document><w:body>${body}</w:body></w:document>`),
  });
}

describe("extractCvText", () => {
  it("reads a PDF with a text layer", async () => {
    const result = await extractCvText(await pdfWith(LINES), "pdf");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.text).toContain("Universidade Eduardo Mondlane");
      expect(result.text).toContain("+258 84 123 4567");
    }
  });

  it("reads a DOCX, one paragraph per line", async () => {
    const result = await extractCvText(docxWith(LINES), "docx");
    expect(result).toEqual({ ok: true, text: expect.stringContaining("Amina Jose Macuacua\nTelefone") });
  });

  it("reports a PDF without enough text as a scan", async () => {
    expect(await extractCvText(await pdfWith(["CV"]), "pdf")).toEqual({ ok: false, reason: "no-text" });
  });

  it("does not try old Word files or images", async () => {
    expect(await extractCvText(new Uint8Array([1, 2, 3]), "doc")).toEqual({ ok: false, reason: "unsupported" });
    expect(await extractCvText(new Uint8Array([1, 2, 3]), "jpeg")).toEqual({ ok: false, reason: "unsupported" });
  });

  it("reports a damaged file as unreadable", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await extractCvText(new Uint8Array([37, 80, 68, 70, 0, 1]), "pdf")).toEqual({ ok: false, reason: "unreadable" });
    expect(await extractCvText(new Uint8Array([80, 75, 3, 4, 9]), "docx")).toEqual({ ok: false, reason: "unreadable" });
    spy.mockRestore();
  });
});
