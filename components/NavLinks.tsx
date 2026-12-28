import Link from "next/link";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/rates", label: "Rates" },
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
