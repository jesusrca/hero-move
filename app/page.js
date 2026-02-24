'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Observer } from 'gsap/Observer';
import MuxPlayer from '@mux/mux-player-react';
import WORDS from './data/words.json';

gsap.registerPlugin(Observer);
const MUX_PLAYBACK_ID = process.env.NEXT_PUBLIC_MUX_PLAYBACK_ID;

export default function HomePage() {
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);
  const wordRefs = useRef([]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const textTl = gsap.timeline({ paused: true });
    const exitScale = window.innerWidth < 768 ? 6.5 : 9;
    const baseSpeed = 0.00045;
    const maxBoost = 0.0032;
    const boostDecay = 0.93;
    const gestureScale = 0.0000065;
    const state = { p: 0, boost: 0 };
    let maxVideoTime = 0;

    wordRefs.current.forEach((wordEl, index) => {
      if (!wordEl) return;
      const step = 1 / WORDS.length;
      const appearStart = index * step;
      const appearEnd = appearStart + step * 0.75;

      textTl.fromTo(
        wordEl,
        { opacity: 0, scale: 0.25 },
        { opacity: 1, scale: 1, duration: step * 0.3, ease: 'power2.out' },
        appearStart,
      );

      textTl.to(
        wordEl,
        {
          scale: exitScale,
          opacity: 0,
          duration: step * 0.45,
          ease: 'power2.in',
        },
        appearEnd,
      );
    });
    textTl.totalProgress(0);

    const render = () => {
      const wrapped = gsap.utils.wrap(0, 1, state.p);
      textTl.totalProgress(wrapped);
      if (maxVideoTime > 0) video.currentTime = wrapped * maxVideoTime;
    };

    const onTick = () => {
      const ratio = gsap.ticker.deltaRatio(60);
      state.p += (baseSpeed + state.boost) * ratio;
      state.boost *= Math.pow(boostDecay, ratio);
      render();
    };

    const setVideoDuration = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      maxVideoTime = Math.max(video.duration - 0.05, 0);
      render();
    };

    if (video.readyState >= 1) setVideoDuration();
    else video.addEventListener('loadedmetadata', setVideoDuration, { once: true });

    const observer = Observer.create({
      target: window,
      type: 'wheel,touch,pointer',
      wheelSpeed: -1,
      tolerance: 2,
      preventDefault: true,
      onChangeY: (self) => {
        state.boost += self.deltaY * gestureScale;
        state.boost = gsap.utils.clamp(-maxBoost, maxBoost, state.boost);
      },
    });

    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      observer.kill();
      textTl.kill();
    };
  }, []);

  return (
    <main className="bg-black text-white">
      <section ref={wrapperRef} className="relative h-screen">
        <div className="sticky top-0 h-screen overflow-hidden">
          {MUX_PLAYBACK_ID ? (
            <MuxPlayer
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              playbackId={MUX_PLAYBACK_ID}
              streamType="on-demand"
              muted
              playsInline
              preload="auto"
              autoPlay
            />
          ) : (
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              src="/hero-video.mov"
              muted
              playsInline
              preload="auto"
            />
          )}

          <div className="absolute inset-0 z-10 bg-black/30" />

          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            {WORDS.map((word, index) => (
              <h1
                key={`${word}-${index}`}
                ref={(el) => {
                  wordRefs.current[index] = el;
                }}
                className="absolute px-4 text-center font-display text-[clamp(2.25rem,14vw,10rem)] font-black uppercase leading-[0.85] tracking-tight text-white"
                style={{ opacity: 0 }}
              >
                {word}
              </h1>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
