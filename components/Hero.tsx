import { CoverImage } from "@/components/CoverImage";

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="home-heading">
      <div className="hero-grid">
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
        <div className="hero-frame">
          <CoverImage
            src="/images/portfolio-7.jpg"
            alt="Kitchen interior photographed by Wutke Media"
            sizes="(max-width: 900px) 100vw, 52vw"
            priority
          />
          <p className="photo-note">
            <span>A different perspective.</span>
            <span>Photography by Wutke Media</span>
          </p>
        </div>
      </div>
    </section>
  );
}
