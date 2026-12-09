"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/harga", label: "Harga" },
  { href: "/bandingkan", label: "Bandingkan" },
  { href: "/panduan", label: "Panduan" },
  { href: "/mitra", label: "Mitra pembeli" },
];

export default function PublicNav({ waHref }: { waHref?: string }) {
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-label={isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        aria-expanded={isOpen}
        aria-controls="public-navigation-links"
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/35 text-white transition-colors hover:bg-white/10 md:hidden"
      >
        <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 12 12M18 6 6 18" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      <div
        id="public-navigation-links"
        className={`${isOpen ? "flex" : "hidden"} absolute right-0 top-full z-30 mt-3 min-w-60 flex-col gap-1.5 rounded-md border border-light-outline-variant bg-light-surface p-3 text-label-lg shadow-lg md:static md:mt-0 md:flex md:min-w-0 md:flex-row md:items-center md:gap-x-gutter-lg md:gap-y-2 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
      >
        {links.map((l) => {
          const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setIsOpen(false)}
              className={`rounded-md px-4 py-2.5 transition-colors duration-150 ease-out md:w-auto md:rounded-none md:px-0 md:py-0 ${
                active
                  ? "bg-light-surface-container-low text-forest-green md:bg-transparent md:text-lime-accent"
                  : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface md:text-white md:hover:bg-transparent md:hover:text-lime-accent"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsOpen(false)}
            className="mt-1 rounded-full bg-lime-accent px-5 py-2.5 text-center text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95 md:mt-0"
          >
            Tanya via WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
