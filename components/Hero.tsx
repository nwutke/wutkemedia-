import Link from "next/link";
import { CoverImage } from "@/components/CoverImage";

const chips = ["Web Design", "Branding", "Photo & Video", "Real Estate Media"];

const tiles = [
  {
    src: "/images/curved-staircase.jpg",
    alt: "Curved staircase and tiled entry in a home interior",
    caption: "Interior photography",
    className: "hero-tile is-feature",
  },
  {
    src: "/images/modern-condo-tower.jpg",
    alt: "Modern condo tower photographed from street level",
    caption: "Architecture",
    className: "hero-tile",
  },
  {
    src: "/images/drone-topdown.jpg",
    alt: "Top-down drone photograph of a residential property",
    caption: "Drone",
    className: "hero-tile",
  },
] as const;

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="home-heading">
      <div className="shell hero-bento">
        <div className="hero-card">
          <p className="eyebrow-pill">• Port Alberni · Vancouver Island</p>
          <h1 id="home-heading">Visuals that make people stop.</h1>
          <p className="lede">
            Web design, branding, photo, video, and real estate media — crafted
            in Port Alberni for businesses and realtors across Vancouver Island.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/book">
              Book Now
            </Link>
            <a className="button button-outline" href="#work">
              View Portfolio →
            </a>
          </div>
          <ul className="chip-row">
            {chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        </div>
        <div className="hero-tiles">
          {tiles.map((tile) => (
            <figure key={tile.src} className={tile.className}>
              <CoverImage
                src={tile.src}
                alt={tile.alt}
                sizes="(max-width: 900px) 100vw, 42vw"
                priority
              />
              <figcaption>{tile.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
