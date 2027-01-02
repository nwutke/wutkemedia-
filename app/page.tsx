import { Approach } from "@/components/Approach";
import { Contact } from "@/components/Contact";
import { Disciplines } from "@/components/Disciplines";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Work } from "@/components/Work";

export default function HomePage() {
  return (
    <div>
      <Header />
      <main id="main">
        <Hero />
        <Disciplines />
        <Work />
        <Approach />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
