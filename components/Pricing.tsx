import { Reveal } from "@/components/Reveal";
import { realEstatePrices } from "@/lib/content";

export function Pricing() {
  return (
    <section className="section pricing" id="pricing" aria-labelledby="pricing-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-intro">
            <p className="eyebrow">02 / Real Estate Media pricing</p>
            <h2 className="price-title" id="pricing-heading">
              Make your listing stand out.
            </h2>
            <p>Choose the media you need for your next listing.</p>
          </div>
        </Reveal>
        <ul className="price-grid" aria-label="Real estate media prices">
          <li className="price-card price-card-featured">
            <h3>Full Listing Package</h3>
            <p className="price-amount">${realEstatePrices.fullPackage}</p>
            <p>Includes Photos, Drone Photos, Floor Plans and Video Tour.</p>
            <a className="button" href="#contact">
              Let&apos;s plan your shoot
            </a>
          </li>
          <li className="price-card">
            <h3>Photos only</h3>
            <p className="price-amount">${realEstatePrices.photosOnly}</p>
          </li>
          <li className="price-card">
            <h3>Floor Plan</h3>
            <p className="price-amount">
              ${realEstatePrices.floorPlanUpTo}
              <small>up to 2,000 sq ft</small>
            </p>
            <p className="price-amount">
              ${realEstatePrices.floorPlanOver}
              <small>over 2,000 sq ft</small>
            </p>
          </li>
          <li className="price-card">
            <h3>Video Tour</h3>
            <p className="price-amount">
              ${realEstatePrices.videoTourFrom}
              <small>Starting at</small>
            </p>
          </li>
        </ul>
        <p className="price-foot">
          All other services — web design, graphic design, photo & video, social
          media management and headshots: Contact for a quote.
        </p>
      </div>
    </section>
  );
}
