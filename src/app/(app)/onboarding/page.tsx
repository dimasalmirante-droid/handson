import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/auth/session";
import { getDocuments, getProfile } from "@/lib/data/student";
import { stepPath } from "@/lib/onboarding/steps";

/** Resume where the student left off, or offer the CV start to a student who has not begun. */
export default async function OnboardingIndex({ searchParams }: PageProps<"/onboarding">) {
  const user = await requireStudent("/onboarding");
  const [profile, documents] = await Promise.all([getProfile(user.id), getDocuments(user.id)]);
  const sp = await searchParams;
  // New students (still on step 1, no phone or CV yet) first choose whether to bring a CV; others resume where they left off.
  const step = profile?.onboarding_step ?? 1;
  const isNew = step <= 1 && !profile?.phone && !documents.some((d) => d.document_type === "cv");
  const target = isNew ? "/onboarding/cv" : stepPath(step);
  redirect(typeof sp.notice === "string" ? `${target}?notice=${encodeURIComponent(sp.notice)}` : target);
}
