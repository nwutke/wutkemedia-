import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { BrandLink } from "@/components/Logo";
import { studio } from "@/lib/content";

export function Footer() {
  return (
    <footer>
      <div className="shell footer">
        <BrandLink />
        <p>Port Alberni · Parksville · Qualicum Beach</p>
        <div className="footer-links">
          <Link href="/rates">Rates</Link>
          <Link href="/book">Book Now</Link>
          <ExternalLink href={studio.portfolioUrl}>Portfolio</ExternalLink>
        </div>
      </div>
    </footer>
  );
}
