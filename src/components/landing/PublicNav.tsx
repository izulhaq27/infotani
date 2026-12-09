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

export default function PublicNav({
  waHref,
  lightBackground = false,
}: {
  waHref?: string;
  lightBackground?: boolean;
}) {
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const defaultText = lightBackground ? "text-light-on-surface" : "text-white";
  const activeText = lightBackground ? "text-light-on-surface" : "text-lime-accent";

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-label={isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        aria-expanded={isOpen}
        aria-controls="public-navigation-links"
        onClick={() => setIsOpen((open) => !open)}
        className={`px-2 py-2 text-label-lg font-semibold transition-colors hover:opacity-70 md:hidden ${defaultText}`}
      >
        {isOpen ? "Tutup" : "Menu"}
      </button>

      <div
        id="public-navigation-links"
        className={`${isOpen ? "flex" : "hidden"} absolute right-0 top-full z-30 mt-3 min-w-60 flex-col gap-1.5 text-label-lg md:static md:mt-0 md:flex md:min-w-0 md:flex-row md:items-center md:gap-x-gutter-lg md:gap-y-2`}
      >
        {links.map((l) => {
          const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setIsOpen(false)}
              className={`px-2 py-2 transition-colors duration-150 ease-out md:w-auto md:px-0 md:py-0 ${
                active
                  ? activeText
                  : `${defaultText} hover:opacity-70`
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
            className={`mt-1 px-2 py-2 font-semibold underline underline-offset-4 transition-opacity hover:opacity-70 md:mt-0 ${activeText}`}
          >
            Tanya via WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
