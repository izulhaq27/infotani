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
  { href: "/pasar", label: "Beli" },
  { href: "/pasar/jual", label: "Jual" },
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
  const menuBackground = lightBackground ? "bg-light-surface" : "bg-forest-green";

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
        className={`${isOpen ? "flex" : "hidden"} fixed inset-x-0 top-[82px] z-30 max-h-[calc(100vh-82px)] flex-col gap-1 overflow-y-auto px-6 py-3 text-label-lg ${menuBackground} md:static md:inset-auto md:mt-0 md:flex md:min-w-0 md:flex-row md:items-center md:gap-x-gutter-lg md:gap-y-2 md:overflow-visible md:bg-transparent md:p-0`}
      >
        {links.map((l) => {
          const active = l.href === "/" || l.href === "/pasar"
            ? path === l.href
            : path.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? "page" : undefined}
              onClick={() => setIsOpen(false)}
              className={`px-2 py-1.5 transition-colors duration-150 ease-out md:w-auto md:px-0 md:py-0 ${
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
            className={`px-2 py-1.5 font-semibold underline underline-offset-4 transition-opacity hover:opacity-70 ${activeText}`}
          >
            Tanya via WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
