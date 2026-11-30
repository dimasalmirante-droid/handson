"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { switchWorkspace } from "@/app/workspaces/actions";
import { useT } from "@/i18n/client";
import type { Workspace } from "@/lib/auth/destination";
import { cn } from "@/lib/cn";

function Avatar({ initials, photoUrl, size }: { initials: string; photoUrl?: string | null; size: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo font-semibold text-on-indigo",
        size === "sm" ? "size-[38px] text-sm" : "size-11 text-[15px]",
      )}
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL from private storage
        <img src={photoUrl} alt="" className="size-full object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}

/**
 * Circular avatar that opens the account menu: name and email, profile link,
 * workspace switching (only for people with more than one workspace) and sign-out.
 * Switching is still checked on the server against the person's own workspaces.
 */
export function AccountMenu({
  email,
  name,
  initials,
  photoUrl,
  profileHref,
  workspaces = [],
  current,
}: {
  email: string;
  name?: string | null;
  initials: string;
  photoUrl?: string | null;
  profileHref?: string;
  workspaces?: Workspace[];
  current?: string | null;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[15px] text-ink hover:bg-indigo-soft";

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={t("Account menu")}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className={cn("block rounded-full transition-shadow hover:ring-4 hover:ring-indigo-soft", open && "ring-4 ring-indigo-soft")}
      >
        <Avatar initials={initials} photoUrl={photoUrl} size="sm" />
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute right-0 z-30 mt-2 w-72 overflow-hidden rounded-[16px] border border-line bg-surface-raised text-ink shadow-lg"
        >
          <div className="flex items-center gap-3 p-4">
            <Avatar initials={initials} photoUrl={photoUrl} size="md" />
            <div className="min-w-0">
              {name && <p className="truncate text-[15px] font-semibold">{name}</p>}
              <p className={cn("truncate", name ? "text-sm text-ink-muted" : "text-[15px] font-semibold")} title={email}>
                {email}
              </p>
            </div>
          </div>

          {profileHref && (
            <div className="border-t border-line p-2">
              <Link href={profileHref} className={item} onClick={() => setOpen(false)}>
                {t("My profile")}
              </Link>
            </div>
          )}

          {workspaces.length > 1 && (
            <div className="border-t border-line p-2">
              <p className="px-3 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">{t("Switch workspace")}</p>
              <ul>
                {workspaces.map((w) => (
                  <li key={w.key}>
                    <form action={switchWorkspace}>
                      <input type="hidden" name="workspace" value={w.key} />
                      <button
                        type="submit"
                        aria-current={w.key === current ? "true" : undefined}
                        className={cn(item, "flex-col items-start gap-0", w.key === current && "bg-surface")}
                      >
                        <span className="font-semibold">{t(w.label)}</span>
                        <span className="text-sm text-ink-muted">{t(w.detail)}</span>
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
              <a href="/workspaces" className={cn(item, "text-sm font-semibold text-indigo")}>
                {t("All workspaces")}
              </a>
            </div>
          )}

          <div className="border-t border-line p-2">
            <form action={signOutAction}>
              <button type="submit" className={item}>
                {t("Sign out")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
