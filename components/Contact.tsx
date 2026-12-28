import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/Reveal";
import { studio } from "@/lib/content";

export function Contact() {
  return (
    <section className="section contact" id="contact" aria-labelledby="contact-heading">
      <div className="shell contact-grid">
        <Reveal>
          <div className="contact-copy">
            <p className="eyebrow">Inquiry</p>
            <h2 id="contact-heading">
              Tell us what you
              <br />
              want to <em>make.</em>
            </h2>
            <p>
              A new website, a fresh look, photos, or listing media. Share the
              project and we will reply by email.
            </p>
            <div className="contact-details">
              <a href={studio.emailHref}>{studio.email}</a>
              <a href={studio.phoneHref}>{studio.phoneDisplay}</a>
              <p>Serving {studio.serviceArea}.</p>
            </div>
          </div>
        </Reveal>
        <ContactForm />
      </div>
    </section>
  );
}
