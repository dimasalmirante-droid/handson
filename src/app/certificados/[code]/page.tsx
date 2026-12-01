import type { Metadata } from "next";
import { Alert } from "@/components/ui/feedback";
import { verifyCertificate } from "@/lib/data/certificates";
import { T } from "@/i18n/client";
import { getLocale, getT } from "@/i18n/server";
import { LOCALE_TAGS } from "@/i18n/config";

/** Verification pages are for people holding the certificate, not for search engines. */
const ROBOTS: Metadata["robots"] = { index: false, follow: false };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Certificate verification"), robots: ROBOTS };
}

/** Public check of a Handson certificate of completion, reached by its QR code. */
export default async function CertificateVerificationPage({ params }: PageProps<"/certificados/[code]">) {
  const { code } = await params;
  const [check, t, locale] = await Promise.all([verifyCertificate(decodeURIComponent(code)), getT(), getLocale()]);

  if (!check) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-[clamp(26px,4vw,34px)] tracking-[-0.03em]"><T>{"Certificate verification"}</T></h1>
        <Alert tone="danger" title={t("Certificate not found")}>
          <T>{"No Handson certificate has this number. Check that it was typed exactly as printed, for example HS-2026-000123."}</T>
        </Alert>
      </div>
    );
  }

  const valid = check.status === "valid";
  const date = new Date(check.issued_at).toLocaleDateString(LOCALE_TAGS[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Maputo" });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[clamp(26px,4vw,34px)] tracking-[-0.03em]"><T>{"Certificate verification"}</T></h1>
      <Alert tone={valid ? "success" : "danger"} title={valid ? t("Valid certificate") : t("Revoked certificate")}>
        {valid
          ? t("This certificate was issued by Handson and is valid.")
          : t("This certificate was issued by Handson but has been revoked and is no longer valid.")}
      </Alert>
      <dl className="grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-line bg-line sm:grid-cols-2">
        {[
          [t("Awarded to"), check.recipient_name],
          [t("Course"), check.course_title],
          [t("Issued on"), date],
          [t("Certificate number"), check.code],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface-raised p-5">
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="mt-1 text-[17px] font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-ink-muted">
        <T>{"Handson shows only the details printed on the certificate. For other questions, contact hello@handson.cloud."}</T>
      </p>
    </div>
  );
}
