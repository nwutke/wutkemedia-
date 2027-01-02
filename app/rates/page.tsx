import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Pricing } from "@/components/Pricing";

export const metadata: Metadata = {
  title: "Real estate media rates",
  description:
    "Real estate media rates from Wutke Media: Full Listing Package, photos, floor plans, and video tours.",
  alternates: { canonical: "/rates" },
};

export default function RatesPage() {
  return (
    <div>
      <Header />
      <main id="main" className="rates-page">
        <Pricing />
      </main>
      <Footer />
    </div>
  );
}
