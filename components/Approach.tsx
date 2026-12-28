import { Reveal } from "@/components/Reveal";
import { approach } from "@/lib/content";

export function Approach() {
  return (
    <section className="section approach" id="process" aria-labelledby="process-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="kicker">Process</p>
            <h2 id="process-heading">Discovery, production, delivery.</h2>
          </div>
        </Reveal>
        <ol className="process-strip">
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
