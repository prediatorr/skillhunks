import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MatrixText from './MatrixText';

gsap.registerPlugin(ScrollTrigger);

const experiments = [
  { title: 'Volumetric Fog System', category: 'SHADER' },
  { title: 'Neural Path Tracer', category: 'AI + WEBGL' },
  { title: 'Kinetic Typography Engine', category: 'MOTION' },
  { title: 'Procedural City Generator', category: 'GENERATIVE' },
];

export default function LabSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 85%',
        },
      });

      itemsRef.current.forEach((item, i) => {
        if (!item) return;
        gsap.from(item, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 90%',
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="lab"
      ref={sectionRef}
      className="relative w-full py-32 px-8"
      style={{ backgroundColor: '#080808' }}
    >
      <div className="max-w-[1600px] mx-auto">
        <div className="flex items-center gap-4 mb-16">
          <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal">
            TERMINAL
          </span>
          <div className="flex-1 h-[1px] bg-[#3A3A3A]" />
        </div>

        <h2
          ref={headingRef}
          className="text-[#e5e5e5] font-light tracking-[-1.44px] mb-16"
          style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}
        >
          LATEST EXPERIMENTS
        </h2>

        <div className="space-y-0">
          {experiments.map((exp, i) => (
            <div
              key={exp.title}
              ref={(el) => { itemsRef.current[i] = el; }}
              className="group border-t border-[#3A3A3A] py-8 flex items-center justify-between hover:bg-[#0F0F0F] px-4 transition-colors duration-500"
            >
              <div className="flex items-center gap-8">
                <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal w-24">
                  {exp.category}
                </span>
                <MatrixText text={exp.title} duration={0.8} />
              </div>
              <span className="text-[#999999] text-sm font-light opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Coming Soon
              </span>
            </div>
          ))}
          <div className="border-t border-[#3A3A3A]" />
        </div>
      </div>
    </section>
  );
}
