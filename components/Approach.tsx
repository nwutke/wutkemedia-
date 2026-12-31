import Link from "next/link";
import { Reveal } from "@/components/Reveal";

const steps = [
  {
    index: "01",
    title: "Book or inquire",
    body: "Reserve a listing shoot, or send the project details for a free consultation.",
  },
  {
    index: "02",
    title: "Shoot or design",
    body: "Photography, video, a website, or brand design is made around that brief.",
  },
  {
    index: "03",
    title: "Fast delivery",
    body: "Finished files, a website, or listing media are handed over ready to use.",
  },
] as const;

export function Approach() {
  return (
    <section className="section approach" id="process" aria-labelledby="process-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="section-eyebrow">How it works</p>
            <h2 id="process-heading">Book, make, deliver.</h2>
          </div>
        </Reveal>
        <ol className="process-bento">
          {steps.map((step) => (
            <li key={step.index}>
              <Reveal>
                <p className="index">{step.index}</p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="closing-cta">
          <div>
            <h2>Ready to book your next listing shoot?</h2>
            <p>Book a listing shoot for photos, drone, floor plans, or a video tour.</p>
          </div>
          <div className="closing-actions">
            <Link className="button button-accent" href="/book">
              Book a Shoot
            </Link>
            <a className="button button-dark-outline" href="#contact">
              Book free consultation
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
