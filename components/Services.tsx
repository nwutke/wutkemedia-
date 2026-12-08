import { Fragment } from "react";
import { Reveal } from "@/components/Reveal";
import { services } from "@/lib/content";

export function Services() {
  return (
    <section className="section" id="services" aria-labelledby="services-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-intro">
            <p className="eyebrow">01 / What we do</p>
            <h2 id="services-heading">
              Your ideas. Your brand.
              <br />
              One creative partner.
            </h2>
            <p>
              For small businesses, growing brands, independent professionals and
              real estate agents. Let’s make something that feels like you.
            </p>
          </div>
        </Reveal>
        <ul className="service-grid">
          {services.map((service) => {
            const [, kicker] = service.number.split(" / ");
            return (
              <li key={service.number}>
                <a className="service-card" href={service.href}>
                  <span className="service-kicker">{kicker}</span>
                  <span className="service-name">
                    {service.lines.map((line, lineIndex) => (
                      <Fragment key={line}>
                        {lineIndex > 0 ? " " : null}
                        {line}
                      </Fragment>
                    ))}
                  </span>
                  <span className="service-body">{service.body}</span>
                  <span className="text-link">{service.cta} ↗</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
