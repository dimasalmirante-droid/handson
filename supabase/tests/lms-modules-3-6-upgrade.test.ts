/**
 * Migration 20261201000300 on a database where a student finished the
 * two-module course (version 2): the completion moves to the history, progress
 * stays at 8 of 20 lessons, and the course completes at version 3 after module 6.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigrations, as, createDb, signUp } from "./harness";
import { COURSE, LATER, M1, completeModule2 } from "./lms-course-fixture";

let db: PGlite;
let student: string;

beforeAll(async () => {
  db = await createDb({ upTo: "20261201000200" });
  student = await signUp(db, { email: "duas@example.com", meta: { first_name: "Neusa", surname: "Sitoe" } });
  await as(db, student, "select public.redeem_course_voucher('PILOTO-HANDSON')");
  await as(db, student, "select public.complete_lesson($1)", [M1.reading]);
  await as(db, student, "select public.complete_lesson($1)", [M1.exercise]);
  await as(db, student, "select public.submit_quiz($1, $2::smallint[])", [M1.quiz, M1.answers]);
  const done = await completeModule2(db, student);
  expect(done.course_completed).toBe(true);
  await applyMigrations(db, { after: "20261201000200" });
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("adding modules 3 to 6 to a course completed at version 2", () => {
  it("moves the version-2 completion to the history and keeps progress", async () => {
    const history = await db.query<{ course_version: number }>("select course_version from public.course_completion_history where user_id = $1", [student]);
    expect(history.rows).toEqual([{ course_version: 2 }]);
    const { rows } = await as<{ lessons_total: number; lessons_completed: number; completed_at: string | null; summary: string }>(
      db, student, "select lessons_total, lessons_completed, completed_at, summary from public.course_catalogue()",
    );
    expect(rows[0]).toMatchObject({ lessons_total: 20, lessons_completed: 8, completed_at: null });
    expect(rows[0].summary).toContain("Disponíveis: Módulos 1 a 6.");
  });

  it("needs 8 of 10 in each new quiz", async () => {
    const m3 = LATER[0];
    for (const id of m3.readings) await as(db, student, "select public.complete_lesson($1)", [id]);
    const sevenRight = m3.answers.map((a, i) => (i < 3 ? (a + 1) % 4 : a));
    const { rows } = await as<{ r: { score: number; passed: boolean } }>(db, student, "select public.submit_quiz($1, $2::smallint[]) r", [m3.quiz, sevenRight]);
    expect(rows[0].r).toMatchObject({ score: 70, passed: false });
  });

  it("completes at version 3 after module 6", async () => {
    let last = { course_completed: false };
    for (const m of LATER) {
      for (const id of m.readings) await as(db, student, "select public.complete_lesson($1)", [id]);
      const { rows } = await as<{ r: { course_completed: boolean } }>(db, student, "select public.submit_quiz($1, $2::smallint[]) r", [m.quiz, m.answers]);
      last = rows[0].r;
    }
    expect(last.course_completed).toBe(true);
    const { rows } = await db.query<{ course_version: number }>("select course_version from public.course_completions where user_id = $1 and course_id = $2", [student, COURSE]);
    expect(rows).toEqual([{ course_version: 3 }]);
  });
});
