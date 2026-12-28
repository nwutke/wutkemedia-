import { CoverImage } from "@/components/CoverImage";

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="home-heading">
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Port Alberni · Vancouver Island</p>
          <h1 id="home-heading">
            A creative studio
            <br />
            for work that should
            <br />
            be <em>seen.</em>
          </h1>
          <p className="lede">
            Web design, graphic design, photo and video, and real estate media.
            Wutke Media makes considered creative work for businesses, brands,
            and people across Vancouver Island.
          </p>
          <div className="hero-actions">
            <a className="button" href="#contact">
              Start a project
            </a>
            <a className="text-link" href="#work">
              View selected work
            </a>
          </div>
        </div>
        <figure className="hero-frame">
          <div className="hero-photo">
            <CoverImage
              src="/images/portfolio-7.jpg"
              alt="Kitchen interior from the Wutke Media portfolio"
              sizes="(max-width: 900px) 100vw, 46vw"
              priority
            />
          </div>
          <figcaption>
            <span>Selected photograph</span>
            <span>Wutke Media</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
