/**
 * Seconds of a video actually played, as a string of "0"/"1" (one character per
 * second), the format stored by public.record_video_view. Pure helpers shared
 * by the player and tests.
 */

export const REQUIRED_PERCENT = 90;
export const MAX_SECONDS = 3600;

/** OR of two viewing strings, cut or padded to `duration` seconds. */
export function mergeWatched(a: string, b: string, duration: number): string {
  const n = Math.max(0, Math.min(MAX_SECONDS, Math.round(duration)));
  let out = "";
  for (let i = 0; i < n; i++) out += a[i] === "1" || b[i] === "1" ? "1" : "0";
  return out;
}

export function watchedSeconds(watched: string): number {
  let n = 0;
  for (const c of watched) if (c === "1") n++;
  return n;
}

export function watchedPercent(watched: string, duration: number): number {
  if (!duration) return 0;
  return Math.min(100, Math.floor((100 * watchedSeconds(watched)) / Math.round(duration)));
}

export function canComplete(watched: string, duration: number): boolean {
  return duration > 0 && watchedSeconds(watched) * 100 >= Math.round(duration) * REQUIRED_PERCENT;
}

/**
 * Marks the seconds between two consecutive player readings as watched, only
 * when playback moved forward normally (not a jump). `maxStep` allows for the
 * polling interval at up to 2× speed.
 */
export function markPlayed(watched: string, from: number, to: number, duration: number, maxStep = 2.6): string {
  const n = Math.min(MAX_SECONDS, Math.round(duration));
  if (!(to > from) || to - from > maxStep || n <= 0) return watched.padEnd(n, "0").slice(0, n);
  const chars = watched.padEnd(n, "0").slice(0, n).split("");
  for (let s = Math.floor(from); s < Math.ceil(to) && s < n; s++) chars[s] = "1";
  return chars.join("");
}
