import { Suspense, type ReactNode } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { AccountMenu } from "@/components/layout/account-menu";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import type { Workspace } from "@/lib/auth/destination";
import { displayName, initials } from "@/lib/initials";

/**
 * Header for signed-in pages: wordmark, language switch and the account menu
 * (name, email, profile, workspace switching when there is more than one, sign-out).
 */
export function AppShell({
  email,
  children,
  home = "/dashboard",
  workspaces = [],
  current,
  name,
  photoUrl,
  profileHref,
}: {
  email: string;
  children: ReactNode;
  home?: string;
  workspaces?: Workspace[];
  current?: string | null;
  /** First name and surname when known; used for the avatar initials and the menu. */
  name?: { first?: string | null; last?: string | null } | null;
  photoUrl?: string | null;
  /** Shown as "My profile" in the menu when set. */
  profileHref?: string;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Wordmark href={home} />
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <Suspense>
              <LanguageSwitcher className="hidden sm:flex" />
            </Suspense>
            <AccountMenu
              email={email}
              name={displayName(name)}
              initials={initials(name, email)}
              photoUrl={photoUrl}
              profileHref={profileHref}
              workspaces={workspaces}
              current={current}
            />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</main>
    </div>
  );
}
