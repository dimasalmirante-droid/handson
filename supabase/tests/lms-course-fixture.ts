/**
 * "Preparação para o Trabalho": lesson ids and correct answers, shared by the
 * learning tests. Module 1: 20261123000200. Module 2: 20261201000100.
 */
import type { PGlite } from "@electric-sql/pglite";
import { as } from "./harness";

export const COURSE = "a1f0c0de-0000-4000-8000-000000000001";
export const SLUG = "preparacao-para-o-trabalho-piloto";

export const M1 = {
  reading: "a1f0c0de-0000-4000-8000-000000000201",
  exercise: "a1f0c0de-0000-4000-8000-000000000202",
  quiz: "a1f0c0de-0000-4000-8000-000000000203",
  answers: [1, 2, 3, 0, 3, 0, 2, 3],
};

export const M2 = {
  readings: [
    "a1f0c0de-0000-4000-8000-000000000204",
    "a1f0c0de-0000-4000-8000-000000000205",
    "a1f0c0de-0000-4000-8000-000000000206",
    "a1f0c0de-0000-4000-8000-000000000207",
  ],
  quiz: "a1f0c0de-0000-4000-8000-000000000208",
  answers: [1, 2, 2, 1, 1, 2, 2, 1, 1, 1],
};

/** Completes module 2 for a student who has finished module 1; returns submit_quiz()'s result. */
export async function completeModule2(db: PGlite, student: string) {
  for (const id of M2.readings) await as(db, student, "select public.complete_lesson($1)", [id]);
  const { rows } = await as<{ r: { score: number; passed: boolean; course_completed: boolean } }>(
    db, student, "select public.submit_quiz($1, $2::smallint[]) r", [M2.quiz, M2.answers],
  );
  return rows[0].r;
}
