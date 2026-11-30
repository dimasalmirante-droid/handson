import type { Metadata } from "next";
import { CvImport } from "@/components/onboarding/cv-import";
import { PageNotice } from "@/components/onboarding/notice";
import { requireStudent } from "@/lib/auth/session";
import { getDocuments } from "@/lib/data/student";
import { T } from "@/i18n/client";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Start with your CV") };
}

/** Optional start of onboarding: bring a CV and confirm what is read from it, or start without one. */
export default async function CvStartPage({ searchParams }: PageProps<"/onboarding/cv">) {
  const user = await requireStudent("/onboarding/cv");
  const [documents, sp] = await Promise.all([getDocuments(user.id), searchParams]);

  return (
    <>
      <PageNotice notice={sp.notice} />
      <header className="mb-8">
        <h1 className="text-[clamp(28px,4vw,38px)] tracking-[-0.03em]"><T>{"Start with your CV"}</T></h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          <T>{"Upload your CV and improve it with Handson. We use it to start your profile, then help you complete what employers look for."}</T>
        </p>
      </header>
      <CvImport hasCv={documents.some((d) => d.document_type === "cv")} />
    </>
  );
}
