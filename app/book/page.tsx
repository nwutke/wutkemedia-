import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingScheduler } from "@/components/BookingScheduler";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Book a shoot",
  description: "Reserve a real estate media shoot with Wutke Media.",
  alternates: { canonical: "/book" },
};

export default function BookPage() {
  return (
    <div>
      <Header />
      <main id="main" className="book-page">
        <div className="shell">
          <Suspense fallback={<p>Loading the scheduler…</p>}>
            <BookingScheduler />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
