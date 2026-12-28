import { CoverImage } from "@/components/CoverImage";
import { ExternalLink } from "@/components/ExternalLink";
import { Reveal } from "@/components/Reveal";
import { gallery, studio } from "@/lib/content";

export function Work() {
  return (
    <section className="section work" id="work" aria-labelledby="work-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head section-head-split">
            <div>
              <p className="kicker">Selected work</p>
              <h2 id="work-heading">A gallery of recent photographs.</h2>
            </div>
            <ExternalLink className="button" href={studio.portfolioUrl}>
              Open the ZList portfolio
            </ExternalLink>
          </div>
        </Reveal>
        <div className="bento">
          {gallery.map((item) => (
            <figure key={item.src} className={`bento-item bento-${item.span}`}>
              <div className="bento-photo">
                <CoverImage
                  src={item.src}
                  alt={item.alt}
                  sizes="(max-width: 800px) 100vw, 50vw"
                />
              </div>
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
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
