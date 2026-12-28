"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLink } from "@/components/Logo";
import { NavLinks } from "@/components/NavLinks";

export function Header() {
  const pathname = usePathname();
  const overlay = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const solid = !overlay || scrolled;

  useEffect(() => {
    if (!overlay) return;
    function onScroll() {
      setScrolled(window.scrollY > 28);
    }
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [overlay]);

  const className = overlay
    ? solid
      ? "site-header is-overlay is-solid"
      : "site-header is-overlay"
    : "site-header";

  return (
    <header className={className}>
      <nav className="nav" aria-label="Main navigation">
        <BrandLink priority />
        <NavLinks />
      </nav>
    </header>
  );
}
