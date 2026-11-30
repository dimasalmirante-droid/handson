/**
 * Rule-based reading of a CV's plain text. Pure functions (no I/O) so every
 * rule is unit-tested. Only fields that CVs state reliably are suggested;
 * everything is a suggestion that the student confirms before it is saved.
 */
import { toE164 } from "@/lib/countries";

export type CatalogueEntry = { id: string | number; names: string[] };

export type CvSuggestions = {
  firstName: string | null;
  middleName: string | null;
  surname: string | null;
  /** National part of a Mozambican mobile, e.g. "841234567". */
  phoneNumber: string | null;
  linkedinUrl: string | null;
  skills: { id: number; name: string }[];
  institutions: { id: string; name: string }[];
};

const MAX_SKILLS = 15;
const MAX_INSTITUTIONS = 3;

/** Lowercase, without accents, so "Gestão" matches "gestao". */
export function normalise(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whole-term match that also works for terms such as "C++", "C#" or "Node.js". */
function termRegex(term: string, flags = "u"): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}])${escape(term)}(?![\\p{L}\\p{N}+#])`, flags);
}

/** First Mozambican mobile number in the text (82–87, nine digits, optional +258 / 00258). */
export function findPhone(text: string): string | null {
  const re = /(?:(?:\+|00)\s?258[\s.-]?)?(?<![\d])(8[2-7])[\s.-]?(\d{3})[\s.-]?(\d{4})(?!\d)/g;
  for (const m of text.matchAll(re)) {
    const national = `${m[1]}${m[2]}${m[3]}`;
    if (toE164("+258", national)) return national;
  }
  return null;
}

/** LinkedIn profile link, normalised to https://www.linkedin.com/in/<handle>. */
export function findLinkedin(text: string): string | null {
  const m = /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/([A-Za-z0-9\-_%]{3,100})/i.exec(text);
  return m ? `https://www.linkedin.com/in/${m[1]}` : null;
}

const HEADER_WORDS = [
  "curriculum", "curriculo", "vitae", "cv", "resume", "resumo", "perfil", "profile", "contacto", "contactos", "contact",
  "email", "e-mail", "telefone", "telemovel", "phone", "morada", "endereco", "address", "nome", "name", "dados",
  "pessoais", "personal", "objectivo", "objetivo", "objective", "experiencia", "experience", "formacao", "education",
  "competencias", "skills", "maputo", "matola", "mocambique", "mozambique",
];

const titleCase = (w: string) => w.charAt(0).toLocaleUpperCase("pt-MZ") + w.slice(1).toLocaleLowerCase("pt-MZ");

/**
 * The person's name: the first short line near the top made only of 2–5
 * capitalised words, ignoring section headings. Middle names are kept apart.
 */
export function findName(text: string): Pick<CvSuggestions, "firstName" | "middleName" | "surname"> {
  const none = { firstName: null, middleName: null, surname: null };
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 10);
  for (const line of lines) {
    const cleaned = line.replace(/^(nome|name)\s*:\s*/i, "");
    const words = cleaned.split(/\s+/);
    if (words.length < 2 || words.length > 5) continue;
    if (!words.every((w) => /^\p{Lu}[\p{L}'’-]*$/u.test(w) || /^(da|de|do|dos|das|e)$/.test(w))) continue;
    if (words.some((w) => HEADER_WORDS.includes(normalise(w)))) continue;
    const named = words.filter((w) => !/^(da|de|do|dos|das|e)$/.test(w));
    if (named.length < 2) continue;
    const fix = (w: string) => (w === w.toLocaleUpperCase("pt-MZ") ? titleCase(w) : w);
    const parts = words.map((w) => (/^(da|de|do|dos|das|e)$/.test(w) ? w : fix(w)));
    const first = parts[0];
    const last = parts[parts.length - 1];
    const middle = parts.slice(1, -1).join(" ");
    return { firstName: first, middleName: middle || null, surname: last };
  }
  return none;
}

/** Catalogue skills named in the CV, by the skill's names and aliases, in catalogue order. */
export function findSkills(text: string, skills: CatalogueEntry[]): CvSuggestions["skills"] {
  const haystack = normalise(text);
  const out: CvSuggestions["skills"] = [];
  for (const s of skills) {
    const hit = s.names.find((n) => {
      const term = normalise(n.trim());
      // One- and two-letter names ("R", "C") match far too much ordinary text.
      if (term.replace(/[^\p{L}\p{N}]/gu, "").length < 3 && !/[+#]/.test(term)) return false;
      return termRegex(term).test(haystack);
    });
    if (hit) out.push({ id: Number(s.id), name: s.names[0] });
    if (out.length >= MAX_SKILLS) break;
  }
  return out;
}

/**
 * Catalogue institutions named in the CV: full name (accents ignored), or the
 * short name written in capitals (UEM, ISCTEM, UP), in order of appearance.
 */
export function findInstitutions(
  text: string,
  institutions: { id: string; name: string; shortName: string | null }[],
): CvSuggestions["institutions"] {
  const haystack = normalise(text);
  const found: { id: string; name: string; at: number }[] = [];
  for (const inst of institutions) {
    let at = haystack.search(termRegex(normalise(inst.name)));
    if (at < 0 && inst.shortName && /^[\p{Lu}\d-]{2,}$/u.test(inst.shortName)) {
      at = text.search(termRegex(inst.shortName));
    }
    if (at >= 0) found.push({ id: inst.id, name: inst.name, at });
  }
  return found
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX_INSTITUTIONS)
    .map(({ id, name }) => ({ id, name }));
}

export function parseCv(
  text: string,
  catalogues: { skills: CatalogueEntry[]; institutions: { id: string; name: string; shortName: string | null }[] },
): CvSuggestions {
  return {
    ...findName(text),
    phoneNumber: findPhone(text),
    linkedinUrl: findLinkedin(text),
    skills: findSkills(text, catalogues.skills),
    institutions: findInstitutions(text, catalogues.institutions),
  };
}

/** How many separate suggestions were found, for the "we found N details" summary. */
export function countSuggestions(s: CvSuggestions): number {
  return (s.firstName && s.surname ? 1 : 0) + (s.phoneNumber ? 1 : 0) + (s.linkedinUrl ? 1 : 0) + s.skills.length + s.institutions.length;
}
