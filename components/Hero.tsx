import { CoverImage } from "@/components/CoverImage";

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="home-heading">
      <div className="hero-media">
        <CoverImage
          src="/images/portfolio-8.jpg"
          alt="Living room and fireplace from the Wutke Media portfolio"
          sizes="100vw"
          priority
        />
      </div>
      <div className="hero-copy">
        <p className="eyebrow">Vancouver Island · Creative studio</p>
        <h1 id="home-heading">
          Good ideas.
          <br />
          Made <em>visible.</em>
        </h1>
        <p className="lede">
          Photography, video, web and graphic design. Creative work for
          businesses, brands and people ready to stand out.
        </p>
        <div className="actions">
          <a className="button" href="#contact">
            Start a project
          </a>
          <a className="button button-secondary" href="#services">
            Explore services
          </a>
        </div>
        <p className="hero-sign">
          <span>Wutke Media</span>
          <span>Vancouver Island, BC</span>
        </p>
      </div>
      <p className="photo-note">
        <span>A different perspective.</span>
        <span>Photography by Wutke Media</span>
      </p>
    </section>
  );
}
