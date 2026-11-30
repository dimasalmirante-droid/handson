/**
 * Up to two initials for an avatar: first name and surname when known,
 * otherwise the first letter of the email address. Never empty.
 */
export function initials(name: { first?: string | null; last?: string | null } | null | undefined, email: string): string {
  const first = name?.first?.trim()?.[0] ?? "";
  const last = name?.last?.trim()?.[0] ?? "";
  const fromName = `${first}${last}`.toLocaleUpperCase("pt-MZ");
  if (fromName) return fromName;
  const fromEmail = email.trim()[0];
  return fromEmail ? fromEmail.toLocaleUpperCase("pt-MZ") : "?";
}

/** "Amina Macuácua", or null when neither part is known. */
export function displayName(name: { first?: string | null; last?: string | null } | null | undefined): string | null {
  const full = [name?.first?.trim(), name?.last?.trim()].filter(Boolean).join(" ");
  return full || null;
}
