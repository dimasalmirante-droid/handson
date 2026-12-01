/**
 * "Preparação para o Trabalho": lesson ids and correct answers, shared by the
 * learning tests. Module 1: 20261123000200. Module 2: 20261201000100. Modules 3 to 6: 20261201000300.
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

/** Modules 3 to 6 (20261201000300): reading, exercise and quiz each. */
export const LATER = [
  { readings: ["a1f0c0de-0000-4000-8000-000000000209", "a1f0c0de-0000-4000-8000-000000000210"], quiz: "a1f0c0de-0000-4000-8000-000000000211", answers: [1, 2, 1, 2, 1, 1, 2, 1, 1, 2] },
  { readings: ["a1f0c0de-0000-4000-8000-000000000212", "a1f0c0de-0000-4000-8000-000000000213"], quiz: "a1f0c0de-0000-4000-8000-000000000214", answers: [1, 1, 2, 2, 1, 2, 1, 1, 1, 1] },
  { readings: ["a1f0c0de-0000-4000-8000-000000000215", "a1f0c0de-0000-4000-8000-000000000216"], quiz: "a1f0c0de-0000-4000-8000-000000000217", answers: [1, 1, 1, 2, 1, 2, 1, 1, 1, 1] },
  { readings: ["a1f0c0de-0000-4000-8000-000000000218", "a1f0c0de-0000-4000-8000-000000000219"], quiz: "a1f0c0de-0000-4000-8000-000000000220", answers: [1, 1, 1, 2, 1, 1, 1, 1, 1, 1] },
];

type QuizResult = { score: number; passed: boolean; course_completed: boolean };

async function completeModule(db: PGlite, student: string, m: { readings: string[]; quiz: string; answers: number[] }): Promise<QuizResult> {
  for (const id of m.readings) await as(db, student, "select public.complete_lesson($1)", [id]);
  const { rows } = await as<{ r: QuizResult }>(db, student, "select public.submit_quiz($1, $2::smallint[]) r", [m.quiz, m.answers]);
  return rows[0].r;
}

/** Completes module 2 for a student who has finished module 1; returns submit_quiz()'s result. */
export async function completeModule2(db: PGlite, student: string) {
  return completeModule(db, student, M2);
}

/** Completes modules 2 to 6 after module 1; returns the last quiz result. */
export async function completeRest(db: PGlite, student: string) {
  let last = await completeModule2(db, student);
  for (const m of LATER) last = await completeModule(db, student, m);
  return last;
}
