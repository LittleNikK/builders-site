import type { OceanDef } from "./types";

export const OCEANS: readonly OceanDef[] = [
  {
    "n": "01",
    "name": "Genesis",
    "subtitle": "Entry level · Open applications",
    "lat": 20,
    "lon": -158,
    "coords": "20°N 158°W",
    "region": "Pacific · Entry level",
    "hue": "#5B91FF",
    "deep": "#0a1d25",
    "horizon": "#9db8c0",
    "zenith": "#1e3a48",
    "sun": "#ffe2c0",
    "amp": 0.55,
    "aurora": 0,
    "badge": "Genesis",
    "description": "Identify a real problem, propose a blockchain-enabled solution, define the startup's potential and begin building its identity and community from Day 1.",
    "tasks": [
      {
        "id": "g1",
        "title": "Founder & Team Registration",
        "type": "chain",
        "brief": "Create builder profile, register team members and roles, select project category, create startup/project profile, and link GitHub, LinkedIn and other profiles."
      },
      {
        "id": "g2",
        "title": "Idea & Problem Validation",
        "type": "link",
        "proof": "Problem research URL",
        "brief": "Define the problem statement, why it matters, target users, existing alternatives, frequency, and evidence through surveys, interviews, or research."
      },
      {
        "id": "g3",
        "title": "Startup Pitch & Business Plan",
        "type": "chain",
        "brief": "Prepare startup pitch deck, proposed solution, value proposition, TAM/SAM/SOM market research, competitor analysis, business model, why MST Blockchain, and roadmap."
      },
      {
        "id": "g4",
        "title": "GTM Day 1: Startup Identity & Public Building",
        "type": "chain",
        "brief": "Create startup accounts on X, LinkedIn and Instagram, build visual identity, announce building on MST Blockchain, share public roadmap, and maintain a weekly build log."
      },
      {
        "id": "g5",
        "title": "Genesis Approval Gate",
        "type": "review",
        "proof": "Submission package URL",
        "brief": "Submit pitch deck, problem research, business plan, team profiles, initial roadmap, GTM plan, and social links for MST review to unlock Level 2: Atlantic."
      }
    ]
  },
  {
    "n": "02",
    "name": "Builder",
    "subtitle": "Validation stage · Problem-solution fit",
    "lat": 32,
    "lon": -40,
    "coords": "32°N 040°W",
    "region": "Atlantic · Validation stage",
    "hue": "#00D09C",
    "deep": "#03241c",
    "horizon": "#45b08c",
    "zenith": "#072b24",
    "sun": "#d4ffea",
    "amp": 0.95,
    "aurora": 0,
    "badge": "Builder",
    "description": "Prove that the problem exists, users need the solution, and the startup has a viable business direction.",
    "tasks": [
      {
        "id": "b1",
        "title": "Customer Discovery",
        "type": "review",
        "proof": "Interview & survey evidence URL",
        "brief": "Conduct user interviews, survey potential users, document user pain points, identify early adopters, and collect validation evidence."
      },
      {
        "id": "b2",
        "title": "Business Validation",
        "type": "link",
        "proof": "Business model URL",
        "brief": "Refine the value proposition, define target user personas, identify competitors, define differentiators, and validate the business model and monetization strategy."
      },
      {
        "id": "b3",
        "title": "Product Architecture",
        "type": "chain",
        "brief": "Deliver Product Requirement Document (PRD), feature breakdown, system architecture, user flows, tech stack, blockchain architecture, and smart contract requirements."
      },
      {
        "id": "b4",
        "title": "GTM & Community Building",
        "type": "review",
        "proof": "Waitlist & GTM logs URL",
        "brief": "Refine brand positioning, publish weekly progress and research findings, launch waitlist/early-access registrations, and run community feedback sessions to unlock Level 3: Indian Ocean."
      }
    ]
  },
  {
    "n": "03",
    "name": "Creator",
    "subtitle": "Development stage · Core product",
    "lat": -22,
    "lon": 78,
    "coords": "22°S 078°E",
    "region": "Indian Ocean · Development stage",
    "hue": "#b088ff",
    "deep": "#12062b",
    "horizon": "#7c52d6",
    "zenith": "#080318",
    "sun": "#f5d0ff",
    "amp": 0.72,
    "aurora": 0.85,
    "badge": "Creator",
    "description": "Convert the approved concept into a working product with core functionality and MST Blockchain integration.",
    "tasks": [
      {
        "id": "c1",
        "title": "Core Development & Repository",
        "type": "link",
        "proof": "GitHub repository URL",
        "brief": "Build core product functionality (frontend, backend, APIs, business logic) with a GitHub repository, readme/setup docs, code review, and weekly commits."
      },
      {
        "id": "c2",
        "title": "MST Blockchain Integration",
        "type": "link",
        "proof": "Testnet tx & MSTScan URL",
        "brief": "Integrate MST Blockchain, wallet flows, smart contract implementation, testnet deployment, transaction flow, MSTScan verification, and on-chain documentation."
      },
      {
        "id": "c3",
        "title": "Public GTM & Creator Gate",
        "type": "review",
        "proof": "Demo video & progress report URL",
        "brief": "Publish weekly product demos, dev threads, and technical content; submit working build, testnet proof, demo video, and docs to unlock Level 4: Southern Ocean."
      }
    ]
  },
  {
    "n": "04",
    "name": "Prototyper",
    "subtitle": "Prototype stage · End-to-end product",
    "lat": -58,
    "lon": 60,
    "coords": "58°S 060°E",
    "region": "Southern Ocean · Prototype stage",
    "hue": "#ffa654",
    "deep": "#240f04",
    "horizon": "#e88b48",
    "zenith": "#2c1208",
    "sun": "#ffdca8",
    "amp": 1.05,
    "aurora": 0,
    "badge": "Prototyper",
    "description": "Build a functional prototype that users can test end-to-end.",
    "tasks": [
      {
        "id": "p1",
        "title": "Complete User Journey",
        "type": "link",
        "proof": "Prototype URL",
        "brief": "Connect frontend, backend, database, smart contracts, and wallet integration into complete user workflows with error handling."
      },
      {
        "id": "p2",
        "title": "Product Testing & Prototype Release",
        "type": "chain",
        "brief": "Complete internal QA, functional, smart contract & usability testing, deploy test environment, and publish product documentation, onboarding, and demo."
      },
      {
        "id": "p3",
        "title": "GTM Validation & Beta Campaign",
        "type": "review",
        "proof": "Testing & GTM report URL",
        "brief": "Recruit beta users, run product demos and beta campaigns, collect feedback and bug resolutions, and submit reports to unlock Level 5: Mediterranean."
      }
    ]
  },
  {
    "n": "05",
    "name": "Launcher",
    "subtitle": "MVP & launch stage · Live users",
    "lat": 35,
    "lon": 18,
    "coords": "35°N 018°E",
    "region": "Mediterranean · MVP & launch stage",
    "hue": "#5B91FF",
    "deep": "#030d2b",
    "horizon": "#3b6ef5",
    "zenith": "#020617",
    "sun": "#c7dcff",
    "amp": 1.65,
    "aurora": 0.25,
    "badge": "Launcher",
    "description": "Launch the MVP, onboard real users and start testing product-market demand.",
    "tasks": [
      {
        "id": "l1",
        "title": "MVP Launch",
        "type": "chain",
        "brief": "Ship the live product, product website, domain, complete onboarding, product documentation, support channel, and user analytics."
      },
      {
        "id": "l2",
        "title": "Product Readiness",
        "type": "chain",
        "brief": "Resolve critical bugs, improve user experience, optimize performance, complete security review, and publish release notes."
      },
      {
        "id": "l3",
        "title": "GTM Launch",
        "type": "link",
        "proof": "Website & campaign URL",
        "brief": "Execute launch campaign, product announcements, community launch, early-user onboarding, demo events, partnerships, and acquisition campaigns."
      },
      {
        "id": "l4",
        "title": "Early Traction & Launcher Gate",
        "type": "review",
        "proof": "Analytics & traction report URL",
        "brief": "Track user registrations, active users, retention, on-chain activity, and early revenue; submit live MVP and traction report to unlock Level 6: Caribbean."
      }
    ]
  },
  {
    "n": "06",
    "name": "Mainnet",
    "subtitle": "Traction & growth stage · Sustainable scale",
    "lat": 18,
    "lon": -74,
    "coords": "18°N 074°W",
    "region": "Caribbean · Traction & growth stage",
    "hue": "#ff5c5c",
    "deep": "#240504",
    "horizon": "#b83227",
    "zenith": "#0d0101",
    "sun": "#ffc2b8",
    "amp": 1.25,
    "aurora": 0,
    "badge": "Mainnet",
    "description": "Move from early users to sustainable traction, with real product usage, real transactions where applicable, and a measurable growth strategy.",
    "tasks": [
      {
        "id": "m1",
        "title": "Mainnet Deployment",
        "type": "review",
        "proof": "Verified contract & MSTScan URL",
        "brief": "Complete Mainnet deployment, smart contract verification, security and risk review, production release, real transaction flows, and product monitoring."
      },
      {
        "id": "m2",
        "title": "Growth & GTM Scaling",
        "type": "chain",
        "brief": "Scale user acquisition, retention, transactions, partnerships, referral programs, community activation, and conversion funnel optimization."
      },
      {
        "id": "m3",
        "title": "Product & Business Metrics",
        "type": "chain",
        "brief": "Report MAU, returning users, transactions, unique wallets, revenue, conversion rate, retention, and social impact to unlock Level 7: Arctic."
      }
    ]
  },
  {
    "n": "07",
    "name": "Pioneer",
    "subtitle": "Final level · Selective · Ecosystem leader",
    "lat": 80,
    "lon": -10,
    "coords": "80°N 010°W",
    "region": "Arctic · Final level · Selective",
    "hue": "#ffd27d",
    "deep": "#06151c",
    "horizon": "#d4e2c8",
    "zenith": "#0d222e",
    "sun": "#fff5d6",
    "amp": 0.42,
    "aurora": 1,
    "badge": "Pioneer",
    "description": "Scale your startup, strengthen your business, create meaningful impact on MST Blockchain and become a Pioneer builder. Arctic represents the final 1% of the journey.",
    "tasks": [
      {
        "id": "x1",
        "title": "Scale the Product & Business Growth",
        "type": "review",
        "proof": "Scale & growth metrics URL",
        "brief": "Scale product infrastructure, roadmap, UX, security and reliability while driving revenue growth, partnerships, enterprise customers, and expansion."
      },
      {
        "id": "x2",
        "title": "Startup Sustainability & Ecosystem",
        "type": "chain",
        "brief": "Deliver 12-month business & financial projections, funding/team/compliance plan, mentor new builders, participate in MST events, and build integrations."
      },
      {
        "id": "x3",
        "title": "Pioneer Review & Final Recognition",
        "type": "link",
        "proof": "Founder presentation & dossier URL",
        "brief": "Complete founder presentation, product showcase, business & traction review, and ecosystem impact report to earn the Pioneer badge, certificate, and featured recognition."
      }
    ]
  }
];
