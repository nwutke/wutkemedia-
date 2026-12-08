import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/Reveal";
import { studio } from "@/lib/content";

export function Contact() {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-heading">
      <div className="wrap contact-grid">
        <Reveal>
          <div className="contact-copy">
            <p className="eyebrow">05 / Let&apos;s create something</p>
            <h2 id="contact-heading">Your next idea starts here.</h2>
            <p>
              A new website, a fresh look, photos or a bigger creative idea? Tell
              us what you have in mind.
            </p>
            <div className="contact-details">
              <a href={studio.phoneHref}>{studio.phoneDisplay}</a>
              <a href={studio.emailHref}>{studio.email}</a>
              <small>Based on Vancouver Island, BC</small>
            </div>
          </div>
        </Reveal>
        <ContactForm />
      </div>
    </section>
  );
}
