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
    title: "Floor Plan",
    detail: "Up to 2,000 sq ft",
    price: `$${realEstatePrices.floorPlanUpTo}`,
    packageId: "floor-plan-under-2000",
  },
  {
    title: "Floor Plan",
    detail: "Over 2,000 sq ft",
    price: `$${realEstatePrices.floorPlanOver}`,
    packageId: "floor-plan-over-2000",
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
            <p className="kicker">Real estate media</p>
            <h2 id="pricing-heading">Studio rates for the next listing.</h2>
            <p>Choose the media you need. Other services are quoted on request.</p>
          </div>
        </Reveal>
        <div className="rate-board">
          <article className="rate-feature">
            <p className="kicker">Full Listing Package</p>
            <p className="rate-price">${realEstatePrices.fullPackage}</p>
            <p>Includes Photos, Drone Photos, Floor Plans and Video Tour.</p>
            <Link className="button button-invert" href="/book?package=full-listing">
              Book Now
            </Link>
          </article>
          <div className="rate-cards">
            {rates.map((rate) => (
              <article key={`${rate.title}-${rate.detail}`} className="rate-card">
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
          and headshots: contact for a quote.
        </p>
      </div>
    </section>
  );
}
