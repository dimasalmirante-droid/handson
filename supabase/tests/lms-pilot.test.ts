/**
 * Passaporte Profissional (from the pilot course, migration 20261123000200):
 * open to all students since 20261202000100; the pilot code still works.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { as, createDb, signUp } from "./harness";
import { completeModule2, completeRest } from "./lms-course-fixture";

const SLUG = "preparacao-para-o-trabalho-piloto";
const QUIZ = "a1f0c0de-0000-4000-8000-000000000203";
const READING = "a1f0c0de-0000-4000-8000-000000000201";
const EXERCISE = "a1f0c0de-0000-4000-8000-000000000202";
const ANSWERS = [1, 2, 3, 0, 3, 0, 2, 3];

let db: PGlite;
let tester: string;
let other: string;

beforeAll(async () => {
  db = await createDb();
  tester = await signUp(db, { email: "piloto@example.com", meta: { first_name: "Piloto", surname: "Teste" } });
  other = await signUp(db, { email: "outro@example.com", meta: { first_name: "Outro", surname: "Aluno" } });
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("pilot course", () => {
  it("has six modules: 1 with an 8-question quiz, 2 with three readings, 3 to 6 with a reading, an exercise and a quiz", async () => {
    const { rows } = await db.query<{ n: number }>("select count(*)::int n from public.quiz_questions where lesson_id = $1", [QUIZ]);
    expect(rows[0].n).toBe(8);
    const lessons = await db.query<{ lesson_type: string }>(
      "select l.lesson_type from public.course_lessons l join public.course_modules m on m.id = l.module_id join public.courses c on c.id = m.course_id where c.slug = $1 order by m.position, l.position",
      [SLUG],
    );
    expect(lessons.rows.map((r) => r.lesson_type)).toEqual([
      "text", "text", "quiz",
      "text", "text", "text", "text", "quiz",
      ...Array.from({ length: 4 }, () => ["text", "text", "quiz"]).flat(),
    ]);
  });

  it("is open to every student without a code (20261202000100)", async () => {
    const { rows } = await as<{ slug: string; can_enter: boolean; has_access: boolean }>(db, other, "select slug, can_enter, has_access from public.course_catalogue()");
    expect(rows).toEqual([{ slug: SLUG, can_enter: true, has_access: true }]);
    const outline = await as<{ o: { title: string } | null }>(db, other, "select public.course_outline($1) o", [SLUG]);
    expect(outline.rows[0].o?.title).toBe("Passaporte Profissional");
  });

  it("opens with the pilot code, in order, and needs 7 of 8 to pass module 1", async () => {
    await as(db, tester, "select public.redeem_course_voucher('piloto-handson')");
    const { rows } = await as<{ slug: string; can_enter: boolean }>(db, tester, "select slug, can_enter from public.course_catalogue()");
    expect(rows).toEqual([{ slug: SLUG, can_enter: true }]);

    await as(db, tester, "select public.complete_lesson($1)", [READING]);
    await as(db, tester, "select public.complete_lesson($1)", [EXERCISE]);

    const sixRight = [...ANSWERS.slice(0, 6), (ANSWERS[6] + 1) % 4, (ANSWERS[7] + 1) % 4];
    const fail = await as<{ r: { score: number; passed: boolean } }>(db, tester, "select public.submit_quiz($1, $2::smallint[]) r", [QUIZ, sixRight]);
    expect(fail.rows[0].r).toMatchObject({ score: 75, passed: false });

    const pass = await as<{ r: { score: number; passed: boolean; course_completed: boolean } }>(
      db, tester, "select public.submit_quiz($1, $2::smallint[]) r", [QUIZ, ANSWERS],
    );
    expect(pass.rows[0].r).toMatchObject({ score: 100, passed: true, course_completed: false });
  });

  it("is completed only after module 6", async () => {
    await expect(completeModule2(db, tester)).resolves.toMatchObject({ score: 100, passed: true, course_completed: false });
    await expect(completeRest(db, tester)).resolves.toMatchObject({ score: 100, passed: true, course_completed: true });
    const { rows } = await as<{ badge_name: string; completed: boolean }>(
      db, tester, "select badge_name, completed_at is not null completed from public.course_catalogue()",
    );
    expect(rows).toEqual([{ badge_name: "Passaporte Profissional", completed: true }]);
  });

  it("keeps each student's progress separate", async () => {
    await as(db, other, "select public.complete_lesson($1)", [READING]);
    const { rows } = await as<{ lessons_completed: number }>(db, other, "select lessons_completed from public.course_catalogue()");
    expect(rows[0].lessons_completed).toBe(1);
    const mine = await as<{ lessons_completed: number }>(db, tester, "select lessons_completed from public.course_catalogue()");
    expect(mine.rows[0].lessons_completed).toBe(20);
  });
});
