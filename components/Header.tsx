"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

const menuLinks = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/rates", label: "Rates" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);

    const mobile = window.matchMedia("(max-width: 720px)");
    const previousOverflow = document.body.style.overflow;
    if (mobile.matches) document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <header className={`site-header${open ? " is-menu-open" : ""}`}>
      <nav className="nav" aria-label="Main navigation">
        <button
          ref={buttonRef}
          className={`menu-toggle${open ? " is-open" : ""}`}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
        <Link className="brand" href="/" aria-label="Wutke Media home">
          <Image
            className="brandmark"
            src="/wm-logo.png"
            alt=""
            width={1037}
            height={429}
            priority
            unoptimized
          />
        </Link>
        <Link className="button nav-cta" href="/book">
          Book Now
        </Link>
      </nav>
      <div
        className={`menu-backdrop${open ? " is-open" : ""}`}
        hidden={!open}
        onClick={() => setOpen(false)}
      />
      <div
        ref={panelRef}
        className={`menu-panel${open ? " is-open" : ""}`}
        id={menuId}
        hidden={!open}
      >
        {menuLinks.map((link) => (
          <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
            {link.label}
          </Link>
        ))}
        <Link className="button" href="/book" onClick={() => setOpen(false)}>
          Book a Shoot
        </Link>
      </div>
    </header>
  );
}
