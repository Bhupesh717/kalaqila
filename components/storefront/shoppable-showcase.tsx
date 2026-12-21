"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  normalizeShowcaseConfig,
  type StorefrontSection,
} from "@/src/lib/store/sections";

export function ShoppableShowcase({
  section,
}: {
  section?: StorefrontSection | null;
}) {
  const config = normalizeShowcaseConfig(
    section?.config && typeof section.config === "object"
      ? (section.config as Record<string, unknown>)
      : null,
  );

  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [paused, setPaused] = useState(!config.autoPlay);
  const [muted, setMuted] = useState(config.muted);

  useEffect(() => {
    if (shouldLoadVideo || !config.videoUrl) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldLoadVideo(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadVideo, config.videoUrl]);

  useEffect(() => {
    setMuted(config.muted);
    if (videoRef.current) {
      videoRef.current.muted = config.muted;
    }
  }, [config.muted]);

  useEffect(() => {
    setPaused(!config.autoPlay);
  }, [config.autoPlay, config.videoUrl]);

  if (section && !section.isActive) {
    return null;
  }

  if (!config.videoUrl) {
    return null;
  }

  function togglePlayback(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    if (!shouldLoadVideo) setShouldLoadVideo(true);
    if (video.paused) {
      void video.play();
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  }

  function toggleMute(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  const hasCaption = Boolean(config.heading || config.subheading);
  const isExternalLink = /^https?:\/\//i.test(config.linkUrl);

  const innerContent = (
    <div className="relative aspect-video max-h-[78vh] w-full overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm">
      <video
        key={config.videoUrl}
        ref={videoRef}
        src={shouldLoadVideo ? config.videoUrl : undefined}
        poster={config.posterUrl || undefined}
        autoPlay={shouldLoadVideo && config.autoPlay}
        muted={muted}
        loop={config.loop}
        playsInline
        preload={shouldLoadVideo ? "metadata" : "none"}
        className="absolute inset-0 size-full object-cover object-top"
      />

      {(hasCaption || config.showControls) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
        />
      )}

      {hasCaption && (
        <div className="pointer-events-none absolute bottom-4 left-4 right-24 sm:bottom-6 sm:left-6">
          {config.heading && (
            <h2 className="font-serif text-xl text-white drop-shadow sm:text-3xl">
              {config.heading}
            </h2>
          )}
          {config.subheading && (
            <p className="mt-1 max-w-xl text-xs text-white/90 drop-shadow sm:text-sm">
              {config.subheading}
            </p>
          )}
        </div>
      )}

      {config.showControls && (
        <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2 sm:bottom-5 sm:right-6">
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={paused ? "Play video" : "Pause video"}
            className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-primary/75 text-white backdrop-blur-sm transition hover:bg-primary"
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="flex size-9 items-center justify-center rounded-full border border-white/25 bg-primary/75 text-white backdrop-blur-sm transition hover:bg-primary"
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      aria-label={config.ariaLabel}
      className="container mx-auto px-4 py-8 sm:px-6 sm:py-12"
    >
      {config.linkUrl ? (
        isExternalLink ? (
          <a
            href={config.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            {innerContent}
          </a>
        ) : (
          <Link href={config.linkUrl} className="block">
            {innerContent}
          </Link>
        )
      ) : (
        innerContent
      )}
    </section>
  );
}
