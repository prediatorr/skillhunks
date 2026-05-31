import { getLenis } from '@/hooks/useLenis';

export default function Footer() {
  const scrollToTop = () => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      id="connect"
      className="relative w-full py-16 px-8"
      style={{ backgroundColor: '#080808' }}
    >
      <div className="max-w-[1600px] mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-16">
          <div>
            <h3
              className="text-[#e5e5e5] font-light tracking-[-1.44px] mb-4"
              style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}
            >
              Ready to be
              <br />
              remembered?
            </h3>
            <p className="text-base text-[#999999] font-light max-w-md">
              We're accepting new projects. Let's talk about yours.
            </p>
          </div>
          <a
            href="mailto:hello@skillhunks.com"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full border border-[#C8A97E] text-[#e5e5e5] font-medium text-sm hover:bg-[#C8A97E] hover:text-[#080808] transition-all duration-500"
          >
            START A PROJECT
            <span>&rarr;</span>
          </a>
        </div>

        <div className="h-[1px] bg-[#3A3A3A] mb-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal">
            SKILLHUNKS &copy; 2025
          </span>

          <span className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal">
            Mumbai, India
          </span>

          <div className="flex items-center gap-6">
            {['Instagram', 'LinkedIn', 'Behance'].map((social) => (
              <a
                key={social}
                href="#"
                className="text-[10px] uppercase tracking-[1px] text-[#999999] font-normal hover:text-[#e5e5e5] transition-colors duration-300"
              >
                {social}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-12 overflow-hidden">
          <div className="flex whitespace-nowrap animate-[marquee_20s_linear_infinite]">
            {Array.from({ length: 4 }).map((_, i) => (
              <span
                key={i}
                className="text-[10px] uppercase tracking-[1px] text-[#3A3A3A] font-normal mx-2"
              >
                BRAND IDENTITY &mdash; WEB DESIGN &mdash; INTERACTION &mdash; DIGITAL STRATEGY &mdash; CREATIVE DIRECTION &mdash; SCROLL EXPERIENCES &mdash;&nbsp;
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 rounded-full border border-[#3A3A3A] flex items-center justify-center text-[#999999] hover:text-[#e5e5e5] hover:border-[#4353ff] transition-all duration-300 z-40"
          aria-label="Scroll to top"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M8 14V2M8 2L3 7M8 2L13 7" />
          </svg>
        </button>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </footer>
  );
}
