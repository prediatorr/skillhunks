import { useEffect, useRef, useState, useCallback } from 'react';
import { getLenis } from '@/hooks/useLenis';

const navLinks = [
  { label: 'EXPERTISE', href: '#expertise' },
  { label: 'SELECTED WORKS', href: '#works' },
  { label: 'LAB', href: '#lab' },
  { label: 'CONNECT', href: '#connect' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  // Cache queried elements so querySelector isn't called on every click
  const elCacheRef = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    // Use a single threshold check — no state set if value hasn't changed
    let isScrolled = false;
    const onScroll = () => {
      const shouldBeScrolled = window.scrollY > 50;
      if (shouldBeScrolled !== isScrolled) {
        isScrolled = shouldBeScrolled;
        setScrolled(shouldBeScrolled);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = useCallback((href: string) => {
    // Return cached element if already queried
    let el = elCacheRef.current.get(href);
    if (!el) {
      const found = document.querySelector(href) as HTMLElement | null;
      if (!found) return;
      el = found;
      elCacheRef.current.set(href, el);
    }
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(el, { offset: -80 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const scrollToTop = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    elCacheRef.current.clear(); // DOM may have changed; clear cache on full reset
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <header
      ref={headerRef}
      // CSS class toggle instead of inline style — browser batches class changes
      // Define .header-scrolled in your globals.css (see below)
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${scrolled ? 'header-scrolled' : ''}`}
    >
      <div className="flex items-center justify-between px-8 py-5 max-w-[1800px] mx-auto">
        <a
          href="#"
          onClick={scrollToTop}
          className="text-base font-bold tracking-wider text-[#e5e5e5] hover:text-[#4353ff] transition-craft"
        >
          SKILLHUNKS
        </a>

        <nav className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => { e.preventDefault(); scrollTo(link.href); }}
              className="relative text-base font-light text-[#999999] hover:text-[#e5e5e5] transition-craft group"
            >
              <span>{link.label}</span>
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#4353ff] group-hover:w-full transition-all duration-500 ease-out" />
            </a>
          ))}
          <span className="flex items-center gap-2 text-[10px] font-normal uppercase tracking-widest text-[#999999]">
            <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
            Available
          </span>
        </nav>
      </div>
    </header>
  );
}