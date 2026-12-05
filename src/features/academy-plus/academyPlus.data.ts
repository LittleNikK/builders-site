/**
 * Academy+ content and pricing. Everything on the Academy+ page reads from
 * here, so copy, perks and prices can be edited in one place.
 *
 * PRICE: $72/month (USD), billed annually. Override via .env:
 *   NEXT_PUBLIC_ACADEMY_PLUS_PRICE_MONTHLY=72
 *   NEXT_PUBLIC_ACADEMY_PLUS_CURRENCY=USD
 *   NEXT_PUBLIC_ACADEMY_PLUS_ACCESS_UNTIL="Dec 2027"
 */
const envNum = (v: string | undefined, fallback: number) => {
  const n = Number.parseFloat(v ?? "");
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const ACADEMY_PLUS_PRICE = {
  monthly: envNum(process.env.NEXT_PUBLIC_ACADEMY_PLUS_PRICE_MONTHLY, 72),
  currency: process.env.NEXT_PUBLIC_ACADEMY_PLUS_CURRENCY || "USD",
  accessUntil: process.env.NEXT_PUBLIC_ACADEMY_PLUS_ACCESS_UNTIL || "Dec 2027",
  /** Set true to show a "demo price" label next to the price. */
  isDemo: false,
};
export const annualPrice = () => ACADEMY_PLUS_PRICE.monthly * 12;

export const PERKS = [
  "1:1 Founder Mentorship",
  "Priority Event Entry",
  "Weekly Office Hours",
  "Pitch & Deck Reviews",
  "All Academy Courses",
  "Faster Level Reviews",
  "MST Testnet Credits",
  "Partner Tool Discounts",
  "Members-only Meetups",
];

export const MENTOR_TRACKS = [
  { title: "Product & MVP", cadence: "Bi-weekly" },
  { title: "Smart Contracts", cadence: "Bi-weekly" },
  { title: "Go-to-Market", cadence: "Monthly" },
  { title: "Fundraising & Pitch", cadence: "Monthly" },
  { title: "Tokenomics", cadence: "Monthly" },
  { title: "Design & UX", cadence: "Monthly" },
];

export const MENTOR_ROWS = [
  { title: "Office Hours", body: "Drop into weekly live office hours with MST engineers and founders" },
  { title: "Deck Review", body: "Get your pitch deck reviewed by the MST team before demo day" },
  { title: "Fast Track", body: "Dedicated reviewer for your program level submissions" },
];

export const EVENT_CARDS = [
  { title: "Buildathons", body: "Reserved seats at every MST buildathon, even after registrations close" },
  { title: "Campus Workshops", body: "Join any MST workshop at partner colleges across India" },
  { title: "Founder Meetups", body: "Members-only meetups with founders, mentors and investors" },
];

export const CITIES = [
  "Pune", "Mumbai", "Bengaluru", "New Delhi", "Hyderabad", "Chennai",
  "Sangli", "Kolhapur", "Nagpur", "Ahmedabad", "Jaipur", "Kolkata",
];

export const BUILD_ROWS = [
  { title: "No deadlines", body: "Join any buildathon after signups close if you're building on MST" },
  { title: "Faster reviews", body: "Level submissions reviewed within 48 hours" },
  { title: "Priority grants", body: "First look for grant review when your project qualifies" },
];

/** Partner-perk slots. Placeholder entries: replace with real partners once agreed. */
export const DEALS = [
  { name: "Cloud Hosting", category: "Infrastructure", offer: "Credits for hosting your MVP for 6 months" },
  { name: "RPC & Nodes", category: "Infrastructure", offer: "Free premium RPC tier on MST testnet" },
  { name: "Smart Contract Audit", category: "Security", offer: "Discounted pre-audit code review" },
  { name: "Design Suite", category: "Productivity", offer: "50% off design tools for 6 months" },
  { name: "Workspace Tools", category: "Productivity", offer: "Free team plan for your startup" },
  { name: "Legal & Incorporation", category: "Business", offer: "Discounted company registration support" },
];

export const ONCHAIN_ROWS = [
  { stat: "10,000", label: "testnet credits", title: "MST testnet credits to deploy and test your contracts", note: "refreshed every quarter" },
  { stat: "3", label: "projects", title: "Register up to three projects under one membership", note: "switch between them any time" },
  { stat: "24h", label: "support", title: "Priority technical support from the MST core team", note: "via the members channel" },
];
