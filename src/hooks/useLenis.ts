import { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

export function getLenis() {
  return lenisInstance;
}

export function useLenisInit() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.05,
      smoothWheel: true,
    });

    lenisInstance = lenis;

    // ✅ Fix 1: Every time Lenis moves, tell ScrollTrigger the real scroll position
    // Without this, ScrollTrigger reads stale window.scrollY → elements jump
    lenis.on('scroll', ScrollTrigger.update);

    // ✅ Fix 2: Drive Lenis from GSAP's ticker — one shared RAF for everything
    // (Lenis + GSAP animations + ScrollTrigger + Three.js all on the same frame)
    const tickerFn = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerFn);

    // ✅ Fix 3: Disable lag smoothing — without this GSAP "catches up" after
    // a slow frame by running multiple updates, which causes the visible jitter jump
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);
}