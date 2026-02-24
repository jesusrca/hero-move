'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import WORDS from './data/words.json';

gsap.registerPlugin(ScrollTrigger);
const LOOP_WORDS = WORDS.length > 1 ? [...WORDS, WORDS[0]] : WORDS;

export default function HomePage() {
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);
  const wordRefs = useRef([]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const video = videoRef.current;
    if (!wrapper || !video) return;

    const ctx = gsap.context(() => {
      let maxVideoTime = 0;

      const setupVideoTimeline = () => {
        maxVideoTime = Math.max(video.duration - 0.05, 0);

        if (maxVideoTime <= 0) return;

        gsap.to(video, {
          currentTime: maxVideoTime,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      };

      if (video.readyState >= 1) {
        setupVideoTimeline();
      } else {
        video.addEventListener('loadedmetadata', setupVideoTimeline, { once: true });
      }

      const textTl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      wordRefs.current.forEach((wordEl, index) => {
        if (!wordEl) return;
        const exitScale = window.innerWidth < 768 ? 6.5 : 9;

        const step = 1 / LOOP_WORDS.length;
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
    }, wrapper);

    return () => ctx.revert();
  }, []);

  return (
    <main className="bg-black text-white">
      <section ref={wrapperRef} className="relative" style={{ height: `${LOOP_WORDS.length * 120}vh` }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src="/hero-video.mov"
            muted
            playsInline
            preload="auto"
          />

          <div className="absolute inset-0 z-10 bg-black/30" />

          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            {LOOP_WORDS.map((word, index) => (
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
