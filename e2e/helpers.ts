import { expect, type Page } from "@playwright/test";

export const student = {
  email: process.env.E2E_STUDENT_EMAIL ?? "",
  password: process.env.E2E_STUDENT_PASSWORD ?? "",
};
export const admin = {
  email: process.env.E2E_ADMIN_EMAIL ?? "",
  password: process.env.E2E_ADMIN_PASSWORD ?? "",
};
export const hasStudent = !!(student.email && student.password);
export const hasAdmin = !!(admin.email && admin.password);

export async function logIn(page: Page, who: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(who.email);
  await page.getByLabel("Password", { exact: false }).first().fill(who.password);
  await page.getByRole("button", { name: "Log in" }).click();
  // Sign-in passes through /start, which redirects to the right workspace; wait until it has.
  await page.waitForURL((url) => !url.pathname.startsWith("/login") && url.pathname !== "/start", { timeout: 30_000 });
  await acceptLegalIfAsked(page);
}

/**
 * Once final Terms and Privacy Notice are published, each account is asked
 * once to accept them. Test accounts accept so the journeys can continue.
 */
export async function acceptLegalIfAsked(page: Page) {
  if (!new URL(page.url()).pathname.startsWith("/legal/accept")) return;
  for (const name of ["acceptTerms", "acknowledgePrivacy"]) {
    const box = page.locator(`input[name="${name}"]`);
    if (await box.count()) await box.check();
  }
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/legal/accept"), { timeout: 20_000 });
}

export async function logOut(page: Page) {
  // Signed-in student and employer pages keep sign-out inside the account menu.
  const accountMenu = page.getByRole("button", { name: "Account menu" });
  if (await accountMenu.count()) await accountMenu.click();
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await expect(page).toHaveURL(/\/login/);
}

/** The page should not scroll sideways (layout fits the screen). */
export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}
