import { Reveal } from "@/components/Reveal";
import { realEstatePrices } from "@/lib/content";

export function Pricing() {
  return (
    <section className="section pricing" id="pricing" aria-labelledby="pricing-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-intro section-intro-split">
            <div>
              <p className="eyebrow">02 / Real Estate Media pricing</p>
              <h2 className="price-title" id="pricing-heading">
                Make your listing stand out.
              </h2>
            </div>
            <p>Choose the media you need for your next listing.</p>
          </div>
        </Reveal>
        <div className="rate-board">
          <article className="rate-card rate-card-featured">
            <p className="rate-kicker">Studio menu</p>
            <h3>Full Listing Package</h3>
            <p className="price-amount">${realEstatePrices.fullPackage}</p>
            <p>Includes Photos, Drone Photos, Floor Plans and Video Tour.</p>
            <a className="button button-accent" href="#contact">
              Let&apos;s plan your shoot
            </a>
          </article>
          <ul className="rate-grid" aria-label="Real estate media prices">
            <li className="rate-card">
              <p className="rate-kicker">Photos</p>
              <h3>Photos only</h3>
              <p className="rate-price">${realEstatePrices.photosOnly}</p>
            </li>
            <li className="rate-card">
              <p className="rate-kicker">Floor Plan</p>
              <h3>Floor Plan</h3>
              <p className="rate-note">Up to 2,000 sq ft</p>
              <p className="rate-price">${realEstatePrices.floorPlanUpTo}</p>
            </li>
            <li className="rate-card">
              <p className="rate-kicker">Floor Plan</p>
              <h3>Floor Plan</h3>
              <p className="rate-note">Over 2,000 sq ft</p>
              <p className="rate-price">${realEstatePrices.floorPlanOver}</p>
            </li>
            <li className="rate-card">
              <p className="rate-kicker">Video Tour</p>
              <h3>Video Tour</h3>
              <p className="rate-note">Starting at</p>
              <p className="rate-price">${realEstatePrices.videoTourFrom}</p>
            </li>
          </ul>
        </div>
        <p className="price-foot">
          All other services — web design, graphic design, photo & video, social
          media management and headshots: Contact for a quote.
        </p>
      </div>
    </section>
  );
}
