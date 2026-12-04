export const studio = {
  name: "Wutke Media",
  phoneDisplay: "780-690-8201",
  phoneHref: "tel:+17806908201",
  email: "nicholaswutke@gmail.com",
  emailHref: "mailto:nicholaswutke@gmail.com",
  location: "Vancouver Island, BC",
  portfolioUrl: "https://zlist.ca/nicholaswutke/portfolio",
  exampleSiteUrl: "https://www.manbirnarang.ca",
  exampleSiteHost: "manbirnarang.ca",
  copyright: "© 2026 Wutke Media · Vancouver Island, BC",
} as const;

export const description =
  "Wutke Media is a creative studio on Vancouver Island, BC. Web design, graphic design, photography, video, social media, headshots, and real estate media.";

export const realEstatePrices = {
  fullPackage: 600,
  photosOnly: 260,
  floorPlanUpTo: 80,
  floorPlanOver: 100,
  videoTourFrom: 300,
} as const;

export const PROJECT_TYPES = [
  "Web design — contact for a quote",
  "Graphic design — contact for a quote",
  "Photo & video — contact for a quote",
  "Social media management — contact for a quote",
  "Headshots — contact for a quote",
  `Real Estate: Full Listing Package — $${realEstatePrices.fullPackage}`,
  `Real Estate: Photos only — $${realEstatePrices.photosOnly}`,
  `Real Estate: Floor Plan — $${realEstatePrices.floorPlanUpTo} up to 2,000 sq ft, $${realEstatePrices.floorPlanOver} over 2,000 sq ft`,
  `Real Estate: Video Tour — from $${realEstatePrices.videoTourFrom}`,
  "Something else / let's talk",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export const services = [
  {
    number: "01 / BUILD",
    lines: ["Web Design"],
    body: "Websites for businesses, professionals and personal brands. A home online that feels like you.",
    href: "#contact",
    cta: "Contact for a quote",
  },
  {
    number: "02 / SHAPE",
    lines: ["Graphic Design"],
    body: "Logos, branding, print materials and social graphics for a consistent visual identity.",
    href: "#contact",
    cta: "Contact for a quote",
  },
  {
    number: "03 / CAPTURE",
    lines: ["Photo & Video"],
    body: "Photography and video for your business, products, events and brand stories.",
    href: "#contact",
    cta: "Contact for a quote",
  },
  {
    number: "04 / CONNECT",
    lines: ["Social Media", "Management"],
    body: "Keep your business or personal brand present with social media management.",
    href: "#contact",
    cta: "Contact for a quote",
  },
  {
    number: "05 / INTRODUCE",
    lines: ["Headshots"],
    body: "A personal introduction for your website, professional profiles and marketing.",
    href: "#contact",
    cta: "Contact for a quote",
  },
  {
    number: "06 / SHOWCASE",
    lines: ["Real Estate Media"],
    body: "Photos, drone photos, floor plans and video tours for listings.",
    href: "#pricing",
    cta: "Explore media pricing",
  },
] as const;

export const gallery = [
  {
    src: "/images/portfolio-8.jpg",
    alt: "Living room and fireplace from the Wutke Media portfolio",
    caption: "Light & detail",
    index: "01",
    featured: true,
  },
  {
    src: "/images/portfolio-0.jpg",
    alt: "Exterior of a home photographed by Wutke Media",
    caption: "Street-level perspective",
    index: "02",
    featured: false,
  },
  {
    src: "/images/portfolio-3.jpg",
    alt: "Aerial property photo by Wutke Media",
    caption: "A view from above",
    index: "03",
    featured: false,
  },
  {
    src: "/images/portfolio-7.jpg",
    alt: "Kitchen interior from the Wutke Media portfolio",
    caption: "Interior photography",
    index: "04",
    featured: false,
  },
  {
    src: "/images/portfolio-9.jpg",
    alt: "Bedroom photographed by Wutke Media",
    caption: "The quiet details",
    index: "05",
    featured: false,
  },
] as const;

export const contactUnavailableMessage = `The contact form isn’t available right now. Email ${studio.email} or call ${studio.phoneDisplay} and we’ll get your message.`;

export const contactSendFailedMessage = `We couldn’t send that just now. Email ${studio.email} or call ${studio.phoneDisplay}.`;
