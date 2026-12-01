/**
 * Certificates of completion (migration 20261201000400): issued only after the
 * current course version is completed, one per version, verifiable by code by
 * anyone, revocable only by administrators, never writable by clients.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { as, createDb, expectDenied, makeAdmin, signUp } from "./harness";
import { COURSE, M1, completeRest } from "./lms-course-fixture";

let db: PGlite;
let amina: string;
let delcio: string;
let reviewer: string;
let admin: string;

type Issued = { code: string; recipient_name: string; course_title: string; course_description: string | null; issued_at: string; revoked: boolean };

async function finishModule1(student: string) {
  await as(db, student, "select public.redeem_course_voucher('PILOTO-HANDSON')");
  await as(db, student, "select public.complete_lesson($1)", [M1.reading]);
  await as(db, student, "select public.complete_lesson($1)", [M1.exercise]);
  await as(db, student, "select public.submit_quiz($1, $2::smallint[])", [M1.quiz, M1.answers]);
}

beforeAll(async () => {
  db = await createDb();
  amina = await signUp(db, { email: "amina@example.com", meta: { first_name: "Amina", surname: "Macuácua" } });
  delcio = await signUp(db, { email: "delcio@example.com", meta: { first_name: "Délcio", surname: "Nhantumbo" } });
  reviewer = await signUp(db, { email: "reviewer@handson.cloud" });
  admin = await signUp(db, { email: "admin@handson.cloud" });
  await makeAdmin(db, reviewer, "reviewer");
  await makeAdmin(db, admin, "admin");
  await db.query("update public.profiles set middle_name = 'José' where id = $1", [amina]);
  await finishModule1(amina);
  await finishModule1(delcio);
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("course certificates", () => {
  it("are refused before the course is completed", async () => {
    await expectDenied(db, amina, "select public.issue_course_certificate($1)", [COURSE], /Course not completed/);
  });

  it("are issued once per course version, with the full name and a public code", async () => {
    await completeRest(db, amina);
    const first = await as<{ r: Issued }>(db, amina, "select public.issue_course_certificate($1) r", [COURSE]);
    const again = await as<{ r: Issued }>(db, amina, "select public.issue_course_certificate($1) r", [COURSE]);
    expect(first.rows[0].r).toMatchObject({
      recipient_name: "Amina José Macuácua",
      course_title: "Passaporte Profissional",
      course_description: expect.stringContaining("Programa de preparação para o mercado de trabalho"),
      revoked: false,
    });
    expect(first.rows[0].r.code).toMatch(/^HS-\d{4}-\d{6}$/);
    expect(again.rows[0].r.code).toBe(first.rows[0].r.code);
  });

  it("can be verified by anyone, showing only what the certificate shows", async () => {
    const { rows: mine } = await as<{ code: string }>(db, amina, "select code from public.course_certificates");
    const code = mine[0].code;
    const { rows } = await as<{ v: Record<string, unknown> }>(db, null, "select public.verify_course_certificate($1) v", [` ${code.toLowerCase()} `]);
    expect(rows[0].v).toEqual({
      code,
      recipient_name: "Amina José Macuácua",
      course_title: "Passaporte Profissional",
      issued_at: expect.any(String),
      status: "valid",
    });
    const unknown = await as<{ v: unknown }>(db, null, "select public.verify_course_certificate('HS-2026-999999') v");
    expect(unknown.rows[0].v).toBeNull();
  });

  it("are private to each student and never written by clients", async () => {
    const other = await as(db, delcio, "select * from public.course_certificates");
    expect(other.rows).toHaveLength(0);
    await expectDenied(db, delcio, "insert into public.course_certificates (code, user_id, course_id, course_version, recipient_name, course_title) values ('HS-2026-000999', $1, $2, 3, 'Falso Nome', 'Curso')", [delcio, COURSE]);
    await expectDenied(db, amina, "update public.course_certificates set recipient_name = 'Outra Pessoa'");
    await expectDenied(db, null, "select public.issue_course_certificate($1)", [COURSE]);
  });

  it("need a name on the profile", async () => {
    await completeRest(db, delcio);
    await db.query("update public.profiles set first_name = null, middle_name = null, surname = null where id = $1", [delcio]);
    await expectDenied(db, delcio, "select public.issue_course_certificate($1)", [COURSE], /Add your name/);
  });

  it("are revoked only by administrators, with a reason, and then verify as revoked", async () => {
    const { rows } = await as<{ code: string }>(db, admin, "select code from public.course_certificates where user_id = $1", [amina]);
    const code = rows[0].code;
    await expectDenied(db, amina, "select public.admin_revoke_course_certificate($1, 'teste')", [code], /Not authorised/);
    await expectDenied(db, reviewer, "select public.admin_revoke_course_certificate($1, 'teste')", [code], /Not authorised/);
    await expectDenied(db, admin, "select public.admin_revoke_course_certificate($1, '')", [code], /Give a reason/);
    await as(db, admin, "select public.admin_revoke_course_certificate($1, 'Emitido por engano')", [code]);
    const { rows: v } = await as<{ v: { status: string } }>(db, null, "select public.verify_course_certificate($1) v", [code]);
    expect(v[0].v.status).toBe("revoked");
    const reread = await as<{ r: Issued }>(db, amina, "select public.issue_course_certificate($1) r", [COURSE]);
    expect(reread.rows[0].r).toMatchObject({ code, revoked: true });
  });
});
