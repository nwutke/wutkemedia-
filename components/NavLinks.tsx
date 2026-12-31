import Link from "next/link";

const links = [
  { href: "/rates", label: "Rates" },
  { href: "/#work", label: "Work" },
  { href: "/#services", label: "Services" },
];

export function NavLinks() {
  return (
    <div className="nav-links">
      {links.map((link) => (
        <Link key={link.href} className="desk-link" href={link.href}>
          {link.label}
        </Link>
      ))}
      <Link className="button nav-cta" href="/book">
        Book Now
      </Link>
    </div>
  );
}
