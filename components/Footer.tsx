import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { BrandLink } from "@/components/Logo";
import { studio } from "@/lib/content";

export function Footer() {
  return (
    <footer>
      <div className="shell footer">
        <BrandLink />
        <p>{studio.copyright}</p>
        <div className="footer-links">
          <Link href="/book">Book Now</Link>
          <Link href="/#pricing">Rates</Link>
          <ExternalLink href={studio.portfolioUrl}>Portfolio</ExternalLink>
          <a href={studio.emailHref}>{studio.email}</a>
        </div>
      </div>
    </footer>
  );
}
