import { Reveal } from "@/components/Reveal";
import { disciplines } from "@/lib/content";

export function Disciplines() {
  return (
    <section className="section disciplines" id="services" aria-labelledby="services-heading">
      <div className="shell">
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Disciplines</p>
            <h2 id="services-heading">
              Four ways the studio
              <br />
              helps a brand <em>arrive.</em>
            </h2>
            <p>
              Web design, graphic and brand design, photo and video, and real
              estate media. Other services are quoted directly.
            </p>
          </div>
        </Reveal>
        <div className="discipline-grid">
          {disciplines.map((item) => (
            <Reveal key={item.index}>
              <article className="discipline-card">
                <p className="index">{item.index}</p>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <a className="text-link" href={item.href}>
                  {item.cta}
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
