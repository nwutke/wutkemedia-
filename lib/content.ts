export const studio = {
  name: "Wutke Media",
  phoneDisplay: "780-690-8201",
  phoneHref: "tel:+17806908201",
  email: "nicholaswutke@gmail.com",
  emailHref: "mailto:nicholaswutke@gmail.com",
  location: "Vancouver Island",
  serviceArea: "Vancouver Island",
  portfolioUrl: "https://zlist.ca/nicholaswutke/portfolio",
  exampleSiteUrl: "https://www.manbirnarang.ca",
  exampleSiteHost: "manbirnarang.ca",
  copyright: "© 2026 Wutke Media · Vancouver Island, BC",
} as const;

export const description =
  "Real estate photography and listing media on Vancouver Island: listing photos, drone, floor plans, and video tours. Web design and branding for local businesses.";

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

export const galleryPreview = [
  {
    src: "/images/gallery/01-twilight-319.jpg",
    alt: "Twilight exterior of a Vancouver Island home",
    caption: "Twilight exterior",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/wood-kitchen.jpg",
    alt: "Wood kitchen with a granite island and garden window",
    caption: "Wood kitchen",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/modern-condo-tower.jpg",
    alt: "Modern condo tower photographed from street level",
    caption: "Condo tower",
    width: 1024,
    height: 1535,
  },
  {
    src: "/images/curved-staircase.jpg",
    alt: "Curved staircase and tiled entry in a home interior",
    caption: "Curved staircase",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/02-twilight-322.jpg",
    alt: "Twilight exterior of a home with a garage and front yard",
    caption: "Twilight yard",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/portfolio-8.jpg",
    alt: "Living room fireplace with a dark stone surround",
    caption: "Fireplace",
    width: 1451,
    height: 1084,
  },
  {
    src: "/images/autumn-walkway.jpg",
    alt: "Autumn walkway and stairs beside a house",
    caption: "Autumn walkway",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/08-interior-104.jpg",
    alt: "Living room with a sectional sofa and fireplace",
    caption: "Living room",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/04-exterior-019.jpg",
    alt: "Exterior of a house with a backyard path",
    caption: "House exterior",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/09-interior-108.jpg",
    alt: "Bright modern kitchen with island",
    caption: "Kitchen island",
    width: 1457,
    height: 1079,
  },
  {
    src: "/images/gallery/03-twilight-324.jpg",
    alt: "Twilight patio beside a home",
    caption: "Twilight patio",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/10-interior-110.jpg",
    alt: "Bathroom with a freestanding tub and glass shower",
    caption: "Bathroom",
    width: 2000,
    height: 1500,
  },
  {
    src: "/images/commercial-aerial.jpg",
    alt: "Aerial view of a commercial building and parking lot",
    caption: "Commercial aerial",
    width: 1672,
    height: 941,
  },
  {
    src: "/images/gallery/11-interior-121.jpg",
    alt: "Bright kitchen with a dark island and white cabinets",
    caption: "White kitchen",
    width: 1451,
    height: 1084,
  },
  {
    src: "/images/gallery/05-exterior-022.jpg",
    alt: "Exterior of a shingled house and lawn",
    caption: "Shingled house",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/12-interior-220.jpg",
    alt: "Kitchen with a dark island and light wood floor",
    caption: "Galley kitchen",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/06-exterior-036.jpg",
    alt: "Exterior of a house with a raised deck",
    caption: "Raised deck",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/13-interior-105.jpg",
    alt: "Bedroom with a bed and bench",
    caption: "Bedroom",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/07-exterior-046.jpg",
    alt: "Exterior of a house with a covered porch",
    caption: "Covered porch",
    width: 1448,
    height: 1086,
  },
  {
    src: "/images/gallery/14-interior-266.jpg",
    alt: "Kitchen with a wood island and light countertop",
    caption: "Wood island",
    width: 1448,
    height: 1086,
  },
] as const;

export const contactUnavailableMessage = `The contact form isn’t available right now. Email ${studio.email} or call ${studio.phoneDisplay} and we’ll get your message.`;

export const contactSendFailedMessage = `We couldn’t send that just now. Email ${studio.email} or call ${studio.phoneDisplay}.`;
