import type { Metadata } from "next";
import { cookies } from "next/headers";
import { EducationStep } from "@/components/onboarding/education-step";
import { StepHeader } from "@/components/onboarding/wizard";
import { requireStudent } from "@/lib/auth/session";
import { getCatalogues } from "@/lib/data/catalogues";
import { getEducation } from "@/lib/data/student";
import { CV_INSTITUTION_COOKIE } from "@/lib/cv-import/cookie";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Education") };
}

export default async function EducationPage() {
  const user = await requireStudent("/onboarding/education");
  const [records, catalogues, store] = await Promise.all([getEducation(user.id), getCatalogues(), cookies()]);
  // Only an institution from the catalogue is used; the cookie is never trusted beyond that.
  const fromCv = catalogues.institutions.find((i) => i.id === store.get(CV_INSTITUTION_COOKIE)?.value);

  return (
    <>
      <StepHeader
        step={2}
        title="Education"
        lead="Add your current course and any qualifications you have completed. You can add more than one."
      />
      <EducationStep
        userId={user.id}
        suggested={fromCv ? { institutionId: fromCv.id, institutionType: fromCv.type } : null}
        records={records}
        catalogues={{
          institutions: catalogues.institutions,
          qualificationTypes: catalogues.qualificationTypes,
          fieldsOfStudy: catalogues.fieldsOfStudy,
        }}
      />
    </>
  );
}
