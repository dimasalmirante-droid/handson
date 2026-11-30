"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { applyCv, readCv, type ReadCvResult } from "@/app/(app)/onboarding/cv/actions";
import { uploadStatusText, useUpload } from "@/components/files/use-upload";
import { Button, ButtonLink } from "@/components/ui/button";
import { Alert, Badge } from "@/components/ui/feedback";
import { countSuggestions } from "@/lib/cv-import/parse";
import { acceptAttribute } from "@/lib/files";
import { T, useT } from "@/i18n/client";

type Review = Extract<ReadCvResult, { ok: true }>;

const formatPhone = (n: string) => `+258 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`;

function Row({ label, value, checked, onChange, filled }: { label: string; value: string; checked: boolean; onChange: (v: boolean) => void; filled: boolean }) {
  return (
    <label className={`flex items-start gap-3 border-t border-line py-3 first:border-t-0 ${filled ? "opacity-70" : "cursor-pointer"}`}>
      <input type="checkbox" className="mt-1 size-5 accent-[var(--color-indigo)]" checked={checked && !filled} disabled={filled} onChange={(e) => onChange(e.target.checked)} />
      <span className="min-w-0">
        <span className="block text-sm text-ink-muted"><T>{label}</T></span>
        <span className="block break-words text-[16px] font-semibold">{value}</span>
        {filled && <span className="block text-sm text-ink-muted"><T>{"Already in your profile; not changed."}</T></span>}
      </span>
    </label>
  );
}

/**
 * Start of onboarding: upload a CV and confirm the details read from it, or
 * start without one. Nothing from the CV is saved until the student confirms.
 */
export function CvImport({ hasCv }: { hasCv: boolean }) {
  const router = useRouter();
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const { state, upload } = useUpload("document", "cv");
  const [reading, startReading] = useTransition();
  const [saving, startSaving] = useTransition();
  const [review, setReview] = useState<Review | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [useName, setUseName] = useState(true);
  const [usePhone, setUsePhone] = useState(true);
  const [useLinkedin, setUseLinkedin] = useState(true);
  const [skillIds, setSkillIds] = useState<number[]>([]);
  const [institutionId, setInstitutionId] = useState<string>("");

  function read() {
    setError(null);
    setNotice(null);
    startReading(async () => {
      const result = await readCv();
      if (!result.ok) {
        setNotice(result.error);
        return;
      }
      setReview(result);
      setSkillIds(result.suggestions.skills.map((s) => s.id).filter((id) => !result.existingSkillIds.includes(id)));
      setInstitutionId(result.suggestions.institutions[0]?.id ?? "");
    });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setReview(null);
    setNotice(null);
    if (await upload(file)) read();
  }

  function save() {
    if (!review) return;
    const s = review.suggestions;
    setError(null);
    startSaving(async () => {
      const result = await applyCv({
        name: useName && !review.filled.name && s.firstName && s.surname ? { first: s.firstName, middle: s.middleName, last: s.surname } : null,
        phoneNumber: usePhone && !review.filled.phone ? s.phoneNumber : null,
        linkedinUrl: useLinkedin && !review.filled.linkedin ? s.linkedinUrl : null,
        skillIds,
        institutionId: institutionId || null,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(result.next);
    });
  }

  const busy = reading || saving || state.phase === "checking" || state.phase === "uploading" || state.phase === "verifying";
  const status = reading ? t("Reading your CV…") : uploadStatusText(state, t);

  if (review) {
    const s = review.suggestions;
    const found = countSuggestions(s);
    const newSkills = s.skills.filter((k) => !review.existingSkillIds.includes(k.id));
    return (
      <div className="flex flex-col gap-6">
        {found === 0 ? (
          <Alert tone="info" title="We could not find details to fill in automatically">
            <T>{"Your CV is saved. Continue and complete your profile step by step."}</T>
          </Alert>
        ) : (
          <>
            <div>
              <h2 className="text-xl"><T>{"Check the details from your CV"}</T></h2>
              <p className="mt-1 text-ink-muted"><T>{"Untick anything that is wrong. Only what you keep is added, and you can change it in the next steps."}</T></p>
            </div>

            {(s.firstName && s.surname) || s.phoneNumber || s.linkedinUrl ? (
              <div className="rounded-[14px] border border-line px-4">
                {s.firstName && s.surname && (
                  <Row label="Name" value={[s.firstName, s.middleName, s.surname].filter(Boolean).join(" ")} checked={useName} onChange={setUseName} filled={review.filled.name} />
                )}
                {s.phoneNumber && <Row label="Phone" value={formatPhone(s.phoneNumber)} checked={usePhone} onChange={setUsePhone} filled={review.filled.phone} />}
                {s.linkedinUrl && <Row label="LinkedIn" value={s.linkedinUrl.replace("https://www.", "")} checked={useLinkedin} onChange={setUseLinkedin} filled={review.filled.linkedin} />}
              </div>
            ) : null}

            {s.institutions.length > 0 && (
              <fieldset className="rounded-[14px] border border-line px-4 py-3">
                <legend className="px-1 text-sm font-semibold"><T>{"Institution"}</T></legend>
                <p className="mb-2 text-sm text-ink-muted"><T>{"We will start your education entry with it. You add the course and dates in step 2."}</T></p>
                {[...s.institutions, { id: "", name: t("None of these") }].map((i) => (
                  <label key={i.id || "none"} className="flex cursor-pointer items-center gap-3 py-1.5">
                    <input type="radio" name="institution" className="size-5 accent-[var(--color-indigo)]" checked={institutionId === i.id} onChange={() => setInstitutionId(i.id)} />
                    <span className="text-[16px]">{i.name}</span>
                  </label>
                ))}
              </fieldset>
            )}

            {newSkills.length > 0 && (
              <fieldset className="rounded-[14px] border border-line px-4 py-3">
                <legend className="px-1 text-sm font-semibold"><T>{"Skills"}</T></legend>
                <p className="mb-3 text-sm text-ink-muted"><T>{"Added at intermediate level. You can set the right level in step 3."}</T></p>
                <div className="flex flex-wrap gap-2">
                  {newSkills.map((k) => {
                    const on = skillIds.includes(k.id);
                    return (
                      <button
                        key={k.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSkillIds((ids) => (on ? ids.filter((x) => x !== k.id) : [...ids, k.id]))}
                        className={`rounded-[var(--radius-pill)] border px-3 py-1.5 text-sm font-medium ${on ? "border-indigo bg-indigo-soft text-indigo" : "border-line text-ink-muted line-through"}`}
                      >
                        {k.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </>
        )}

        {error && <Alert tone="danger">{error}</Alert>}
        <div className="flex flex-wrap items-center gap-3">
          {found > 0 && (
            <Button onClick={save} disabled={saving}>
              <T>{saving ? "Saving…" : "Add to my profile and continue"}</T>
            </Button>
          )}
          <ButtonLink href="/onboarding/personal" variant={found > 0 ? "ghost" : "primary"}>
            <T>{found > 0 ? "Continue without these details" : "Continue"}</T>
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col rounded-[16px] border border-line bg-surface p-5">
          <Badge tone="indigo" className="self-start"><T>{"Recommended"}</T></Badge>
          <h2 className="mt-3 text-xl"><T>{"I have a CV"}</T></h2>
          <p className="mt-1 flex-1 text-[15px] text-ink-muted">
            <T>{"Upload it and we fill in what we can read: name, phone, LinkedIn, institution and skills. You check everything before it is added."}</T>
          </p>
          <input ref={input} type="file" className="sr-only" accept={acceptAttribute("document")} onChange={(e) => onFile(e.target.files?.[0])} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => input.current?.click()} disabled={busy}><T>{"Upload CV"}</T></Button>
            {hasCv && (
              <Button variant="secondary" onClick={read} disabled={busy}><T>{"Use my saved CV"}</T></Button>
            )}
          </div>
          <p className="mt-3 text-sm text-ink-muted"><T>{"Best results with PDF or Word (.docx). Your CV is read on Handson's servers and is not shared with anyone."}</T></p>
        </div>

        <div className="flex flex-col rounded-[16px] border border-line p-5">
          <h2 className="text-xl"><T>{"I don't have a CV yet"}</T></h2>
          <p className="mt-1 flex-1 text-[15px] text-ink-muted">
            <T>{"Fill in your profile step by step. When you finish, you can download a CV made from it."}</T>
          </p>
          <ButtonLink href="/onboarding/personal" variant="secondary" className="mt-4 self-start"><T>{"Start without a CV"}</T></ButtonLink>
        </div>
      </div>

      {status && <p role="status" className="text-sm text-ink-muted">{status}</p>}
      {state.phase === "error" && <Alert tone="danger">{t(state.message)}</Alert>}
      {notice && (
        <Alert tone="info">
          <T>{notice}</T>{" "}
          <a href="/onboarding/personal" className="font-semibold text-indigo hover:underline"><T>{"Continue"}</T></a>
        </Alert>
      )}
    </div>
  );
}
