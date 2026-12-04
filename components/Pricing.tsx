import { realEstatePrices } from "@/lib/content";

const rows = [
  { name: "Photos only", price: realEstatePrices.photosOnly },
] as const;

export function Pricing() {
  return (
    <section className="band pricing" id="pricing" aria-labelledby="pricing-heading">
      <div className="pricing-glow" aria-hidden="true" />
      <div className="wrap price-layout reveal">
        <div className="price-intro">
          <p className="eyebrow">02 / Real Estate Media pricing</p>
          <h2 className="price-title" id="pricing-heading">
            Make your
            <br />
            listing
            <br />
            stand out.
          </h2>
          <p>Choose the media you need for your next listing.</p>
          <a className="button" href="#contact">
            Let&apos;s plan your shoot
          </a>
        </div>
        <div className="rate-card" aria-label="Real estate media prices">
          <div className="rate-feature">
            <div>
              <h3>Full Listing Package</h3>
              <p>Includes Photos, Drone Photos, Floor Plans and Video Tour.</p>
            </div>
            <strong>${realEstatePrices.fullPackage}</strong>
          </div>
          {rows.map((row) => (
            <div className="rate-row" key={row.name}>
              <span className="rate-name">{row.name}</span>
              <strong>${row.price}</strong>
            </div>
          ))}
          <div className="rate-row rate-floor">
            <span className="rate-name">Floor Plan</span>
            <div className="rate-pair">
              <strong>
                ${realEstatePrices.floorPlanUpTo}
                <small>up to 2,000 sq ft</small>
              </strong>
              <strong>
                ${realEstatePrices.floorPlanOver}
                <small>over 2,000 sq ft</small>
              </strong>
            </div>
          </div>
          <div className="rate-row">
            <span className="rate-name">Video Tour</span>
            <strong>
              <small>Starting at</small>${realEstatePrices.videoTourFrom}
            </strong>
          </div>
          <p className="price-foot">
            All other services — web design, graphic design, photo & video,
            social media management and headshots: Contact for a quote.
          </p>
        </div>
      </div>
    </section>
  );
}
