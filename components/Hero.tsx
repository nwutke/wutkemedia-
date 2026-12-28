import Link from "next/link";

const chips = ["Web Design", "Branding", "Photo & Video", "Real Estate Media"];

export function Hero() {
  return (
    <section className="hero" id="home" aria-labelledby="home-heading">
      <div className="shell">
        <div className="hero-card">
          <p className="eyebrow-pill">• Port Alberni · Vancouver Island</p>
          <h1 id="home-heading">Visuals that make people stop.</h1>
          <p className="lede">
            Web design, branding, photo, video, and real estate media — crafted
            in Port Alberni for businesses and realtors across Vancouver Island.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/book">
              Book Now
            </Link>
            <a className="button button-outline" href="#work">
              View Portfolio →
            </a>
          </div>
          <ul className="chip-row">
            {chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
