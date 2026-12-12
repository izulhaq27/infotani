"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const pathname = usePathname();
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
          } else {
            entry.target.removeAttribute("data-scroll-revealed");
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
  }, [pathname]);

  return (
    <main key={pathname} ref={mainRef} className={`${className} public-page-enter`}>
      {children}
    </main>
  );
}
