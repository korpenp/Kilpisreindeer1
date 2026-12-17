"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./hero-media.module.css";

const slides = [
  {
    label: "Snowy reindeer",
    video: "/farm/krein-snowy-reindeer-hero-loop.mp4",
    poster: "/farm/krein-snowy-reindeer-poster.webp",
    position: "center 36%",
  },
  {
    label: "Night sleigh",
    video: "/farm/krein-night-sleigh-hero-loop.mp4",
    poster: "/farm/krein-night-sleigh-poster.webp",
    position: "center 42%",
  },
  {
    label: "Reindeer visit",
    video: "/farm/krein-reindeer-visit-hero-loop.mp4",
    poster: "/farm/krein-reindeer-visit-poster.webp",
    position: "center 33%",
  },
  {
    label: "Sunset photo",
    video: null,
    poster: "/farm/krein-sunset-reindeer.webp",
    position: "center 48%",
  },
  {
    label: "Existing loop",
    video: "/farm/three-video-hero-loop.mp4",
    poster: "/farm/feeding-winter.webp",
    position: "center 62%",
  },
] as const;

function subscribeToMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function HeroMedia() {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const [selected, setSelected] = useState(0);
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const slide = reducedMotion ? slides[3] : slides[selected];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    video.play().catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => { cancelled = true; };
  }, [selected, reducedMotion, failed]);

  useEffect(() => {
    if (reducedMotion) return;
    // Photos and failed videos remain visible briefly before continuing the loop.
    // Also advance if a video cannot load or stalls indefinitely.
    const timeout = window.setTimeout(() => {
      setSelected((current) => (current + 1) % slides.length);
      setFailed(false);
    }, !slide.video || failed ? 7000 : 45000);
    return () => window.clearTimeout(timeout);
  }, [selected, reducedMotion, slide.video, failed]);

  function advance() {
    setSelected((current) => (current + 1) % slides.length);
    setFailed(false);
  }

  return (
    <div className={styles.media} aria-hidden="true">
      <Image
        key={slide.poster}
        src={slide.poster}
        alt=""
        fill
        unoptimized
        priority
        sizes="100vw"
        className={styles.poster}
        style={{ objectPosition: slide.position }}
      />
      {slide.video && !failed && !reducedMotion ? (
        <video
          key={slide.video}
          ref={videoRef}
          className={styles.video}
          style={{ objectPosition: slide.position }}
          src={slide.video}
          poster={slide.poster}
          autoPlay
          muted
          playsInline
          preload="metadata"
          onEnded={advance}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  );
}
