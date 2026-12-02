"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { completeLesson, markVideoUnavailable, recordVideoView } from "@/app/(app)/dashboard/learning/actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { canComplete, markPlayed, mergeWatched, REQUIRED_PERCENT, watchedPercent } from "@/lib/learning/viewing";
import { T, useT } from "@/i18n/client";

/* Minimal types for the YouTube IFrame Player API (https://developers.google.com/youtube/iframe_api_reference). */
type YTPlayer = {
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  getPlaybackRate(): number;
  destroy(): void;
};
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      host: string;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: { onReady?: () => void; onStateChange?: (e: { data: number }) => void; onError?: (e: { data: number }) => void };
    },
  ) => YTPlayer;
};
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const PLAYING = 1;
const SAVE_EVERY_MS = 10_000;

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    s.onerror = () => {
      apiPromise = null;
      reject(new Error("YouTube API failed to load"));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

/**
 * Video lesson for a student who can progress: plays the video, records the
 * seconds actually watched, and unlocks "complete" at 90%. If the video cannot
 * be played, the full text opens and the lesson can be completed by reading.
 */
export function VideoLesson({
  lessonId,
  courseSlug,
  videoId,
  title,
  initial,
  completed,
  nextHref,
  completedHref,
  sections,
  fullText,
}: {
  lessonId: string;
  courseSlug: string;
  videoId: string;
  title: string;
  initial: { watched: string; duration: number | null; unavailable: boolean };
  completed: boolean;
  nextHref: string;
  completedHref: string;
  /** Pontos-chave, Para usar and A ideia a reter, rendered on the server. */
  sections: ReactNode;
  /** The full lesson text, rendered on the server; shown collapsed. */
  fullText: ReactNode;
}) {
  const t = useT();
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const watched = useRef(initial.watched);
  const duration = useRef(initial.duration ?? 0);
  const last = useRef(0);
  const dirty = useRef(false);
  const [percent, setPercent] = useState(initial.duration ? watchedPercent(initial.watched, initial.duration) : 0);
  const [ready, setReady] = useState(Boolean(initial.duration) && canComplete(initial.watched, initial.duration ?? 0));
  const [unavailable, setUnavailable] = useState(initial.unavailable);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const save = useCallback(async () => {
    if (!dirty.current || !duration.current) return;
    dirty.current = false;
    const r = await recordVideoView(lessonId, watched.current, duration.current);
    if (r.ok && r.data) {
      watched.current = mergeWatched(watched.current, r.data.watched, duration.current);
      setPercent(r.data.percent);
      if (r.data.can_complete) setReady(true);
    } else {
      dirty.current = true;
    }
  }, [lessonId]);

  useEffect(() => {
    let cancelled = false;
    let tick: ReturnType<typeof setInterval> | undefined;
    let flush: ReturnType<typeof setInterval> | undefined;
    const fail = () => {
      if (cancelled) return;
      setUnavailable(true);
      void markVideoUnavailable(lessonId);
    };
    loadApi()
      .then((YT) => {
        if (cancelled || !host.current) return;
        player.current = new YT.Player(host.current, {
          host: "https://www.youtube-nocookie.com",
          videoId,
          playerVars: { rel: 0, modestbranding: 1, playsinline: 1, cc_lang_pref: "pt", hl: "pt" },
          events: {
            onReady: () => {
              const d = player.current?.getDuration() ?? 0;
              if (d > 0 && !duration.current) duration.current = Math.round(d);
            },
            onStateChange: (e) => {
              const p = player.current;
              if (!p) return;
              last.current = p.getCurrentTime();
              if (!duration.current && p.getDuration() > 0) duration.current = Math.round(p.getDuration());
              if (e.data !== PLAYING) void save();
            },
            onError: fail,
          },
        });
        tick = setInterval(() => {
          const p = player.current;
          if (!p || !duration.current) return;
          const now = p.getCurrentTime();
          if (p.getPlayerState() === PLAYING) {
            const rate = p.getPlaybackRate() || 1;
            const next = markPlayed(watched.current, last.current, now, duration.current, rate + 0.8);
            if (next !== watched.current) {
              watched.current = next;
              dirty.current = true;
              setPercent(watchedPercent(next, duration.current));
              if (canComplete(next, duration.current)) setReady(true);
            }
          }
          last.current = now;
        }, 1000);
        flush = setInterval(() => void save(), SAVE_EVERY_MS);
      })
      .catch(fail);
    const onHide = () => {
      if (document.visibilityState === "hidden") void save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      cancelled = true;
      clearInterval(tick);
      clearInterval(flush);
      document.removeEventListener("visibilitychange", onHide);
      void save();
      player.current?.destroy();
      player.current = null;
    };
  }, [lessonId, videoId, save]);

  const unlocked = completed || ready || unavailable;

  return (
    <div className="flex flex-col gap-6">
      {unavailable ? (
        <Alert tone="warning" title={t("The video could not be played")}>
          <T>{"Read the full lesson below. You can complete it by reading."}</T>
        </Alert>
      ) : (
        <div>
          <div className="aspect-video w-full overflow-hidden rounded-[var(--radius-lg)] bg-ink">
            <div ref={host} className="size-full" title={title} />
          </div>
          {!completed && (
            <div className="mt-3">
              <div className="h-2 overflow-hidden rounded-full bg-indigo-soft" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t("Video watched")}>
                <div className="h-full rounded-full bg-indigo transition-[width]" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                {t("Watched: {n}%", { n: percent })} ·{" "}
                {ready ? t("You can complete this lesson.") : t("Watch at least {n}% to complete the lesson.", { n: REQUIRED_PERCENT })}
              </p>
            </div>
          )}
          <p className="mt-1 text-sm text-ink-muted"><T>{"Videos use mobile data. Wi-Fi is recommended."}</T></p>
        </div>
      )}

      {sections}

      {fullText && (
        <details open={unavailable} className="rounded-[var(--radius-lg)] border border-line bg-surface-raised p-5 sm:p-6">
          <summary className="cursor-pointer font-semibold text-indigo">
            <T>{"Read the full lesson"}</T>
          </summary>
          <div className="mt-4">{fullText}</div>
        </details>
      )}

      {completed ? null : (
        <div className="flex flex-col gap-3">
          {error && <Alert tone="danger">{t(error)}</Alert>}
          <div>
            <Button
              disabled={!unlocked}
              loading={pending}
              onClick={() =>
                start(async () => {
                  await save();
                  const r = await completeLesson(lessonId, courseSlug);
                  if (!r.ok) setError(r.error);
                  else router.push(r.data?.courseCompleted ? completedHref : nextHref);
                })
              }
            >
              <T>{"Mark as complete and continue"}</T>
            </Button>
          </div>
          {!unlocked && <p className="text-sm text-ink-muted"><T>{"The button unlocks when you have watched 90% of the video."}</T></p>}
        </div>
      )}
    </div>
  );
}
