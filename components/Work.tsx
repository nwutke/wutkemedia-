import { ExternalLink } from "@/components/ExternalLink";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { Reveal } from "@/components/Reveal";
import { galleryPreview, studio } from "@/lib/content";

export function Work() {
  return (
    <section className="section work" id="gallery" aria-labelledby="work-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="kicker">Gallery</p>
            <h2 id="work-heading">A gallery of recent photographs.</h2>
          </div>
        </Reveal>
        <PhotoCarousel
          photos={galleryPreview}
          label="Gallery"
          sizes="(max-width: 800px) 100vw, 1240px"
        />
        <div className="gallery-cta">
          <ExternalLink className="button" href={studio.portfolioUrl}>
            View full portfolio
          </ExternalLink>
        </div>
        <Reveal>
          <aside className="site-note">
            <p className="kicker">Website example</p>
            <h3>A live realtor website by Wutke Media.</h3>
            <p>
              Visit {studio.exampleSiteHost} to see a finished site. This note
              is a project reference, not a screenshot of the live page.
            </p>
            <ExternalLink className="text-link" href={studio.exampleSiteUrl}>
              View the live site
            </ExternalLink>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
