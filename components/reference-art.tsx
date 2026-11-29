"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

type FilmAPI = {
  play(): void;
  pause(): void;
  seekTo(frame: number): void;
  getCurrentFrame(): number;
  addEventListener(
    name: string,
    listener: (event: { detail?: { frame?: number } }) => void,
  ): void;
  removeEventListener(
    name: string,
    listener: (event: { detail?: { frame?: number } }) => void,
  ): void;
};
type OriginalFilmProps = {
  apiRef: React.RefObject<FilmAPI | null>;
  initialFrame: number;
  label: string;
  onReady?: () => void;
};

/** The source site's exact exploded GPU scene, including its shader, geometry,
 * fan animation, packet traces, pointer response, and reduced-motion behavior.
 */
export function ReferenceHeroArt() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let teardown: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    const element = host.current;
    if (!element) return;
    observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer?.disconnect();
      import("../lib/reference-art/hero.mjs").then(
        ({ default: illustration }) => {
          if (disposed) return;
          try {
            teardown = illustration.mountGpuArt(element, {
              reducedMotion: window.matchMedia(
                "(prefers-reduced-motion: reduce)",
              ).matches,
            });
            element.dataset.ready = "";
          } catch (error) {
            console.error(
              "The reference GPU illustration failed to initialize.",
              error,
            );
          }
        },
      );
    });
    observer.observe(element);
    return () => {
      disposed = true;
      observer?.disconnect();
      teardown?.();
    };
  }, []);
  return (
    <div
      ref={host}
      aria-hidden="true"
      className="absolute inset-0"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

/** Exact 420-frame source composition. The parent owns the existing film
 * controls; this component forwards frame changes and accepts chapter seeks.
 */
export function ReferenceJobFilm({
  frame,
  playing = false,
  onFrame,
}: {
  frame?: number;
  playing?: boolean;
  onFrame?: (frame: number) => void;
}) {
  const [Film, setFilm] =
    useState<React.ComponentType<OriginalFilmProps> | null>(null);
  const [ready, setReady] = useState(false);
  const api = useRef<FilmAPI | null>(null);
  const handleReady = useCallback(() => setReady(true), []);
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;
  useEffect(() => {
    let cancelled = false;
    import("../lib/reference-art/film.mjs").then(
      ({ default: illustration }) => {
        if (!cancelled) setFilm(() => illustration.default);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!ready || !api.current) return;
    if (playing) api.current.play();
    else api.current.pause();
  }, [playing, ready]);
  useEffect(() => {
    if (ready && api.current && typeof frame === "number") {
      const bounded = Math.max(0, Math.min(419, Math.round(frame || 18)));
      if (Math.abs(api.current.getCurrentFrame() - bounded) > 1)
        api.current.seekTo(bounded);
    }
  }, [frame, ready]);
  useEffect(() => {
    const player = api.current;
    if (!ready || !player) return;
    const listener = (event: { detail?: { frame?: number } }) => {
      const currentFrame = event.detail?.frame;
      if (typeof currentFrame === "number") onFrameRef.current?.(currentFrame);
    };
    player.addEventListener("frameupdate", listener);
    return () => player.removeEventListener("frameupdate", listener);
  }, [ready]);
  return Film ? (
    <Film
      apiRef={api}
      initialFrame={frame || 18}
      label="Animated film of one REST job: submit, match, run, verify, and settle."
      onReady={handleReady}
    />
  ) : (
    <div className="size-full bg-gray-950" />
  );
}
