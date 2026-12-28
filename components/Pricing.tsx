import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { realEstatePrices } from "@/lib/content";

const rates = [
  {
    title: "Photos only",
    detail: "Listing photographs",
    price: `$${realEstatePrices.photosOnly}`,
    packageId: "photos-only",
  },
  {
    title: "Floor plan",
    detail: `$${realEstatePrices.floorPlanUpTo} up to 2,000 sqft / $${realEstatePrices.floorPlanOver} over 2,000 sqft`,
    price: `$${realEstatePrices.floorPlanUpTo} / $${realEstatePrices.floorPlanOver}`,
    packageId: "floor-plan-under-2000",
  },
  {
    title: "Video Tour",
    detail: "Starting at",
    price: `$${realEstatePrices.videoTourFrom}`,
    packageId: "video-tour",
  },
] as const;

export function Pricing() {
  return (
    <section className="section pricing" id="pricing" aria-labelledby="pricing-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow-pill">Real estate media</p>
            <h2 id="pricing-heading">Studio rates for the next listing.</h2>
            <p>Choose the media you need. Other services are booked as a free consultation.</p>
          </div>
        </Reveal>
        <div className="rate-board">
          <article className="rate-feature">
            <p className="kicker">Full Listing Package</p>
            <p className="rate-price">${realEstatePrices.fullPackage}</p>
            <p>Photos, Drone Photos, Floor Plans and Video Tour.</p>
            <Link className="button button-invert" href="/book?package=full-listing">
              Book Now
            </Link>
          </article>
          <div className="rate-cards">
            {rates.map((rate) => (
              <article key={rate.title} className="rate-card">
                <p className="kicker">{rate.detail}</p>
                <h3>{rate.title}</h3>
                <p className="rate-card-price">{rate.price}</p>
                <Link className="button" href={`/book?package=${rate.packageId}`}>
                  Book Now
                </Link>
              </article>
            ))}
          </div>
        </div>
        <p className="rate-note">
          Web design, graphic design, photo and video, social media management,
          and headshots:{" "}
          <Link className="text-link" href="/#contact">
            Book free consultation
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
