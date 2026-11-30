"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { requireStudent } from "@/lib/auth/session";
import { toE164 } from "@/lib/countries";
import { extractCvText } from "@/lib/cv-import/extract-text";
import { parseCv, type CvSuggestions } from "@/lib/cv-import/parse";
import { getCatalogues } from "@/lib/data/catalogues";
import { formatFor } from "@/lib/files";
import { createClient } from "@/lib/supabase/server";
import { CV_INSTITUTION_COOKIE } from "@/lib/cv-import/cookie";

export type ReadCvResult =
  | { ok: true; suggestions: CvSuggestions; filled: { name: boolean; phone: boolean; linkedin: boolean }; existingSkillIds: number[] }
  | { ok: false; error: string };

const UNREADABLE: Record<"unsupported" | "no-text" | "unreadable", string> = {
  unsupported: "We can read details from PDF and Word (.docx) files. Your CV is saved; continue and fill in your profile.",
  "no-text": "This CV looks like a scan or a photo, so we could not read its text. Your CV is saved; continue and fill in your profile.",
  unreadable: "We could not read this file. Your CV is saved; continue and fill in your profile.",
};

/**
 * Read the student's own saved CV on the server and suggest profile details.
 * Nothing is saved here: the student reviews the suggestions first.
 */
export async function readCv(): Promise<ReadCvResult> {
  const user = await requireStudent("/onboarding/cv");
  const supabase = await createClient();

  const { data: doc } = await supabase
    .from("documents")
    .select("storage_path, mime_type")
    .eq("profile_id", user.id)
    .eq("document_type", "cv")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!doc) return { ok: false, error: "Upload your CV first." };

  const format = formatFor("document", doc.storage_path, doc.mime_type ?? "");
  if (format !== "pdf" && format !== "docx") return { ok: false, error: UNREADABLE.unsupported };

  const { data: file, error } = await supabase.storage.from("documents").download(doc.storage_path);
  if (error || !file) {
    console.error("cv download failed", error?.message);
    return { ok: false, error: UNREADABLE.unreadable };
  }

  const extracted = await extractCvText(new Uint8Array(await file.arrayBuffer()), format);
  if (!extracted.ok) return { ok: false, error: UNREADABLE[extracted.reason] };

  // Match against both languages' names so Portuguese and English CVs work.
  const [pt, en] = await Promise.all([getCatalogues("pt"), getCatalogues("en")]);
  const enNames = new Map(en.skills.map((s) => [s.id, s.name]));
  const suggestions = parseCv(extracted.text, {
    skills: pt.skills.map((s) => ({ id: s.id, names: [s.name, enNames.get(s.id) ?? "", ...s.aliases].filter(Boolean) })),
    institutions: pt.institutions,
  });

  const [{ data: profile }, { data: skills }] = await Promise.all([
    supabase.from("profiles").select("first_name, surname, phone, linkedin_url").eq("id", user.id).single(),
    supabase.from("student_skills").select("skill_id").eq("profile_id", user.id),
  ]);

  return {
    ok: true,
    suggestions,
    filled: {
      name: !!(profile?.first_name || profile?.surname),
      phone: !!profile?.phone,
      linkedin: !!profile?.linkedin_url,
    },
    existingSkillIds: (skills ?? []).map((s) => s.skill_id).filter((id): id is number => id !== null),
  };
}

const name = z.string().trim().min(1).max(80).regex(/^[\p{L}'’ -]+$/u);

const applySchema = z.object({
  name: z.object({ first: name, middle: name.nullable(), last: name }).nullable(),
  phoneNumber: z.string().regex(/^8[2-7]\d{7}$/).nullable(),
  linkedinUrl: z.string().regex(/^https:\/\/www\.linkedin\.com\/in\/[A-Za-z0-9\-_%]{3,100}$/).nullable(),
  skillIds: z.array(z.number().int().positive()).max(15),
  institutionId: z.string().uuid().nullable(),
});

export type ApplyCvInput = z.input<typeof applySchema>;

/**
 * Save the suggestions the student ticked. Fields the student has already
 * filled in are never overwritten; skills already on the profile are skipped.
 * Skills start at "intermediate" and the student can change the level next.
 */
export async function applyCv(input: ApplyCvInput): Promise<{ ok: true; next: string } | { ok: false; error: string }> {
  const user = await requireStudent("/onboarding/cv");
  const parsed = applySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Some details could not be saved. Please check them in the next steps." };
  const v = parsed.data;
  const supabase = await createClient();

  const { data: profile } = await supabase.from("profiles").select("first_name, surname, phone, linkedin_url").eq("id", user.id).single();
  const update: Record<string, string | null> = {};
  if (v.name && !profile?.first_name && !profile?.surname) {
    update.first_name = v.name.first;
    update.middle_name = v.name.middle;
    update.surname = v.name.last;
  }
  if (v.phoneNumber && !profile?.phone) update.phone = toE164("+258", v.phoneNumber);
  if (v.linkedinUrl && !profile?.linkedin_url) update.linkedin_url = v.linkedinUrl;

  if (Object.keys(update).length) {
    const { error } = await supabase.from("profiles").update(update).eq("id", user.id);
    if (error) {
      console.error("cv import profile update failed", error.code, error.message);
      return { ok: false, error: "Your details could not be saved. Please try again." };
    }
  }

  if (v.skillIds.length) {
    const { data: existing } = await supabase.from("student_skills").select("skill_id").eq("profile_id", user.id);
    const have = new Set((existing ?? []).map((s) => s.skill_id));
    const rows = [...new Set(v.skillIds)]
      .filter((id) => !have.has(id))
      .map((id) => ({ profile_id: user.id, skill_id: id, custom_skill_name: null, proficiency: "intermediate" }));
    if (rows.length) {
      const { error } = await supabase.from("student_skills").insert(rows);
      // A limit or duplicate is not a reason to stop: the student reviews skills in step 3.
      if (error) console.error("cv import skills insert failed", error.code, error.message);
    }
  }

  revalidatePath("/onboarding", "layout");
  revalidatePath("/dashboard", "layout");

  // The institution only pre-fills the education form (which needs more details), so it is kept for a day, not saved.
  const store = await cookies();
  if (v.institutionId) {
    store.set(CV_INSTITUTION_COOKIE, v.institutionId, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  } else {
    store.delete(CV_INSTITUTION_COOKIE);
  }
  return { ok: true, next: "/onboarding/personal?notice=cv-imported" };
}
