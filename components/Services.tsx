import { Fragment } from "react";
import { Reveal } from "@/components/Reveal";
import { services } from "@/lib/content";

export function Services() {
  return (
    <section className="section services" id="services" aria-labelledby="services-heading">
      <div className="wrap">
        <Reveal>
          <div className="section-intro section-intro-split">
            <div>
              <p className="eyebrow">01 / What we do</p>
              <h2 id="services-heading">
                Your ideas. Your brand.
                <br />
                One creative partner.
              </h2>
            </div>
            <p>
              For small businesses, growing brands, independent professionals and
              real estate agents. Let’s make something that feels like you.
            </p>
          </div>
        </Reveal>
        <ul className="service-list">
          {services.map((service) => {
            const [index, kicker] = service.number.split(" / ");
            return (
              <li key={service.number}>
                <a className="service-row" href={service.href}>
                  <span className="service-index">{index}</span>
                  <span className="service-kicker">{kicker}</span>
                  <span className="service-copy">
                    <span className="service-name">
                      {service.lines.map((line, lineIndex) => (
                        <Fragment key={line}>
                          {lineIndex > 0 ? " " : null}
                          {line}
                        </Fragment>
                      ))}
                    </span>
                    <span className="service-body">{service.body}</span>
                  </span>
                  <span className="text-link">{service.cta}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
