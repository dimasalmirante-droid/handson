import { expect, test } from "@playwright/test";
import { hasAdmin, hasStudent, admin, logIn, student } from "./helpers";

/** Admin journey, using an administrator test account (E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD). Read-only. */
test.describe("admin journey", () => {
  test.skip(!hasAdmin, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run");

  test("administrators land on the admin overview", async ({ page }) => {
    await logIn(page, admin);
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText("Registered students")).toBeVisible();
  });

  test("learning results list courses and open a course without naming students", async ({ page }) => {
    await logIn(page, admin);
    await page.goto("/admin/learning");
    await expect(page.getByRole("heading", { name: "Learning", level: 1 })).toBeVisible();
    // Matches the course before and after the wording migration (20261130000100).
    const pilot = page.getByRole("link", { name: /^(Preparação para o Trabalho( \(piloto\))?|Passaporte Profissional)$/ });
    await expect(pilot).toBeVisible();
    await pilot.click();
    await expect(page).toHaveURL(/\/admin\/learning\/[0-9a-f-]{36}/);
    await expect(page.getByRole("heading", { name: "Where students stop" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /^Quiz: (Caso prático: Amina e Délcio|Estudo de Caso e Avaliação)$/ }).first()).toBeVisible();
  });

  test("course editor opens the pilot and suggests an address for a new course", async ({ page }) => {
    await logIn(page, admin);
    await page.goto("/admin/learning");
    await page.getByRole("link", { name: /^Edit (Preparação para o Trabalho( \(piloto\))?|Passaporte Profissional)$/ }).click();
    await expect(page).toHaveURL(/\/admin\/learning\/[0-9a-f-]{36}\/edit$/);
    await expect(page.getByRole("heading", { name: "Modules and lessons" })).toBeVisible();
    await expect(page.getByLabel("Address")).toHaveValue("preparacao-para-o-trabalho-piloto");
    await expect(page.getByRole("cell", { name: "PILOTO-HANDSON" })).toBeVisible();

    // Opening a lesson shows the quiz editor with the pilot's questions. Nothing is saved.
    await page.getByRole("link", { name: /Caso prático|Estudo de Caso/ }).first().click();
    await expect(page.getByRole("heading", { name: "Questions" })).toBeVisible();
    await expect(page.getByText("Question 8", { exact: true })).toBeVisible();

    await page.goto("/admin/learning/new");
    await page.getByLabel("Title").fill("Comunicação no Trabalho");
    await expect(page.getByLabel("Address")).toHaveValue("comunicacao-no-trabalho");
  });

  test("employer slug is suggested and a manual edit is preserved", async ({ page }) => {
    await logIn(page, admin);
    await page.goto("/admin/employers");

    const companyName = page.getByLabel("Company name");
    const slug = page.getByLabel("Public page slug");

    await companyName.fill("Sabor Doce");
    await expect(slug).toHaveValue("sabor-doce");

    await slug.fill("sabor-doce-mz");
    await companyName.fill("Sabor Doce Moçambique");
    await expect(slug).toHaveValue("sabor-doce-mz");
  });

  test("search, filter and open a student profile", async ({ page }) => {
    test.skip(!hasStudent, "Needs the student test account to search for");
    await logIn(page, admin);
    await page.goto("/admin/students");
    await page.getByPlaceholder("Search by name, email or phone").fill(student.email);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/q=/);
    const row = page.getByRole("row").filter({ hasText: student.email });
    await expect(row).toHaveCount(1);
    await row.getByRole("link").first().click();
    await expect(page).toHaveURL(/\/admin\/students\/[0-9a-f-]{36}/);
    await expect(page.getByRole("heading", { name: "Profile verification" })).toBeVisible();
  });

  test("employer registration exposes an optional official company contact email", async ({ page }) => {
    await logIn(page, admin);
    await page.goto("/admin/employers");

    const email = page.getByLabel("Official company contact email");
    await expect(email).toBeVisible();
    await expect(email).toHaveAttribute("type", "email");
    await expect(email).not.toHaveAttribute("required");
    await expect(page.getByText(/not a sign-in email/i)).toBeVisible();
  });

  test("CSV export downloads for administrators", async ({ page }) => {
    await logIn(page, admin);
    await page.goto("/admin/students");
    const link = page.getByRole("link", { name: "Export CSV" });
    test.skip((await link.count()) === 0, "Export needs the admin role or above and at least one student");
    const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
    expect(download.suggestedFilename()).toMatch(/^handson-students-\d{4}-\d{2}-\d{2}\.csv$/);
  });
});
