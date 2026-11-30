import type { MstSiteData } from "./types";

export const MST_SITE: MstSiteData = {
  "chainStats": [
    {
      "value": "86,000+",
      "label": "Active validators"
    },
    {
      "value": "4,000+",
      "label": "TPS capacity"
    },
    {
      "value": "3.0 s",
      "label": "Average block time"
    },
    {
      "value": "0.001 MSTC",
      "label": "Average txn fee"
    }
  ],
  "introCounters": [
    {
      "to": 7,
      "suffix": " Levels",
      "label": "Structured checkpoints from Genesis to Pioneer"
    },
    {
      "to": 7,
      "suffix": " Badges",
      "label": "Verified badge earned on every level approval"
    },
    {
      "to": 1,
      "suffix": " Certificate",
      "label": "Certified Pioneer startup recognition on completion"
    }
  ],
  "faqs": [
    {
      "q": "How does the 7-level Startup Builder program work?",
      "a": "Sign up, register your team and project, unlock the program, then work through the seven levels (Genesis to Pioneer) at your own pace."
    },
    {
      "q": "How do checkpoints and badges unlock?",
      "a": "At each level you complete the requirements and submit your work. Once reviewed and approved by the MST team, you earn that level's badge and the next level unlocks."
    },
    {
      "q": "What is Level 01 (Genesis)?",
      "a": "Genesis helps you enter the MST ecosystem: create an MST wallet, learn blockchain basics, claim testnet tokens, make a testnet transaction, explore MSTScan, set up your dev environment, and deploy a basic contract."
    },
    {
      "q": "Are projects listed publicly?",
      "a": "Yes. Every project on the program is listed in the public Projects directory along with the level it has reached."
    },
    {
      "q": "What is included in MasterStroke Academy+?",
      "a": "Self-paced courses (Fundamentals, Solidity, Security), 1:1 mentor sessions, a 2-month ecosystem internship across 7 tracks, and on-chain NFT developer certification."
    },
    {
      "q": "How do I earn the Pioneer certificate?",
      "a": "Complete all seven levels—from Genesis, Builder, Creator, Prototyper, Launcher, and Mainnet through Pioneer—to graduate as a scaled, certified Pioneer startup."
    }
  ],
  "funnelStages": [
    {
      "idx": 0,
      "n": "01",
      "ocean": "Pacific",
      "stage": "Genesis",
      "gtm": "Founder registration · Problem validation · Pitch & Day-1 GTM",
      "objective": "Identify a real problem, propose a blockchain-enabled solution, define the startup's potential and begin building its identity from Day 1.",
      "grantPct": "Entry"
    },
    {
      "idx": 1,
      "n": "02",
      "ocean": "Atlantic",
      "stage": "Builder",
      "gtm": "Customer discovery · Business validation · PRD · Community",
      "objective": "Prove that the problem exists, users need the solution, and the startup has a viable business direction.",
      "grantPct": "Validation"
    },
    {
      "idx": 2,
      "n": "03",
      "ocean": "Indian Ocean",
      "stage": "Creator",
      "gtm": "Core dev · MST Blockchain integration · GitHub · Public GTM",
      "objective": "Convert the approved concept into a working product with core functionality and MST Blockchain integration.",
      "grantPct": "Dev"
    },
    {
      "idx": 3,
      "n": "04",
      "ocean": "Southern Ocean",
      "stage": "Prototyper",
      "gtm": "Complete user journey · QA & testing · Beta GTM validation",
      "objective": "Build a functional prototype that users can test end-to-end and prepare for a controlled MVP launch.",
      "grantPct": "Prototype"
    },
    {
      "idx": 4,
      "n": "05",
      "ocean": "Mediterranean",
      "stage": "Launcher",
      "gtm": "Live MVP · Product readiness · GTM launch · Early traction",
      "objective": "Launch the MVP, onboard real users and start testing product-market demand beyond a demo.",
      "grantPct": "MVP"
    },
    {
      "idx": 5,
      "n": "06",
      "ocean": "Caribbean",
      "stage": "Mainnet",
      "gtm": "Mainnet deploy · Growth · GTM scaling · Business metrics",
      "objective": "Move from early users to sustainable traction, with real product usage, real transactions, and measurable growth.",
      "grantPct": "Mainnet"
    },
    {
      "idx": 6,
      "n": "07",
      "ocean": "Arctic",
      "stage": "Pioneer",
      "gtm": "Scale product · Sustainability · Ecosystem · Pioneer review",
      "objective": "Scale your startup, strengthen your business, create meaningful impact on MST Blockchain and become a Pioneer builder.",
      "grantPct": "Top 1%"
    }
  ],
  "events": [
    {
      "id": "mst-buildathon",
      "type": "Buildathon",
      "format": "Online",
      "status": "Open",
      "badge": "Registration Open",
      "image": "/assets/editorial/event-buildathon.jpg",
      "title": "Next MST Buildathon",
      "date": "Dates opening soon · 48-hour sprint",
      "location": "Online + Select Cities",
      "prizePool": "$25,000 + Grant Fast-Track",
      "summary": "48-hour build sprint. Turn your idea into a working MVP with prizes, mentorship, and internship pathways.",
      "tracks": [
        "DeFi & Payments",
        "Real-World Assets",
        "AI + On-chain Verification",
        "Consumer dApps"
      ],
      "schedule": [
        {
          "time": "Day 1 · 10:00",
          "item": "Opening keynote, MST SDK setup & team formation"
        },
        {
          "time": "Day 1 · 18:00",
          "item": "Mentor office hours & architecture checkpoints"
        },
        {
          "time": "Day 2 · 14:00",
          "item": "Final testnet deployment & MSTScan verification"
        },
        {
          "time": "Day 2 · 18:00",
          "item": "Live demo day & winner announcements"
        }
      ],
      "sponsors": [
        "MST Foundation",
        "SARAL",
        "ChainPay",
        "ProofEasy"
      ],
      "judges": [
        "Rohan Deshmukh (Core Protocol)",
        "Ananya Iyer (Ecosystem Lead)",
        "Vikram Nair (WASMify)"
      ]
    },
    {
      "id": "campusverse",
      "type": "Campus",
      "format": "In-Person",
      "status": "Live",
      "badge": "Ongoing",
      "image": "/assets/editorial/event-campus.jpg",
      "title": "CampusVerse",
      "date": "Ongoing · 2026–27 Academic Cycle",
      "location": "Universities across India",
      "prizePool": "Campus Bounties + 2-Mo Internships",
      "summary": "Hands-on workshops and mini-hackathons bringing Web3 engineering and MST Chain directly to campus.",
      "tracks": [
        "Solidity Basics",
        "Wallet Integration",
        "Campus dApps"
      ],
      "schedule": [
        {
          "time": "Session 1",
          "item": "Blockchain fundamentals & MST testnet faucet"
        },
        {
          "time": "Session 2",
          "item": "Deploy your first smart contract in 45 minutes"
        },
        {
          "time": "Sprint",
          "item": "Campus mini-buildathon & internship selection"
        }
      ],
      "sponsors": [
        "MasterStroke Academy",
        "BridgeKey"
      ],
      "judges": [
        "CampusVerse Mentors",
        "MST DevRel Team"
      ]
    },
    {
      "id": "token2049-sg",
      "type": "Summit",
      "format": "In-Person",
      "status": "Upcoming",
      "badge": "Oct 2026",
      "image": "/assets/editorial/event-summit.jpg",
      "title": "Token2049 Singapore",
      "date": "Oct 2026",
      "location": "Singapore",
      "prizePool": "Pioneer Demo Showcase",
      "summary": "MST Chain as Silver Sponsor. Meet Pioneer builders, ecosystem partners, and the core engineering team.",
      "tracks": [
        "Ecosystem Partnerships",
        "Mainnet Founder Showcase",
        "Institutional RWA"
      ],
      "schedule": [
        {
          "time": "Day 1",
          "item": "MST Builder Lounge & partner roundtables"
        },
        {
          "time": "Day 2",
          "item": "Pioneer Cohort Demo Showcase & investor intros"
        }
      ],
      "sponsors": [
        "MST Chain",
        "RealX",
        "FortunX"
      ],
      "judges": [
        "MST Core Team & Ecosystem Partners"
      ]
    },
    {
      "id": "ignite-2026",
      "type": "Summit",
      "format": "In-Person",
      "status": "Past",
      "badge": "Past Highlight",
      "title": "Ignite 2026 — Mahabaleshwar",
      "date": "Feb 2026",
      "location": "Mahabaleshwar, India",
      "prizePool": "Founder Retreat & Grants",
      "summary": "Ecosystem summit bringing together core protocol contributors, early grantees, and infrastructure partners.",
      "tracks": [
        "Protocol Roadmap",
        "Founder GTM"
      ],
      "schedule": [
        {
          "time": "Recap",
          "item": "18 startups pitched · 6 initGrants awarded"
        }
      ],
      "sponsors": [
        "MST Chain"
      ],
      "judges": [
        "MST Engineering Panel"
      ]
    },
    {
      "id": "unchained-blr",
      "type": "Summit",
      "format": "In-Person",
      "status": "Past",
      "badge": "Past Highlight",
      "title": "Unchained Summit — Bangalore",
      "date": "Jan 2026",
      "location": "Bengaluru, India",
      "prizePool": "Developer Track Showcase",
      "summary": "High-density developer meetup and live dApp showcase featuring DataBank, ProofEasy, and ChainPay.",
      "tracks": [
        "High-Throughput dApps",
        "Developer Tooling"
      ],
      "schedule": [
        {
          "time": "Recap",
          "item": "420+ developers · 14 live testnet demos"
        }
      ],
      "sponsors": [
        "WASMify",
        "SARAL"
      ],
      "judges": [
        "MST DevRel"
      ]
    },
    {
      "id": "smart-tech-mumbai",
      "type": "Buildathon",
      "format": "In-Person",
      "status": "Past",
      "badge": "Past Highlight",
      "title": "Smart Tech Asia — Mumbai",
      "date": "Dec 2025",
      "location": "Mumbai, India",
      "prizePool": "Enterprise & RWA Track",
      "summary": "Enterprise blockchain showcase highlighting tamper-proof verification and tokenized real-world assets.",
      "tracks": [
        "Enterprise Verification",
        "RWA Tokenisation"
      ],
      "schedule": [
        {
          "time": "Recap",
          "item": "ProofEasy & RealX mainnet readiness demos"
        }
      ],
      "sponsors": [
        "ProofEasy",
        "RealX"
      ],
      "judges": [
        "Enterprise Advisory Board"
      ]
    }
  ],
  "pastHighlights": [
    "Ignite 2026 · Mahabaleshwar Summit",
    "Unchained Summit · Bangalore",
    "Smart Tech Asia · Mumbai",
    "CampusVerse · Jain University & Campuses",
    "MST Buildathon · Bengaluru & Online"
  ],
  "partners": [
    "SARAL",
    "WASMify",
    "FortunX",
    "BridgeKey",
    "ProofEasy",
    "ChainPay"
  ],
  "projects": [
    {
      "id": "databank",
      "name": "DataBank",
      "tagline": "Earn MSTC by sharing verified WiFi bandwidth",
      "category": "DePIN · Connectivity",
      "badge": "HackIndia 2026 · Winner",
      "status": "Testnet",
      "winner": true,
      "oceanLevel": 4,
      "oceanLabel": "04 · Prototyper",
      "grantApproved": "$12,000",
      "grantReleased": "$6,000",
      "txCount": "18,420",
      "wallets": "640",
      "gtmFollowers": "2,850",
      "lastUpdate": "2 days ago",
      "stack": [
        "Solidity",
        "MST SDK",
        "React",
        "Node.js"
      ],
      "problem": "Unused residential and campus WiFi bandwidth sits idle while mobile users pay high data costs in dense urban zones.",
      "solution": "Decentralized micro-metering router firmware that settles bandwidth proofs and MSTC payouts every 3 seconds on MST Chain.",
      "whyMst": "0.001 MSTC fees make micro-settlements viable without eroding node operator margins.",
      "grants": [
        {
          "milestone": "Genesis & Validation",
          "amount": "$2,000",
          "status": "Released"
        },
        {
          "milestone": "Testnet Contracts",
          "amount": "$4,000",
          "status": "Released"
        },
        {
          "milestone": "MVP Launch (50+ wallets)",
          "amount": "$6,000",
          "status": "Pending"
        }
      ],
      "buildLog": [
        {
          "week": "Week 06",
          "text": "Completed 5-campus bandwidth stress test with 640 active wallets."
        },
        {
          "week": "Week 04",
          "text": "Deployed metering settlement contract on MST Testnet."
        },
        {
          "week": "Week 01",
          "text": "Published Day-1 GTM thread and hardware waitlist."
        }
      ]
    },
    {
      "id": "safeher",
      "name": "SafeHer",
      "tagline": "Women’s emergency safety platform with verifiable SOS logs",
      "category": "Social Impact · Consumer",
      "badge": "HackIndia 2026 · Runner-up",
      "status": "Testnet",
      "winner": true,
      "oceanLevel": 3,
      "oceanLabel": "03 · Creator",
      "grantApproved": "$10,000",
      "grantReleased": "$3,500",
      "txCount": "6,180",
      "wallets": "310",
      "gtmFollowers": "1,920",
      "lastUpdate": "4 days ago",
      "stack": [
        "MST Chain",
        "EVM",
        "Flutter",
        "IPFS"
      ],
      "problem": "Emergency alerts often fail to preserve tamper-proof timestamps and location evidence for responders and families.",
      "solution": "One-tap SOS trigger that dispatches instant guardian alerts while anchoring encrypted location hashes on MST Chain.",
      "whyMst": "3.0-second block finality ensures SOS timestamps are recorded almost instantaneously.",
      "grants": [
        {
          "milestone": "Genesis Identity & Research",
          "amount": "$1,500",
          "status": "Released"
        },
        {
          "milestone": "Core SOS Contract",
          "amount": "$2,000",
          "status": "Released"
        },
        {
          "milestone": "Beta Prototype",
          "amount": "$6,500",
          "status": "Locked"
        }
      ],
      "buildLog": [
        {
          "week": "Week 05",
          "text": "Ran closed beta with 85 university students in Bengaluru."
        },
        {
          "week": "Week 02",
          "text": "Completed user safety interviews and PRD sign-off."
        }
      ]
    },
    {
      "id": "proofeasy",
      "name": "ProofEasy",
      "tagline": "Tamper-proof document verification for healthcare & enterprises",
      "category": "Enterprise · Credentials",
      "badge": "Live on MST Chain",
      "status": "Mainnet",
      "winner": false,
      "oceanLevel": 6,
      "oceanLabel": "06 · Mainnet",
      "grantApproved": "$25,000",
      "grantReleased": "$20,000",
      "txCount": "94,110",
      "wallets": "3,420",
      "gtmFollowers": "5,400",
      "lastUpdate": "1 day ago",
      "stack": [
        "MST Mainnet",
        "Solidity",
        "TypeScript",
        "Next.js"
      ],
      "problem": "Healthcare labs and universities lose weeks manually verifying forged PDFs, prescriptions, and academic transcripts.",
      "solution": "QR-anchored cryptographic attestation issuing instant, privacy-preserving verification on MST Mainnet.",
      "whyMst": "High throughput (4,000+ TPS) supports batch enterprise credential issuance at predictable near-zero cost.",
      "grants": [
        {
          "milestone": "Genesis through Prototype",
          "amount": "$10,000",
          "status": "Released"
        },
        {
          "milestone": "MVP Launch",
          "amount": "$5,000",
          "status": "Released"
        },
        {
          "milestone": "Mainnet & Audit",
          "amount": "$5,000",
          "status": "Released"
        },
        {
          "milestone": "Pioneer Scale",
          "amount": "$5,000",
          "status": "Pending"
        }
      ],
      "buildLog": [
        {
          "week": "Week 14",
          "text": "Onboarded 3 diagnostic clinic networks onto MST Mainnet."
        },
        {
          "week": "Week 10",
          "text": "Passed third-party smart contract security audit."
        }
      ]
    },
    {
      "id": "realx",
      "name": "RealX",
      "tagline": "Real-world asset tokenisation platform on MST Chain",
      "category": "RWA · Fintech",
      "badge": "Live on MST Chain",
      "status": "Mainnet",
      "winner": false,
      "oceanLevel": 6,
      "oceanLabel": "06 · Mainnet",
      "grantApproved": "$30,000",
      "grantReleased": "$24,000",
      "txCount": "52,800",
      "wallets": "1,890",
      "gtmFollowers": "6,120",
      "lastUpdate": "Today",
      "stack": [
        "MST Mainnet",
        "ERC-3643",
        "GraphQL",
        "React"
      ],
      "problem": "Commercial real estate and yield-bearing invoices remain illiquid and inaccessible to fractional participants.",
      "solution": "Compliant fractional ownership rails with on-chain cap-table rules and automated yield distribution.",
      "whyMst": "86,000+ validator security and low gas overhead enable compliant secondary transfers.",
      "grants": [
        {
          "milestone": "Validation & Architecture",
          "amount": "$6,000",
          "status": "Released"
        },
        {
          "milestone": "Testnet & Compliance Module",
          "amount": "$9,000",
          "status": "Released"
        },
        {
          "milestone": "Mainnet Deployment",
          "amount": "$9,000",
          "status": "Released"
        },
        {
          "milestone": "Pioneer Expansion",
          "amount": "$6,000",
          "status": "Locked"
        }
      ],
      "buildLog": [
        {
          "week": "Week 16",
          "text": "Distributed first automated quarterly yield cycle on MST Mainnet."
        },
        {
          "week": "Week 11",
          "text": "Completed compliance module review and audit."
        }
      ]
    }
  ],
  "grantTracks": [
    {
      "id": "init",
      "name": "initGrant",
      "levels": "Levels 01–02 · Genesis & Builder",
      "range": "Up to $5,000",
      "summary": "Supports problem validation, architecture PRDs, Day-1 GTM identity, and initial testnet contracts.",
      "criteria": "Approved team profile, validated user research, and active weekly build log."
    },
    {
      "id": "build",
      "name": "buildGrant",
      "levels": "Levels 03–04 · Creator & Prototyper",
      "range": "Up to $15,000",
      "summary": "Funds core product engineering, MST SDK integration, QA, and closed beta user testing.",
      "criteria": "Working GitHub repository, verified testnet transactions, and 5+ usability test sessions."
    },
    {
      "id": "scale",
      "name": "scaleGrant",
      "levels": "Levels 05–07 · Launcher, Mainnet & Pioneer",
      "range": "Up to $50,000+",
      "summary": "Backs public MVP launches, security audits, Mainnet deployment, and ecosystem scaling.",
      "criteria": "50+ unique wallets, passed security review, and measurable organic traction."
    }
  ],
  "rewardLayers": [
    {
      "layer": "01",
      "name": "Weekly Builder Rewards",
      "desc": "Recurring recognition for standout code commits, product demos, and GTM consistency."
    },
    {
      "layer": "02",
      "name": "Milestone Grants",
      "desc": "Released per verified deliverable—never handed out upfront on a pitch alone."
    },
    {
      "layer": "03",
      "name": "Ocean Progression Unlocks",
      "desc": "Completing all milestones in an ocean unlocks the next stage and higher grant tiers."
    },
    {
      "layer": "04",
      "name": "Monthly Awards",
      "desc": "Builder of the Month & Project of the Month receive cash/token bonuses and homepage spotlight."
    },
    {
      "layer": "05",
      "name": "Pioneer Benefits",
      "desc": "Top 1% builders receive demo-day access, investor intros, and continued incubation."
    }
  ],
  "academyCourses": [
    {
      "id": "fundamentals",
      "title": "Blockchain Fundamentals",
      "duration": "4 hours · 6 modules",
      "level": "Level 01 · Beginner",
      "summary": "Architecture, cryptography, consensus, and how MST Chain achieves 4,000+ TPS with 3.0s finality.",
      "modules": [
        "Cryptographic Keys & Wallets",
        "Transactions, Gas & Finality",
        "MST Validator Architecture",
        "Reading On-chain State with MSTScan"
      ]
    },
    {
      "id": "smart-contracts",
      "title": "Smart Contract Development",
      "duration": "8 hours · 8 modules",
      "level": "Level 02–03 · Intermediate",
      "summary": "Build, test, and deploy production Solidity contracts on MST Chain with real dApp workflows.",
      "modules": [
        "Solidity Patterns & Storage",
        "Deploying to MST Testnet",
        "Frontend Wallet Integration",
        "Event Indexing & Subgraphs"
      ]
    },
    {
      "id": "security-cert",
      "title": "Security & Certification",
      "duration": "6 hours · 5 modules",
      "level": "Level 04–06 · Advanced",
      "summary": "Audit common vulnerabilities, optimize gas, and earn an on-chain NFT developer certification.",
      "modules": [
        "Reentrancy & Access Control",
        "Gas Optimization Patterns",
        "Pre-Mainnet Audit Checklist",
        "On-Chain Certification Exam"
      ]
    },
    {
      "id": "gtm-day1",
      "title": "Day-1 GTM & Build in Public",
      "duration": "3 hours · 4 modules",
      "level": "All Levels · Mandatory",
      "summary": "Establish startup social identity, run customer discovery interviews, and grow early community.",
      "modules": [
        "Positioning & Brand Board",
        "Weekly Build Log Cadence",
        "Waitlist & Beta Acquisition",
        "Mainnet Launch Campaigns"
      ]
    }
  ],
  "mentors": [
    {
      "name": "Rohan Deshmukh",
      "role": "Core Protocol Architect",
      "focus": "Consensus, EVM & Gas"
    },
    {
      "name": "Ananya Iyer",
      "role": "Head of Ecosystem",
      "focus": "Grants, GTM & Positioning"
    },
    {
      "name": "Vikram Nair",
      "role": "Security & Audits Lead",
      "focus": "Smart Contract Security"
    },
    {
      "name": "Meera Krishnan",
      "role": "Product & Design Mentor",
      "focus": "UX, Onboarding & PMF"
    }
  ],
  "internshipTracks": [
    "Blockchain Engineering",
    "Developer Relations",
    "Product Management",
    "Growth & Community",
    "Startup Operations",
    "Protocol Research",
    "UI/UX Systems"
  ],
  "resources": [
    {
      "title": "MST Starter Kit (React + Solidity)",
      "tag": "GitHub Template"
    },
    {
      "title": "MST Testnet Faucet & RPC Config",
      "tag": "Developer Tool"
    },
    {
      "title": "Startup Pitch & PRD Templates",
      "tag": "Notion / Docs"
    },
    {
      "title": "Day-1 GTM Weekly Update Playbook",
      "tag": "Guide"
    }
  ],
  "leaderboard": [
    {
      "rank": 1,
      "project": "RealX",
      "builder": "Arjun Mehta",
      "ocean": "06 · Mainnet",
      "score": 94,
      "execution": 96,
      "quality": 95,
      "traction": 92,
      "gtm": 91,
      "badge": "Project of the Month"
    },
    {
      "rank": 2,
      "project": "ProofEasy",
      "builder": "Sneha Kulkarni",
      "ocean": "06 · Mainnet",
      "score": 91,
      "execution": 94,
      "quality": 92,
      "traction": 90,
      "gtm": 88,
      "badge": "Mainnet Verified"
    },
    {
      "rank": 3,
      "project": "DataBank",
      "builder": "Kabir Sharma",
      "ocean": "04 · Prototyper",
      "score": 87,
      "execution": 89,
      "quality": 88,
      "traction": 84,
      "gtm": 86,
      "badge": "Builder of the Month"
    },
    {
      "rank": 4,
      "project": "SafeHer",
      "builder": "Diya Nair",
      "ocean": "03 · Creator",
      "score": 82,
      "execution": 85,
      "quality": 84,
      "traction": 76,
      "gtm": 84,
      "badge": "HackIndia Runner-up"
    }
  ]
};
