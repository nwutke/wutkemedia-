import { CoverImage } from "@/components/CoverImage";
import { ExternalLink } from "@/components/ExternalLink";
import { Reveal } from "@/components/Reveal";
import { gallery, studio } from "@/lib/content";

export function Work() {
  const [featured, ...rest] = gallery;

  return (
    <section className="section work" id="work" aria-labelledby="work-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-intro section-intro-split">
            <div>
              <p className="eyebrow">03 / Recent work</p>
              <h2 id="work-heading">A little of what we create.</h2>
            </div>
            <ExternalLink className="text-link" href={studio.portfolioUrl}>
              View the photography portfolio
            </ExternalLink>
          </div>
        </Reveal>
        {featured ? (
          <figure className="feature-shot">
            <div className="shot shot-feature">
              <CoverImage
                src={featured.src}
                alt={featured.alt}
                sizes="100vw"
              />
            </div>
            <figcaption>
              {featured.caption} <span>{featured.index}</span>
            </figcaption>
          </figure>
        ) : null}
        <div className="gallery">
          {rest.map((item, index) => (
            <figure
              key={item.index}
              className={index % 2 === 1 ? "gallery-offset" : undefined}
            >
              <div className="shot">
                <CoverImage
                  src={item.src}
                  alt={item.alt}
                  sizes="(max-width: 800px) 100vw, 50vw"
                />
              </div>
              <figcaption>
                {item.caption} <span>{item.index}</span>
              </figcaption>
            </figure>
          ))}
          <figure className="work-placeholder">
            <div className="placeholder-art">
              <span>WEB / 01</span>
              <strong>
                Your next
                <br />
                digital chapter.
              </strong>
              <small>Web design work · Placeholder</small>
            </div>
            <figcaption>
              Web design <span>Coming to this gallery</span>
            </figcaption>
          </figure>
          <figure className="work-placeholder gallery-offset">
            <div className="placeholder-art graphic">
              <span>DESIGN / 02</span>
              <strong>
                Ideas with
                <br />
                an identity.
              </strong>
              <small>Graphic design work · Placeholder</small>
            </div>
            <figcaption>
              Graphic design <span>Coming to this gallery</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
