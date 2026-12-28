import { description, realEstatePrices, studio } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";

export function JsonLd() {
  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: studio.name,
    description,
    url: siteUrl,
    image: `${siteUrl}/images/wood-kitchen.jpg`,
    telephone: "+1-780-690-8201",
    email: studio.email,
    areaServed: [
      { "@type": "City", name: "Port Alberni" },
      { "@type": "City", name: "Parksville" },
      { "@type": "City", name: "Qualicum Beach" },
      { "@type": "AdministrativeArea", name: "Vancouver Island" },
    ],
    address: {
      "@type": "PostalAddress",
      addressRegion: "BC",
      addressCountry: "CA",
    },
    sameAs: [studio.portfolioUrl],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Real estate media",
      itemListElement: [
        {
          "@type": "Offer",
          name: "Full Listing Package",
          description: "Includes Photos, Drone Photos, Floor Plans and Video Tour.",
          price: String(realEstatePrices.fullPackage),
          priceCurrency: "CAD",
        },
        {
          "@type": "Offer",
          name: "Photos only",
          price: String(realEstatePrices.photosOnly),
          priceCurrency: "CAD",
        },
        {
          "@type": "Offer",
          name: "Floor Plan",
          description: "$80 up to 2,000 sq ft, $100 over 2,000 sq ft",
          priceSpecification: [
            {
              "@type": "PriceSpecification",
              price: String(realEstatePrices.floorPlanUpTo),
              priceCurrency: "CAD",
              description: "Up to 2,000 sq ft",
            },
            {
              "@type": "PriceSpecification",
              price: String(realEstatePrices.floorPlanOver),
              priceCurrency: "CAD",
              description: "Over 2,000 sq ft",
            },
          ],
        },
        {
          "@type": "Offer",
          name: "Video Tour",
          description: "Starting at",
          priceSpecification: {
            "@type": "PriceSpecification",
            minPrice: String(realEstatePrices.videoTourFrom),
            priceCurrency: "CAD",
          },
        },
      ],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
