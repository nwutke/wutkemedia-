import { Reveal } from "@/components/Reveal";
import { approach } from "@/lib/content";

export function Approach() {
  return (
    <section className="section approach" id="approach" aria-labelledby="approach-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Studio approach</p>
            <h2 id="approach-heading">
              A clear path from
              <br />
              brief to <em>delivery.</em>
            </h2>
          </div>
        </Reveal>
        <ol className="approach-grid">
          {approach.map((step) => (
            <li key={step.index}>
              <Reveal>
                <p className="index">{step.index}</p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
