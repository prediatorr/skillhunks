import { useEffect, useRef } from 'react';

class MatrixTextInstance {
  el: HTMLElement;
  totalDuration: number;
  chars: string;
  originalChars: string[];
  spans: HTMLSpanElement[];
  randomChars: string[];
  isHovering: boolean;
  animationId: number;

  constructor(el: HTMLElement) {
    this.el = el;
    this.totalDuration = parseFloat(this.el.dataset.duration || '1.0');
    this.chars = '!@#$%^&*()_+-=\\/[]{};:\"|,./<>?~`';
    this.originalChars = this.el.innerText.split('');
    this.el.innerHTML = '';
    this.spans = [];
    this.randomChars = [];
    this.isHovering = false;
    this.animationId = 0;

    for (const char of this.originalChars) {
      const span = document.createElement('span');
      span.style.display = 'inline-block';
      span.style.minWidth = '0.5em';
      span.innerText = char;
      this.el.appendChild(span);
      this.spans.push(span);
      this.randomChars.push('');
    }

    this.el.addEventListener('mouseenter', () => {
      this.isHovering = true;
      this.animate();
    });

    this.el.addEventListener('mouseleave', () => {
      this.isHovering = false;
      this.reset();
    });
  }

  reset() {
    this.spans.forEach((span, index) => {
      span.innerText = this.originalChars[index];
    });
  }

  animate() {
    if (!this.isHovering) return;

    const startTime = performance.now();

    const loop = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      const progress = Math.min(elapsed / this.totalDuration, 1);

      if (progress >= 1) {
        this.reset();
        return;
      }

      for (let i = 0; i < this.spans.length; i++) {
        const threshold = i / this.spans.length;
        const charProgress = (progress - threshold * 0.5) / 0.5;

        if (charProgress > 0 && charProgress < 1) {
          const randomIndex = Math.floor(charProgress * this.chars.length);
          this.randomChars[i] = this.chars[randomIndex];
        } else if (charProgress >= 1) {
          this.randomChars[i] = this.originalChars[i];
        }
      }

      this.spans.forEach((span, i) => {
        span.innerText = this.randomChars[i];
      });

      if (progress < 1) {
        this.animationId = requestAnimationFrame(loop);
      }
    };

    this.animationId = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.animationId);
  }
}

interface MatrixTextProps {
  text: string;
  duration?: number;
  className?: string;
}

export default function MatrixText({ text, duration = 1.0, className = '' }: MatrixTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const instanceRef = useRef<MatrixTextInstance | null>(null);

  useEffect(() => {
    if (!ref.current || instanceRef.current) return;
    instanceRef.current = new MatrixTextInstance(ref.current);

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
        instanceRef.current = null;
      }
    };
  }, []);

  return (
    <span
      ref={ref}
      className={`matrix-text ${className}`}
      data-duration={duration}
    >
      {text}
    </span>
  );
}
