import { Reveal } from "@/components/Reveal";
import { realEstatePrices } from "@/lib/content";

export function Pricing() {
  return (
    <section className="section pricing" id="pricing" aria-labelledby="pricing-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Real estate media</p>
            <h2 id="pricing-heading">
              Studio rates for
              <br />
              the next <em>listing.</em>
            </h2>
            <p>Choose the media you need. Other services are quoted on request.</p>
          </div>
        </Reveal>
        <div className="rate-sheet">
          <article className="rate-feature">
            <p className="eyebrow">Full Listing Package</p>
            <p className="rate-price">${realEstatePrices.fullPackage}</p>
            <p>Includes Photos, Drone Photos, Floor Plans and Video Tour.</p>
            <a className="button" href="#contact">
              Plan a listing shoot
            </a>
          </article>
          <ul className="rate-list" aria-label="Real estate media prices">
            <li>
              <div>
                <h3>Photos only</h3>
              </div>
              <p>${realEstatePrices.photosOnly}</p>
            </li>
            <li>
              <div>
                <h3>Floor Plan</h3>
                <span>Up to 2,000 sq ft</span>
              </div>
              <p>${realEstatePrices.floorPlanUpTo}</p>
            </li>
            <li>
              <div>
                <h3>Floor Plan</h3>
                <span>Over 2,000 sq ft</span>
              </div>
              <p>${realEstatePrices.floorPlanOver}</p>
            </li>
            <li>
              <div>
                <h3>Video Tour</h3>
                <span>Starting at</span>
              </div>
              <p>${realEstatePrices.videoTourFrom}</p>
            </li>
          </ul>
        </div>
        <p className="rate-note">
          Web design, graphic design, photo and video, social media management,
          and headshots: contact for a quote.
        </p>
      </div>
    </section>
  );
}
