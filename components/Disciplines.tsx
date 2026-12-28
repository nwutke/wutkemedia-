import Link from "next/link";
import { Reveal } from "@/components/Reveal";

export function Disciplines() {
  return (
    <section className="section disciplines" id="services" aria-labelledby="services-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="section-eyebrow">Services</p>
            <h2 id="services-heading">Four practices. One studio.</h2>
          </div>
        </Reveal>
        <div className="service-bento">
          <Reveal className="service-span-featured">
            <article className="service-card is-featured">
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
                  Book Now
                </Link>
                <Link className="text-link" href="/rates">
                  View Rates
                </Link>
              </div>
            </article>
          </Reveal>
          <Reveal>
            <article className="service-card">
              <p className="eyebrow-pill">Web Design</p>
              <h3>A home online that feels like you.</h3>
              <p>Websites for businesses, professionals, and personal brands.</p>
              <a className="text-link" href="#contact">
                Book free consultation
              </a>
            </article>
          </Reveal>
          <Reveal>
            <article className="service-card">
              <p className="eyebrow-pill">Photo & Video</p>
              <h3>Photo and video for the work itself.</h3>
              <p>Photography and video for businesses, products, events, and brand stories.</p>
              <a className="text-link" href="#contact">
                Book free consultation
              </a>
            </article>
          </Reveal>
          <Reveal className="service-span-wide">
            <article className="service-card">
              <p className="eyebrow-pill">Graphic & Brand Design</p>
              <h3>A consistent visual identity.</h3>
              <p>Logos, branding, print materials, and social graphics.</p>
              <a className="text-link" href="#contact">
                Book free consultation
              </a>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
