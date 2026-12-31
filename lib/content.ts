export const studio = {
  name: "Wutke Media",
  phoneDisplay: "780-690-8201",
  phoneHref: "tel:+17806908201",
  email: "nicholaswutke@gmail.com",
  emailHref: "mailto:nicholaswutke@gmail.com",
  location: "Port Alberni · Vancouver Island",
  serviceArea: "Port Alberni, Parksville, Qualicum Beach, and Vancouver Island",
  portfolioUrl: "https://zlist.ca/nicholaswutke/portfolio",
  exampleSiteUrl: "https://www.manbirnarang.ca",
  exampleSiteHost: "manbirnarang.ca",
  copyright: "© 2026 Wutke Media · Vancouver Island, BC",
} as const;

export const description =
  "Real estate photography and listing media in Port Alberni and across Vancouver Island: listing photos, drone, floor plans, and video tours. Web design and branding for local businesses.";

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

export const disciplines = [
  {
    index: "01",
    title: "Web Design",
    body: "Websites for businesses, professionals and personal brands. A home online that feels like you.",
    href: "/#contact",
    cta: "Book free consultation",
  },
  {
    index: "02",
    title: "Graphic & Brand Design",
    body: "Logos, branding, print materials and social graphics for a consistent visual identity.",
    href: "/#contact",
    cta: "Book free consultation",
  },
  {
    index: "03",
    title: "Photo & Video",
    body: "Photography and video for your business, products, events and brand stories. Headshots and social media management are available as well.",
    href: "/#contact",
    cta: "Book free consultation",
  },
  {
    index: "04",
    title: "Real Estate Media",
    body: "Photos, drone photos, floor plans and video tours for listings.",
    href: "/rates",
    cta: "View studio rates",
  },
] as const;

export const approach = [
  {
    index: "01",
    title: "Discovery",
    body: "We start with the project, the audience, and what the work needs to do.",
  },
  {
    index: "02",
    title: "Production",
    body: "Design, photography, video, or listing media is made around that brief.",
  },
  {
    index: "03",
    title: "Delivery",
    body: "Finished files, a website, or listing media are handed over ready to use.",
  },
] as const;

export const gallery = [
  {
    src: "/images/wood-kitchen.jpg",
    alt: "Wood kitchen with a granite island and garden window",
    caption: "Wood kitchen",
    span: "feature",
  },
  {
    src: "/images/modern-condo-tower.jpg",
    alt: "Modern condo tower photographed from street level",
    caption: "Condo tower",
    span: "tower",
  },
  {
    src: "/images/curved-staircase.jpg",
    alt: "Curved staircase and tiled entry in a home interior",
    caption: "Curved staircase",
    span: "third",
  },
  {
    src: "/images/portfolio-8.jpg",
    alt: "Living room fireplace with a dark stone surround",
    caption: "Fireplace",
    span: "third",
  },
  {
    src: "/images/autumn-walkway.jpg",
    alt: "Autumn walkway and stairs beside a house",
    caption: "Autumn walkway",
    span: "third",
  },
  {
    src: "/images/commercial-aerial.jpg",
    alt: "Aerial view of a commercial building and parking lot",
    caption: "Commercial aerial",
    span: "half",
  },
  {
    src: "/images/drone-topdown.jpg",
    alt: "Top-down drone photograph of a residential property",
    caption: "Drone top-down",
    span: "half",
  },
  {
    src: "/images/stucco-exterior.jpg",
    alt: "Stucco house exterior with a double garage",
    caption: "Stucco exterior",
    span: "half",
  },
  {
    src: "/images/green-rancher.jpg",
    alt: "Green rancher exterior with a front lawn",
    caption: "Green rancher",
    span: "half",
  },
] as const;

export const galleryPreview = gallery.slice(0, 6);

export const contactUnavailableMessage = `The contact form isn’t available right now. Email ${studio.email} or call ${studio.phoneDisplay} and we’ll get your message.`;

export const contactSendFailedMessage = `We couldn’t send that just now. Email ${studio.email} or call ${studio.phoneDisplay}.`;
