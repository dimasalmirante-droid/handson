/**
 * Migrations 20261201000100 to 20261201000300 on a database where a student had already finished
 * the course when it had only module 1: the completion moves to the history,
 * lesson progress stays, and the course completes again after module 2.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigrations, as, createDb, expectDenied, makeAdmin, signUp } from "./harness";
import { COURSE, completeRest, M1 } from "./lms-course-fixture";

let db: PGlite;
let finished: string;
let reviewer: string;

beforeAll(async () => {
  db = await createDb({ upTo: "20261130000100" });
  finished = await signUp(db, { email: "finished@example.com", meta: { first_name: "Sara", surname: "Mucavele" } });
  reviewer = await signUp(db, { email: "reviewer@handson.cloud" });
  await makeAdmin(db, reviewer, "reviewer");
  await as(db, finished, "select public.redeem_course_voucher('PILOTO-HANDSON')");
  await as(db, finished, "select public.complete_lesson($1)", [M1.reading]);
  await as(db, finished, "select public.complete_lesson($1)", [M1.exercise]);
  const { rows } = await as<{ r: { course_completed: boolean } }>(
    db, finished, "select public.submit_quiz($1, $2::smallint[]) r", [M1.quiz, M1.answers],
  );
  expect(rows[0].r.course_completed).toBe(true);
  await applyMigrations(db, { after: "20261130000100" });
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("adding module 2 to a course already completed", () => {
  it("raises the course version and uses one badge for the whole course", async () => {
    const { rows } = await db.query<{ version: number; badge_name: string }>("select version, badge_name from public.courses where id = $1", [COURSE]);
    expect(rows[0]).toEqual({ version: 3, badge_name: "Preparação para o Trabalho" });
  });

  it("moves the earlier completion to the history and keeps lesson progress", async () => {
    const current = await db.query("select 1 from public.course_completions where user_id = $1", [finished]);
    expect(current.rows).toHaveLength(0);
    const history = await db.query<{ course_version: number }>("select course_version from public.course_completion_history where user_id = $1", [finished]);
    expect(history.rows).toEqual([{ course_version: 1 }]);
    const { rows } = await as<{ lessons_total: number; lessons_completed: number; completed_at: string | null }>(
      db, finished, "select lessons_total, lessons_completed, completed_at from public.course_catalogue()",
    );
    expect(rows).toEqual([{ lessons_total: 20, lessons_completed: 3, completed_at: null }]);
  });

  it("lets only administrators read the history", async () => {
    const own = await as(db, finished, "select * from public.course_completion_history");
    expect(own.rows).toHaveLength(0);
    const admin = await as(db, reviewer, "select * from public.course_completion_history");
    expect(admin.rows).toHaveLength(1);
    await expectDenied(db, finished, "insert into public.course_completion_history (user_id, course_id, course_version, completed_at) values ($1, $2, 1, now())", [finished, COURSE]);
  });

  it("completes the course again at the current version after modules 2 to 6", async () => {
    await expect(completeRest(db, finished)).resolves.toMatchObject({ passed: true, course_completed: true });
    const { rows } = await db.query<{ course_version: number }>("select course_version from public.course_completions where user_id = $1", [finished]);
    expect(rows).toEqual([{ course_version: 3 }]);
  });
});
