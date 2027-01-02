import { ExternalLink } from "@/components/ExternalLink";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { Reveal } from "@/components/Reveal";
import { galleryPreview, studio } from "@/lib/content";

export function Work() {
  return (
    <section className="section work" id="work" aria-labelledby="work-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="section-eyebrow">Selected work</p>
            <h2 id="work-heading">A gallery of recent photographs.</h2>
          </div>
        </Reveal>
        <div className="gallery-frame">
          <PhotoCarousel
            photos={galleryPreview}
            label="Gallery"
            sizes="(max-width: 800px) 100vw, 1240px"
            showThumbs
          />
          <ExternalLink className="button gallery-portfolio" href={studio.portfolioUrl}>
            View full portfolio →
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}
