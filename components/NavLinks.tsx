"use client";

import { useRef } from "react";

const links = [
  { href: "#services", label: "Disciplines" },
  { href: "#work", label: "Work" },
  { href: "#pricing", label: "Rates" },
  { href: "#approach", label: "Approach" },
];

export function NavLinks() {
  const menuRef = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  return (
    <div className="nav-links">
      {links.map((link) => (
        <a key={link.href} className="desk-link" href={link.href}>
          {link.label}
        </a>
      ))}
      <details ref={menuRef} className="nav-menu">
        <summary>Menu</summary>
        <div>
          {links.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>
              {link.label}
            </a>
          ))}
          <a className="button" href="#contact" onClick={closeMenu}>
            Inquire
          </a>
        </div>
      </details>
      <a className="button nav-cta" href="#contact">
        Inquire
      </a>
    </div>
  );
}
