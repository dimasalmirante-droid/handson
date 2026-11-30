import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardNav } from "@/components/dashboard/nav";
import { AppShell } from "@/components/layout/app-shell";
import { requireStudent } from "@/lib/auth/session";
import { getAdminRole } from "@/lib/auth/admin";
import { getContexts } from "@/lib/auth/contexts";
import { listWorkspaces } from "@/lib/auth/destination";
import { getPhotoUrl, getProfile } from "@/lib/data/student";

/** Signed-in students who have finished onboarding. Others continue onboarding first. */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireStudent("/dashboard");
  const profile = await getProfile(user.id);
  if (!profile?.onboarding_completed_at) {
    redirect((await getAdminRole(user.id)) ? "/admin" : "/onboarding");
  }

  const [contexts, photoUrl] = await Promise.all([getContexts(), getPhotoUrl(profile.photo_path)]);

  return (
    <AppShell
      email={user.email}
      workspaces={contexts ? listWorkspaces(contexts) : []}
      current="student"
      name={{ first: profile.first_name, last: profile.surname }}
      photoUrl={photoUrl}
      profileHref="/dashboard/profile"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <DashboardNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </AppShell>
  );
}
