"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

function isPublicPath(pathname: string) {
  return pathname !== "/login" && pathname !== "/admin" && !pathname.startsWith("/admin/");
}

export default function PublicLoadingIndicator() {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(false);
  const pendingPath = useRef<string | null>(null);
  const showTimer = useRef<number | null>(null);
  const fallbackTimer = useRef<number | null>(null);

  useEffect(() => {
    function clearPendingNavigation() {
      if (showTimer.current !== null) window.clearTimeout(showTimer.current);
      if (fallbackTimer.current !== null) window.clearTimeout(fallbackTimer.current);
      showTimer.current = null;
      fallbackTimer.current = null;
      pendingPath.current = null;
      setIsLoading(false);
    }

    function handleClick(event: MouseEvent) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !isPublicPath(window.location.pathname)
      ) {
        return;
      }

      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

      const destination = new URL(link.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        destination.pathname === window.location.pathname ||
        !isPublicPath(destination.pathname)
      ) {
        return;
      }

      if (showTimer.current !== null) window.clearTimeout(showTimer.current);
      if (fallbackTimer.current !== null) window.clearTimeout(fallbackTimer.current);
      pendingPath.current = destination.pathname;
      showTimer.current = window.setTimeout(() => setIsLoading(true), 120);
      fallbackTimer.current = window.setTimeout(clearPendingNavigation, 10000);
    }

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (showTimer.current !== null) window.clearTimeout(showTimer.current);
      if (fallbackTimer.current !== null) window.clearTimeout(fallbackTimer.current);
    };
  }, []);

  useEffect(() => {
    if (pendingPath.current === pathname) {
      if (showTimer.current !== null) window.clearTimeout(showTimer.current);
      if (fallbackTimer.current !== null) window.clearTimeout(fallbackTimer.current);
      showTimer.current = null;
      fallbackTimer.current = null;
      pendingPath.current = null;
      setIsLoading(false);
    }
  }, [pathname]);

  if (!isLoading) return null;

  return (
    <div className="public-route-loading" role="status" aria-label="Memuat halaman">
      <span className="sr-only">Memuat halaman…</span>
    </div>
  );
}
