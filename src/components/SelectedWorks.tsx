import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const projects = [
  {
    title: "Fragrantor's Aroma",
    category: 'E-COMMERCE — LUXURY GOODS',
    description: 'A perfumery website that makes you smell the brand.',
    year: '2024',
    image: '/fragrantors-aroma.png',
    link: 'https://perfume-demo-two.vercel.app/',
    layout: 'split',
  },
  {
    title: 'The Hazelnut Factory',
    category: 'F&B — HOSPITALITY',
    description: 'Artisanal mithai meets specialty coffee. Born in Lucknow.',
    year: '2024',
    image: '/thf.png',
    link: 'https://thf-cafe.vercel.app/',
    layout: 'full',
  },
  {
    title: 'Active Strength',
    category: 'FITNESS — LIFESTYLE',
    description: 'Premium fitness club built for the disciplined.',
    year: '2025',
    image: '/gym.png',
    link: 'https://tfrl2fcl3lpjs.kimi.page/',
    layout: 'split',
  },
];

export default function SelectedWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const projectRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 85%',
        },
      });

      const validRefs = projectRefs.current.filter(Boolean) as HTMLDivElement[];

      ScrollTrigger.batch(validRefs, {
        start: 'top 85%',
        onEnter: (els) => {
          gsap.set(els, { visibility: 'visible' });
          gsap.from(els, {
            y: 60,
            opacity: 0,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="works"
      ref={sectionRef}
      className="relative w-full py-32 px-8"
      style={{ backgroundColor: '#f5f5f5' }}
    >
      <div className="max-w-[1600px] mx-auto">
        <h2
          ref={headingRef}
          className="text-[#080808] font-light tracking-[-1.44px] mb-20"
          style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}
        >
          Selected Works
        </h2>

        <div className="space-y-1">
          {projects.map((project, i) => (
            <div key={project.title}>
              <div
                ref={(el) => { projectRefs.current[i] = el; }}
                className="group"
                style={{ willChange: 'transform, opacity', visibility: 'hidden' }}
              >
                {project.layout === 'split' ? (
                  <div className="flex flex-col lg:flex-row gap-0">
                    <div className="lg:w-[60%] overflow-hidden">
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block relative overflow-hidden"
                      >
                        <div
                          className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                          style={{ willChange: 'transform' }}
                        >
                          <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-[400px] lg:h-[500px] object-cover object-top [.group:hover_&]:[filter:grayscale(0)]"
                            style={{
                              filter: 'grayscale(1)',
                              transition: 'filter 700ms ease-out',
                            }}
                          />
                        </div>
                        <div className="absolute inset-0 bg-[#4353ff] opacity-0 group-hover:opacity-10 transition-opacity duration-500" />
                      </a>
                    </div>
                    <div className="lg:w-[40%] flex flex-col justify-center p-8 lg:p-12">
                      <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal mb-4">
                        {project.category}
                      </span>
                      <h3
                        className="text-[#080808] font-light tracking-[-0.72px] mb-3"
                        style={{ fontSize: 'clamp(24px, 3vw, 36px)' }}
                      >
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative inline-block group/link"
                        >
                          <span>{project.title}</span>
                          <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#4353ff] group-hover/link:w-full transition-all duration-500 ease-out" />
                        </a>
                      </h3>
                      <p className="text-base text-[#666666] font-light mb-4">
                        {project.description}
                      </p>
                      <span className="text-[10px] uppercase tracking-[1px] text-[#999999]">
                        {project.year}
                      </span>
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center gap-2 text-sm text-[#080808] font-medium group/view"
                      >
                        <span className="relative">
                          View Project
                          <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#080808] origin-left scale-x-100 group-hover/view:scale-x-0 transition-transform duration-300" />
                          <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#4353ff] origin-right scale-x-0 group-hover/view:scale-x-100 transition-transform duration-300 delay-150" />
                        </span>
                        <span className="transform group-hover/view:translate-x-1 transition-transform duration-300">
                          &rarr;
                        </span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full overflow-hidden">
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block relative overflow-hidden"
                    >
                      <div
                        className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                        style={{ willChange: 'transform' }}
                      >
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-[400px] lg:h-[600px] object-cover object-top [.group:hover_&]:[filter:grayscale(0)]"
                          style={{
                            filter: 'grayscale(1)',
                            transition: 'filter 700ms ease-out',
                          }}
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute bottom-8 left-8 right-8">
                        <span className="text-[10px] uppercase tracking-[1px] text-white/60 font-normal mb-3 block">
                          {project.category}
                        </span>
                        <h3
                          className="text-white font-light tracking-[-0.72px]"
                          style={{ fontSize: 'clamp(24px, 3vw, 36px)' }}
                        >
                          {project.title}
                        </h3>
                        <p className="text-base text-white/70 font-light mt-2">
                          {project.description}
                        </p>
                        <span className="text-[10px] uppercase tracking-[1px] text-white/50 mt-3 block">
                          {project.year}
                        </span>
                      </div>
                    </a>
                  </div>
                )}
              </div>
              {i < projects.length - 1 && (
                <div className="w-full h-[1px] bg-[#2A2A2A] my-0" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
