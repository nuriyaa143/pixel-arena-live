"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

export default function VideoIntro({ onVisibilityChange }: { onVisibilityChange: (visible: boolean) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const visible = useRef<boolean | null>(null);
  const frame = useRef<HTMLImageElement>(null);
  const lastFrame = useRef(0);
  const frameRequest = useRef<HTMLImageElement | null>(null);

  const followScroll = useCallback(() => {
    const element = overlay.current;
    const bounds = track.current?.getBoundingClientRect();
    const clip = video.current;
    if (!element || !bounds?.height) return;

    const progress = Math.max(0, Math.min(-bounds.top / bounds.height, 1));
    element.style.setProperty("--progress", String(progress));

    const active = bounds.bottom > 1;
    if (visible.current !== active) {
      const hadFocus = element.contains(document.activeElement);
      visible.current = active;
      element.inert = !active;
      element.toggleAttribute("hidden", !active);
      onVisibilityChange(active);
      if (active && !window.matchMedia("(pointer: coarse)").matches) element.focus({ preventScroll: true });
      else if (hadFocus) window.requestAnimationFrame(() => {
        if (!visible.current) document.getElementById("hero-heading")?.focus({ preventScroll: true });
      });
    }

    const mobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (mobile && frame.current && !reduced) {
      const index = 1 + Math.round(progress * 119);
      if (index !== lastFrame.current) {
        lastFrame.current = index;
        const next = new Image();
        frameRequest.current = next;
        next.onload = () => {
          if (frameRequest.current === next && frame.current) frame.current.src = next.src;
        };
        next.src = `/intro-frames/${String(index).padStart(3, "0")}.jpg`;
      }
    }
    if (!mobile && clip && !clip.seeking && Number.isFinite(clip.duration) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Give the walk to the portal more scroll distance than the closing city shot.
      const end = Math.max(0, clip.duration - 0.05);
      const walkEnd = Math.min(4, end);
      const time = progress <= 0.62
        ? progress / 0.62 * walkEnd
        : walkEnd + Math.min((progress - 0.62) / 0.34, 1) * (end - walkEnd);
      if (Math.abs(clip.currentTime - time) > 0.025) clip.currentTime = time;
    }
  }, [onVisibilityChange]);

  useEffect(() => {
    followScroll();
    window.addEventListener("scroll", followScroll, { passive: true });
    window.addEventListener("resize", followScroll);
    return () => {
      window.removeEventListener("scroll", followScroll);
      window.removeEventListener("resize", followScroll);
      frameRequest.current = null;
    };
  }, [followScroll]);

  function enterArena(behavior: ScrollBehavior) {
    const bounds = track.current?.getBoundingClientRect();
    if (bounds) window.scrollTo({ top: Math.ceil(window.scrollY + bounds.bottom), behavior });
  }

  return <div className="intro-track" ref={track}>
    <div
      className="intro"
      ref={overlay}
      tabIndex={0}
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      lang="en"
      onKeyDown={(event) => {
        if (event.key === "Escape") enterArena("instant");
      }}
    >
        <div className="intro-frame">
          <img ref={frame} className="intro-mobile-frame" src="/intro-poster.webp" alt="" aria-hidden="true" />
          <video
            ref={video}
            src="/intro.mp4"
            poster="/intro-poster.webp"
            preload="metadata"
            muted
            playsInline
            aria-hidden="true"
            onLoadedMetadata={followScroll}
            onSeeked={followScroll}
          />
          <div className="intro-shade" aria-hidden="true" />
          <div className="intro-header">
            <div className="intro-logo"><img src="/mark.svg" alt="" width="38" height="38" /> PIXEL <span>ARENA</span></div>
            <button type="button" className="skip" onClick={() => enterArena("instant")}>Skip Intro <ArrowRight size={15} /></button>
          </div>
          <h1 className="intro-title" id="intro-title">
            LEAVE REALITY <span>ENTER YOUR WORLD</span>
          </h1>
          <button type="button" className="intro-scroll" onClick={() => {
            enterArena(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
          }}>
            Scroll to enter <ArrowDown size={19} />
          </button>
          <div className="intro-progress" aria-hidden="true" />
        </div>
    </div>
  </div>;
}
