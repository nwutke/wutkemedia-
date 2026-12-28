"use client";

import Link from "next/link";
import { useRef } from "react";

const links = [
  { href: "/#services", label: "Disciplines" },
  { href: "/#work", label: "Work" },
  { href: "/#pricing", label: "Rates" },
  { href: "/#process", label: "Process" },
];

export function NavLinks() {
  const menuRef = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  return (
    <div className="nav-links">
      {links.map((link) => (
        <Link key={link.href} className="desk-link" href={link.href}>
          {link.label}
        </Link>
      ))}
      <details ref={menuRef} className="nav-menu">
        <summary>Menu</summary>
        <div>
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={closeMenu}>
              {link.label}
            </Link>
          ))}
          <Link href="/#contact" onClick={closeMenu}>
            Inquire
          </Link>
          <Link className="button" href="/book" onClick={closeMenu}>
            Book Now
          </Link>
        </div>
      </details>
      <Link className="button nav-cta" href="/book">
        Book Now
      </Link>
    </div>
  );
}
