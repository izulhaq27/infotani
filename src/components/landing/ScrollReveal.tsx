"use client";

import { useEffect, useRef } from "react";

export default function ScrollReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (
      !main ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const targets = [...main.querySelectorAll<HTMLElement>("section, article")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-scroll-revealed", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    for (const target of targets) {
      target.setAttribute("data-scroll-reveal", "true");
      const bounds = target.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        target.setAttribute("data-scroll-revealed", "true");
      }
      observer.observe(target);
    }
    main.setAttribute("data-scroll-reveal-ready", "true");

    return () => {
      observer.disconnect();
      main.removeAttribute("data-scroll-reveal-ready");
      for (const target of targets) {
        target.removeAttribute("data-scroll-reveal");
        target.removeAttribute("data-scroll-revealed");
      }
    };
  }, []);

  return (
    <main ref={mainRef} className={className}>
      {children}
    </main>
  );
}
