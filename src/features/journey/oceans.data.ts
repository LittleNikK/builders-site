import type { OceanDef } from "./types";

export const OCEANS: readonly OceanDef[] = [
  {
    "n": "01",
    "name": "Genesis",
    "subtitle": "Wallet, keys & first transaction",
    "lat": 32,
    "lon": -40,
    "coords": "32°N 040°W",
    "region": "North Atlantic · 40 m",
    "hue": "#5B91FF",
    "deep": "#0a1d25",
    "horizon": "#9db8c0",
    "zenith": "#1e3a48",
    "sun": "#ffe2c0",
    "amp": 0.55,
    "aurora": 0,
    "badge": "First Light",
    "description": "Set up your development wallet, learn how MST processes blocks and gas, claim testnet tokens, and send your first signed transaction.",
    "tasks": [
      {
        "id": "g1",
        "title": "Create your MST wallet",
        "type": "chain",
        "brief": "Generate an MST-compatible wallet and back up your recovery phrase offline. Verified automatically as soon as your address appears on testnet."
      },
      {
        "id": "g2",
        "title": "Complete blockchain fundamentals",
        "type": "link",
        "proof": "Certificate URL",
        "brief": "Finish the short Foundations module covering blocks, signatures, gas, and finality. Paste the completion certificate link below."
      },
      {
        "id": "g3",
        "title": "Claim testnet tokens",
        "type": "chain",
        "brief": "Request tMST from the developer faucet. Verification completes once the faucet balance lands in your wallet."
      },
      {
        "id": "g4",
        "title": "Send your first transaction",
        "type": "chain",
        "brief": "Transfer any amount of tMST to another address to confirm your signing flow works end to end."
      },
      {
        "id": "g5",
        "title": "Post your founder intro",
        "type": "review",
        "proof": "Community post URL",
        "brief": "Share a brief introduction in the MST builder forum: who you are and what problem you are tackling."
      }
    ]
  },
  {
    "n": "02",
    "name": "Builder",
    "subtitle": "Project registration & first contract",
    "lat": -24,
    "lon": -18,
    "coords": "24°S 018°W",
    "region": "South Atlantic · 220 m",
    "hue": "#00D09C",
    "deep": "#03241c",
    "horizon": "#45b08c",
    "zenith": "#072b24",
    "sun": "#d4ffea",
    "amp": 0.95,
    "aurora": 0,
    "badge": "Keelwright",
    "description": "Register your project in the builder directory, publish your initial repository, and deploy your first smart contract to MST testnet.",
    "tasks": [
      {
        "id": "b1",
        "title": "Register your project profile",
        "type": "review",
        "proof": "Project profile URL",
        "brief": "Create a directory entry with your project name, one-sentence pitch, and team roster. A program guide approves directory listings."
      },
      {
        "id": "b2",
        "title": "Publish your codebase",
        "type": "link",
        "proof": "Repository URL",
        "brief": "Make your Git repository public or grant read access to the MST engineering reviewers."
      },
      {
        "id": "b3",
        "title": "Deploy a contract to testnet",
        "type": "chain",
        "brief": "Deploy any compiled contract from your registered wallet. Detected directly from testnet deployment logs."
      },
      {
        "id": "b4",
        "title": "Join a builder cohort",
        "type": "review",
        "proof": "Cohort session URL",
        "brief": "Select an active cohort and attend the kickoff session. The cohort lead confirms attendance."
      }
    ]
  },
  {
    "n": "03",
    "name": "Creator",
    "subtitle": "Problem brief, brand & litepaper",
    "lat": -22,
    "lon": 78,
    "coords": "22°S 078°E",
    "region": "Indian Ocean · 900 m",
    "hue": "#b088ff",
    "deep": "#12062b",
    "horizon": "#7c52d6",
    "zenith": "#080318",
    "sun": "#f5d0ff",
    "amp": 0.72,
    "aurora": 0.85,
    "badge": "Lumen",
    "description": "Define the user problem in plain terms, establish your product identity, and write a concise litepaper explaining your architecture.",
    "tasks": [
      {
        "id": "c1",
        "title": "Write a one-page problem brief",
        "type": "link",
        "proof": "Document URL",
        "brief": "Document the specific user problem, target audience, and how they solve it today without your product."
      },
      {
        "id": "c2",
        "title": "Publish your brand identity board",
        "type": "link",
        "proof": "Design board URL",
        "brief": "Collect your product name, mark, color palette, and typography choices on a single shareable board."
      },
      {
        "id": "c3",
        "title": "Draft the architecture litepaper",
        "type": "review",
        "proof": "Litepaper URL",
        "brief": "Explain your network mechanics and token or fee model in plain language. Guides review for clarity and feasibility."
      }
    ]
  },
  {
    "n": "04",
    "name": "Prototyper",
    "subtitle": "Interactive build & user testing",
    "lat": 16,
    "lon": 140,
    "coords": "16°N 140°E",
    "region": "Philippine Sea · 1,400 m",
    "hue": "#ffa654",
    "deep": "#240f04",
    "horizon": "#e88b48",
    "zenith": "#2c1208",
    "sun": "#ffdca8",
    "amp": 1.05,
    "aurora": 0,
    "badge": "Forgehand",
    "description": "Ship a clickable product prototype, wire it into the MST SDK on testnet, and run five structured usability sessions.",
    "tasks": [
      {
        "id": "p1",
        "title": "Ship a clickable prototype",
        "type": "link",
        "proof": "Prototype URL",
        "brief": "Deploy an interactive prototype that someone outside your team can test without verbal instructions."
      },
      {
        "id": "p2",
        "title": "Integrate the MST SDK",
        "type": "chain",
        "brief": "Connect your prototype to MST testnet using the official SDK. Verified from live contract calls."
      },
      {
        "id": "p3",
        "title": "Run five user feedback sessions",
        "type": "review",
        "proof": "Session notes URL",
        "brief": "Observe five target users using your prototype and log what broke or confused them."
      }
    ]
  },
  {
    "n": "05",
    "name": "Launcher",
    "subtitle": "Public beta & 50 active wallets",
    "lat": 28,
    "lon": -158,
    "coords": "28°N 158°W",
    "region": "North Pacific · 3,000 m",
    "hue": "#5B91FF",
    "deep": "#030d2b",
    "horizon": "#3b6ef5",
    "zenith": "#020617",
    "sun": "#c7dcff",
    "amp": 1.65,
    "aurora": 0.25,
    "badge": "Stormrider",
    "description": "Open your public testnet beta, onboard your first 50 unique wallets, publish a clear product landing page, and pass launch review.",
    "tasks": [
      {
        "id": "l1",
        "title": "Open public testnet beta",
        "type": "chain",
        "brief": "Point your public app at MST testnet. Verified once external addresses begin interacting with your contracts."
      },
      {
        "id": "l2",
        "title": "Onboard 50 unique wallets",
        "type": "chain",
        "brief": "Reach 50 distinct wallets executing transactions against your testnet deployment."
      },
      {
        "id": "l3",
        "title": "Publish your launch page",
        "type": "link",
        "proof": "Launch page URL",
        "brief": "Ship a public landing page explaining what your product does and how users can try it."
      },
      {
        "id": "l4",
        "title": "Pass the launch readiness review",
        "type": "review",
        "proof": "Pitch deck URL",
        "brief": "Present your metrics, architecture, and rollout plan to the Launcher review panel."
      }
    ]
  },
  {
    "n": "06",
    "name": "Mainnet",
    "subtitle": "Security audit & production deploy",
    "lat": -48,
    "lon": -118,
    "coords": "48°S 118°W",
    "region": "South Pacific · 8,000 m",
    "hue": "#ff5c5c",
    "deep": "#240504",
    "horizon": "#b83227",
    "zenith": "#0d0101",
    "sun": "#ffc2b8",
    "amp": 1.25,
    "aurora": 0,
    "badge": "Trench Diver",
    "description": "Complete an independent security review, deploy audited contracts to MST Mainnet, and reach 100 production transactions.",
    "tasks": [
      {
        "id": "m1",
        "title": "Complete a security audit",
        "type": "review",
        "proof": "Audit report URL",
        "brief": "Submit your third-party audit report and remediation notes to the MST security desk."
      },
      {
        "id": "m2",
        "title": "Deploy to MST Mainnet",
        "type": "chain",
        "brief": "Deploy your audited contracts to production mainnet from your verified project wallet."
      },
      {
        "id": "m3",
        "title": "Reach 100 mainnet transactions",
        "type": "chain",
        "brief": "Hit 100 confirmed user transactions on MST Mainnet."
      }
    ]
  },
  {
    "n": "07",
    "name": "Pioneer",
    "subtitle": "Governance & founder mentorship",
    "lat": 80,
    "lon": -10,
    "coords": "80°N 010°W",
    "region": "Arctic · Open water",
    "hue": "#ffd27d",
    "deep": "#06151c",
    "horizon": "#d4e2c8",
    "zenith": "#0d222e",
    "sun": "#fff5d6",
    "amp": 0.42,
    "aurora": 1,
    "badge": "Pioneer's Crown",
    "description": "Graduate into network stewardship: mentor an incoming Genesis founder, submit a governance proposal, and publish your build retrospective.",
    "tasks": [
      {
        "id": "x1",
        "title": "Mentor a Genesis founder",
        "type": "review",
        "proof": "Mentoring notes URL",
        "brief": "Pair with a Phase 01 founder through their first deployment and confirm completion."
      },
      {
        "id": "x2",
        "title": "Submit a governance proposal",
        "type": "chain",
        "brief": "Submit an on-chain improvement or ecosystem proposal through MST governance."
      },
      {
        "id": "x3",
        "title": "Publish your build retrospective",
        "type": "link",
        "proof": "Article URL",
        "brief": "Write up what you built, key architectural tradeoffs, and advice for incoming cohorts."
      }
    ]
  }
];
