import Link from "next/link";
import { CoverImage } from "@/components/CoverImage";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { gallery } from "@/lib/content";

export function Hero() {
  return (
    <>
      <section className="hero" id="home" aria-labelledby="home-heading">
        <div className="hero-media" aria-hidden="true">
          <CoverImage
            src="/images/curved-staircase.jpg"
            alt=""
            sizes="100vw"
            priority
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="shell hero-copy">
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
              <a className="text-link" href="#gallery">
                View Portfolio
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="hero-carousel" aria-label="Studio photographs">
        <div className="shell">
          <PhotoCarousel
            photos={gallery}
            label="Studio photographs"
            autoPlay
            sizes="(max-width: 800px) 100vw, 1240px"
          />
        </div>
      </section>
    </>
  );
}
