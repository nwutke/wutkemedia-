import { Reveal } from "@/components/Reveal";
import { realEstatePrices } from "@/lib/content";

export function Pricing() {
  return (
    <section className="section pricing" id="pricing" aria-labelledby="pricing-heading">
      <div className="wrap pricing-grid">
        <Reveal>
          <div className="section-intro pricing-intro">
            <p className="eyebrow">02 / Real Estate Media pricing</p>
            <h2 className="price-title" id="pricing-heading">
              Make your listing stand out.
            </h2>
            <p>Choose the media you need for your next listing.</p>
          </div>
        </Reveal>
        <div className="rate-card">
          <div className="rate-featured">
            <p className="rate-kicker">Studio menu</p>
            <h3>Full Listing Package</h3>
            <p className="price-amount">${realEstatePrices.fullPackage}</p>
            <p>Includes Photos, Drone Photos, Floor Plans and Video Tour.</p>
            <a className="button button-bronze" href="#contact">
              Let&apos;s plan your shoot
            </a>
          </div>
          <ul className="rate-menu" aria-label="Real estate media prices">
            <li>
              <div>
                <h3>Photos only</h3>
              </div>
              <span className="rate-rule" aria-hidden="true" />
              <p className="rate-price">${realEstatePrices.photosOnly}</p>
            </li>
            <li>
              <div>
                <h3>Floor Plan</h3>
                <p>Up to 2,000 sq ft</p>
              </div>
              <span className="rate-rule" aria-hidden="true" />
              <p className="rate-price">${realEstatePrices.floorPlanUpTo}</p>
            </li>
            <li>
              <div>
                <h3>Floor Plan</h3>
                <p>Over 2,000 sq ft</p>
              </div>
              <span className="rate-rule" aria-hidden="true" />
              <p className="rate-price">${realEstatePrices.floorPlanOver}</p>
            </li>
            <li>
              <div>
                <h3>Video Tour</h3>
                <p>Starting at</p>
              </div>
              <span className="rate-rule" aria-hidden="true" />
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
