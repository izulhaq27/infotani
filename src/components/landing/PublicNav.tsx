"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/harga", label: "Harga" },
  { href: "/bandingkan", label: "Bandingkan" },
  { href: "/panduan", label: "Panduan" },
  { href: "/mitra", label: "Mitra pembeli" },
];

export default function PublicNav({ waHref }: { waHref?: string }) {
  const path = usePathname();
  return (
    <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-2 text-label-lg">
      {links.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`transition-colors duration-150 ease-out hover:text-lime-accent ${
              active ? "text-lime-accent" : "text-white"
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
          className="rounded-full bg-lime-accent px-5 py-2.5 text-on-lime-accent transition-colors duration-150 ease-out hover:brightness-95"
        >
          Tanya via WhatsApp
        </a>
      )}
    </div>
  );
}
