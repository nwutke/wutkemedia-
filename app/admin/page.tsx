import type { Metadata } from "next";
import { AdminApp } from "@/components/AdminApp";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div>
      <Header />
      <main id="main" className="book-page">
        <div className="shell">
          <AdminApp />
        </div>
      </main>
      <Footer />
    </div>
  );
}
