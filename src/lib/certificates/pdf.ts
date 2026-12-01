import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import { sanitise, wrap } from "@/lib/cv/pdf";
import { SIGNATORY, SIGNATURE_PNG_BASE64 } from "./signature";

/**
 * Certificate of completion, A4 landscape, Handson design "option 1": white
 * page, indigo frame, centred text, signature bottom left, date centre, QR code
 * and verification address bottom right. Built-in Helvetica only.
 */

export type CertificateData = {
  code: string;
  recipientName: string;
  courseTitle: string;
  /** Short paragraph under the course title (up to three lines), or a line such as "6 módulos · cerca de 4 horas". */
  courseDetail: string | null;
  issuedAt: Date;
  /** Full verification URL, encoded in the QR code. */
  verifyUrl: string;
  /** Shown under the QR code, e.g. "app.handson.cloud/certificados". */
  verifyLabel: string;
};

const PAGE: [number, number] = [841.89, 595.28];
const INK = rgb(0x16 / 255, 0x13 / 255, 0x1f / 255);
const MUTED = rgb(0x5b / 255, 0x57 / 255, 0x66 / 255);
const INDIGO = rgb(0x3a / 255, 0x2b / 255, 0xd6 / 255);
const LIME = rgb(0xd4 / 255, 0xf2 / 255, 0x5a / 255);
const WHITE = rgb(1, 1, 1);

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** "1 de Dezembro de 2026", in Maputo time. */
export function certificateDate(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Maputo", day: "numeric", month: "numeric", year: "numeric" }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return `${get("day")} de ${MONTHS[get("month") - 1]} de ${get("year")}`;
}

/** Largest size up to `max` at which the text fits the width. */
function fit(text: string, font: PDFFont, max: number, width: number, min = 14): number {
  let size = max;
  while (size > min && font.widthOfTextAtSize(text, size) > width) size -= 1;
  return size;
}

function centred(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = INK, spacing = 0) {
  const t = sanitise(text, font);
  const width = font.widthOfTextAtSize(t, size) + spacing * Math.max(t.length - 1, 0);
  if (!spacing) {
    page.drawText(t, { x: (PAGE[0] - width) / 2, y, size, font, color });
    return;
  }
  let x = (PAGE[0] - width) / 2;
  for (const ch of t) {
    page.drawText(ch, { x, y, size, font, color });
    x += font.widthOfTextAtSize(ch, size) + spacing;
  }
}

function drawQr(page: PDFPage, text: string, x: number, y: number, size: number) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const quiet = 2;
  const cell = size / (n + quiet * 2);
  page.drawRectangle({ x, y, width: size, height: size, color: WHITE });
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c)) {
        page.drawRectangle({ x: x + (c + quiet) * cell, y: y + size - (r + quiet + 1) * cell, width: cell, height: cell, color: INK });
      }
    }
  }
}

export async function renderCertificatePdf(data: CertificateData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const signature = await doc.embedPng(Buffer.from(SIGNATURE_PNG_BASE64, "base64"));

  doc.setTitle(`Certificado ${data.code} – ${sanitise(data.recipientName, regular)}`);
  doc.setAuthor("Handson");
  doc.setSubject(sanitise(data.courseTitle, regular));
  doc.setCreator("Handson");

  const page = doc.addPage(PAGE);
  const [W, H] = PAGE;

  // Frame.
  page.drawRectangle({ x: 24, y: 24, width: W - 48, height: H - 48, borderColor: INDIGO, borderWidth: 3 });
  page.drawRectangle({ x: 32, y: 32, width: W - 64, height: H - 64, borderColor: INDIGO, borderWidth: 0.6, opacity: 0, borderOpacity: 0.35 });

  // Header: wordmark and number.
  const wordmark = "handson";
  page.drawText(wordmark, { x: 64, y: H - 86, size: 30, font: bold, color: INK });
  page.drawText(".", { x: 64 + bold.widthOfTextAtSize(wordmark, 30), y: H - 86, size: 30, font: bold, color: INDIGO });
  const number = `N.º ${data.code}`;
  page.drawText(number, { x: W - 64 - regular.widthOfTextAtSize(number, 11), y: H - 80, size: 11, font: regular, color: MUTED });

  // Body.
  centred(page, "CERTIFICADO DE CONCLUSÃO", H - 168, bold, 15, INDIGO, 2.2);
  page.drawRectangle({ x: W / 2 - 28, y: H - 184, width: 56, height: 3.5, color: LIME });
  centred(page, "Certifica-se que", H - 222, regular, 14, MUTED);
  const name = sanitise(data.recipientName, bold);
  centred(page, name, H - 268, bold, fit(name, bold, 38, W - 200, 20));
  centred(page, "concluiu com aproveitamento o curso", H - 304, regular, 14, MUTED);
  const course = sanitise(data.courseTitle, bold);
  centred(page, course, H - 338, bold, fit(course, bold, 24, W - 220, 14));
  if (data.courseDetail) {
    const lines = wrap(sanitise(data.courseDetail, regular), regular, 11.5, 520).slice(0, 3);
    lines.forEach((l, i) => centred(page, l, H - 364 - i * 16, regular, 11.5, MUTED));
  }

  // Footer: signature (left), place and date (centre), QR (right).
  const sigWidth = 150;
  const sigHeight = (signature.height / signature.width) * sigWidth;
  page.drawImage(signature, { x: 72, y: 104, width: sigWidth, height: sigHeight });
  page.drawLine({ start: { x: 64, y: 102 }, end: { x: 264, y: 102 }, thickness: 0.8, color: INK });
  page.drawText(SIGNATORY.name, { x: 64, y: 86, size: 11.5, font: bold, color: INK });
  page.drawText(`${SIGNATORY.title}, Handson`, { x: 64, y: 72, size: 10, font: regular, color: MUTED });

  centred(page, `Maputo, ${certificateDate(data.issuedAt)}`, 86, regular, 11, MUTED);

  const qrSize = 78;
  const qrX = W - 64 - qrSize;
  drawQr(page, data.verifyUrl, qrX, 64, qrSize);
  const lines = ["Verifique a autenticidade em", data.verifyLabel];
  lines.forEach((l, i) => {
    const t = sanitise(l, regular);
    page.drawText(t, { x: qrX - 10 - regular.widthOfTextAtSize(t, 9), y: 108 - i * 12, size: 9, font: regular, color: MUTED });
  });

  return doc.save();
}

/** "Certificado_HS-2026-000123.pdf". */
export function certificateFileName(code: string): string {
  return `Certificado_${code.replace(/[^A-Z0-9-]/gi, "")}.pdf`;
}
