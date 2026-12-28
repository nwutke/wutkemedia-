import Link from "next/link";
import { CoverImage } from "@/components/CoverImage";

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="home-heading">
      <div className="shell">
        <p className="kicker">Port Alberni · Vancouver Island</p>
        <h1 id="home-heading">
          Creative work,
          <br />
          precisely made.
        </h1>
        <div className="hero-bar">
          <p className="lede">
            Web design, graphic design, photo and video, and real estate media.
            Wutke Media is a creative studio for businesses, brands, and people
            across Vancouver Island.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/book">
              Book Now
            </Link>
            <a className="text-link" href="#work">
              View selected work
            </a>
          </div>
        </div>
      </div>
      <div className="shell">
        <figure className="hero-strip">
          <div className="hero-strip-main">
            <CoverImage
              src="/images/wood-kitchen.jpg"
              alt="Wood kitchen with a granite island and garden window"
              sizes="(max-width: 800px) 100vw, 68vw"
              priority
            />
          </div>
          <div className="hero-strip-side">
            <CoverImage
              src="/images/modern-condo-tower.jpg"
              alt="Modern condo tower photographed from street level"
              sizes="(max-width: 800px) 100vw, 32vw"
              priority
            />
          </div>
          <figcaption>
            <span>Selected photographs</span>
            <span>Wutke Media</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
