import type { CourseOutline } from "@/lib/learning/model";

export const CERTIFICATE_CODE = /^HS-\d{4}-\d{6}$/;

export type IssuedCertificate = {
  code: string;
  recipient_name: string;
  course_title: string;
  course_description: string | null;
  issued_at: string;
  revoked: boolean;
};

export type CertificateCheck = { code: string; recipient_name: string; course_title: string; issued_at: string; status: "valid" | "revoked" };

/** "6 módulos · cerca de 4 horas · inclui Inteligência Artificial no Contexto Profissional". */
export function courseDetail(outline: Pick<CourseOutline, "modules">): string | null {
  const modules = outline.modules.length;
  if (!modules) return null;
  const minutes = outline.modules.flatMap((m) => m.lessons).reduce((sum, l) => sum + (l.duration_minutes ?? 0), 0);
  const parts = [modules === 1 ? "1 módulo" : `${modules} módulos`];
  if (minutes >= 90) parts.push(`cerca de ${Math.round(minutes / 60)} horas`);
  else if (minutes > 0) parts.push(`cerca de ${minutes} minutos`);
  const ai = outline.modules.find((m) => /intelig[eê]ncia artificial/i.test(m.title));
  if (ai) parts.push(`inclui ${ai.title}`);
  return parts.join(" · ");
}
