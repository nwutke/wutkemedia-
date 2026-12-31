import Link from "next/link";
import { Reveal } from "@/components/Reveal";

const alsoOffering = [
  {
    label: "Web Design",
    title: "A home online that feels like you.",
    body: "Websites for businesses, professionals, and personal brands.",
  },
  {
    label: "Photo & Video",
    title: "Photo and video for the work itself.",
    body: "Photography and video for businesses, products, events, and brand stories.",
  },
  {
    label: "Graphic & Brand Design",
    title: "A consistent visual identity.",
    body: "Logos, branding, print materials, and social graphics.",
  },
] as const;

export function Disciplines() {
  return (
    <section className="section disciplines" id="services" aria-labelledby="services-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="section-eyebrow">Services</p>
            <h2 id="services-heading">
              Real estate media,{" "}
              <br />
              done right.
            </h2>
          </div>
        </Reveal>
        <Reveal>
          <article className="service-card is-featured service-feature">
            <p className="eyebrow-pill">Real Estate Media</p>
            <h3>Listing media for the next property.</h3>
            <div className="tag-row">
              <span>From $80</span>
              <span>Packages from $600</span>
            </div>
            <ul className="service-list">
              <li>Listing photos</li>
              <li>Drone photos</li>
              <li>Floor plans</li>
              <li>Video tours</li>
              <li>Digital staging</li>
            </ul>
            <div className="service-actions">
              <Link className="button" href="/book">
                Book a Shoot
              </Link>
              <Link className="text-link" href="/rates">
                View Rates
              </Link>
            </div>
          </article>
        </Reveal>
        <Reveal>
          <h3 className="also-offering">Also offering</h3>
        </Reveal>
        <div className="service-also">
          {alsoOffering.map((service) => (
            <Reveal key={service.label}>
              <article className="service-card is-compact">
                <p className="eyebrow-pill">{service.label}</p>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
                <a className="text-link" href="#contact">
                  Book free consultation
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
