/**
 * Required video viewing (migration 20261202000200): a video lesson completes
 * only after 90% of its seconds were actually played (merged across sessions),
 * or after a recorded playback failure. Text lessons are unchanged.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { as, createDb, expectDenied, makeAdmin, signUp } from "./harness";

let db: PGlite;
let amina: string;
let delcio: string;
let admin: string;
let video: string;
let text: string;
let other: string;
let course: string;

type View = { watched: string; watched_seconds: number; duration_seconds: number; percent: number; can_complete: boolean };

/** "1" for each second in [from, to), "0" elsewhere, over `length` seconds. */
const seconds = (length: number, from: number, to: number) =>
  Array.from({ length }, (_, i) => (i >= from && i < to ? "1" : "0")).join("");

beforeAll(async () => {
  db = await createDb();
  amina = await signUp(db, { email: "amina@example.com" });
  delcio = await signUp(db, { email: "delcio@example.com" });
  admin = await signUp(db, { email: "admin@handson.cloud" });
  await makeAdmin(db, admin, "admin");
  const { rows: c } = await db.query<{ id: string }>(
    `insert into public.courses (slug, title, status, published_at, audience, sequential, badge_name)
     values ('curso-video', 'Curso com vídeo', 'published', now(), 'all_students', false, 'Vídeo') returning id`,
  );
  course = c[0].id;
  const { rows: m } = await db.query<{ id: string }>("insert into public.course_modules (course_id, position, title) values ($1, 1, 'Módulo') returning id", [c[0].id]);
  const lesson = async (position: number, type: string) => {
    const { rows } = await db.query<{ id: string }>(
      `insert into public.course_lessons (module_id, position, title, lesson_type, video_url, body)
       values ($1, $2, $3, $4::public.lesson_type, case when $4 = 'video' then 'https://www.youtube.com/watch?v=abcdefghijk' end, 'Texto') returning id`,
      [m[0].id, position, `Lição ${position}`, type],
    );
    return rows[0].id;
  };
  video = await lesson(1, "video");
  text = await lesson(2, "text");
  other = await lesson(3, "video");
}, 60_000);

afterAll(async () => {
  await db?.close();
});

describe("video viewing", () => {
  it("cannot complete a video lesson without watching", async () => {
    await expectDenied(db, amina, "select public.complete_lesson($1)", [video], /Watch the video to the end/);
  });

  it("merges sessions, counts each second once and ignores anything past the end", async () => {
    const first = await as<{ r: View }>(db, amina, "select public.record_video_view($1, $2, 100) r", [video, seconds(100, 0, 50)]);
    expect(first.rows[0].r).toMatchObject({ watched_seconds: 50, duration_seconds: 100, percent: 50, can_complete: false });
    // Rewatching the first half adds nothing.
    const again = await as<{ r: View }>(db, amina, "select public.record_video_view($1, $2, 100) r", [video, seconds(100, 10, 40)]);
    expect(again.rows[0].r.watched_seconds).toBe(50);
    // A later session covers 50–89 and reports a few seconds beyond the end.
    const later = await as<{ r: View }>(db, amina, "select public.record_video_view($1, $2, 104) r", [video, seconds(104, 50, 104)]);
    expect(later.rows[0].r).toMatchObject({ watched_seconds: 100, duration_seconds: 100, percent: 100, can_complete: true });
  });

  it("completes at 90%, not before", async () => {
    await as(db, delcio, "select public.record_video_view($1, $2, 100)", [video, seconds(100, 0, 89)]);
    await expectDenied(db, delcio, "select public.complete_lesson($1)", [video], /Watch the video to the end/);
    await as(db, delcio, "select public.record_video_view($1, $2, 100)", [video, seconds(100, 89, 90)]);
    await as(db, delcio, "select public.complete_lesson($1)", [video]);
    await as(db, amina, "select public.complete_lesson($1)", [video]);
  });

  it("lets a student complete by reading when the video cannot be played", async () => {
    await expectDenied(db, amina, "select public.complete_lesson($1)", [other], /Watch the video/);
    await as(db, amina, "select public.mark_video_unavailable($1)", [other]);
    await as(db, amina, "select public.complete_lesson($1)", [other]);
  });

  it("leaves text lessons unchanged and refuses viewing data for them", async () => {
    await as(db, amina, "select public.complete_lesson($1)", [text]);
    await expectDenied(db, amina, "select public.record_video_view($1, '1', 10)", [text], /Not a video lesson/);
  });

  it("rejects malformed viewing data", async () => {
    await expectDenied(db, delcio, "select public.record_video_view($1, 'abc', 10)", [other], /Invalid viewing data/);
    await expectDenied(db, delcio, "select public.record_video_view($1, '1', 0)", [other], /Invalid duration/);
    await expectDenied(db, delcio, "select public.record_video_view($1, '1', 7200)", [other], /Invalid duration/);
  });

  it("keeps each student's views private, readable by administrators, never written directly", async () => {
    const own = await as<{ user_id: string }>(db, delcio, "select user_id from public.lesson_video_views");
    expect(new Set(own.rows.map((r) => r.user_id))).toEqual(new Set([delcio]));
    const all = await as(db, admin, "select * from public.lesson_video_views where lesson_id = $1", [video]);
    expect(all.rows).toHaveLength(2);
    await expectDenied(db, delcio, "update public.lesson_video_views set watched = '1111' where user_id = $1", [delcio]);
    await expectDenied(db, null, "select public.record_video_view($1, '1', 10)", [video]);
  });

  it("summarises, per video lesson, how many students reached the required share", async () => {
    type Row = { lesson_id: string; viewers: number; reached: number };
    const { rows } = await as<Row>(db, admin, "select * from public.admin_video_viewing($1) order by lesson_id", [course]);
    const byLesson = Object.fromEntries(rows.map((r) => [r.lesson_id, r]));
    expect(byLesson[video]).toMatchObject({ viewers: 2, reached: 2 });
    expect(byLesson[other]).toMatchObject({ viewers: 1, reached: 0 });
    // A student only ever counts their own row.
    const own = await as<Row>(db, delcio, "select * from public.admin_video_viewing($1)", [course]);
    expect(own.rows.every((r) => r.viewers <= 1)).toBe(true);
  });
});
