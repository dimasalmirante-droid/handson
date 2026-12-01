import { writeFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { certificateDate, certificateFileName, renderCertificatePdf } from "./pdf";

const sample = {
  code: "HS-2026-000123",
  recipientName: "Amina José Macuácua",
  courseTitle: "Preparação para o Trabalho",
  courseDetail: "6 módulos · cerca de 4 horas · inclui Inteligência Artificial no Contexto Profissional",
  issuedAt: new Date("2026-12-01T20:30:00Z"),
  verifyUrl: "https://app.handson.cloud/certificados/HS-2026-000123",
  verifyLabel: "app.handson.cloud/certificados",
};

describe("certificate PDF", () => {
  it("renders one A4 landscape page", async () => {
    const bytes = await renderCertificatePdf(sample);
    if (process.env.CERT_PREVIEW) writeFileSync(process.env.CERT_PREVIEW, bytes);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(1);
    const { width, height } = doc.getPage(0).getSize();
    expect(Math.round(width)).toBe(842);
    expect(Math.round(height)).toBe(595);
    expect(doc.getTitle()).toBe("Certificado HS-2026-000123 – Amina José Macuácua");
  });

  it("keeps very long names on the page", async () => {
    const bytes = await renderCertificatePdf({ ...sample, recipientName: "Maria da Conceição Fernandes dos Santos Mabunda Nhantumbo Cossa" });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });

  it("writes the date in Portuguese, in Maputo time", () => {
    expect(certificateDate(new Date("2026-12-31T23:30:00Z"))).toBe("1 de Janeiro de 2027");
  });

  it("names the file after the code only", () => {
    expect(certificateFileName("HS-2026-000123")).toBe("Certificado_HS-2026-000123.pdf");
  });
});
