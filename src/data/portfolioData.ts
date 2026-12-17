export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  category: "mobile" | "ai" | "fullstack";
  year: string;
  badge: string;
  metrics: string;
  description: string;
  highlights: string[];
  technologies: string[];
  video?: string;
  website?: string;
  playStore?: string;
  appStore?: string;
  github: string;
  extraRepos?: { label: string; url: string }[];
  architectureNodes?: {
    id: string;
    label: string;
    sub: string;
    role: string;
  }[];
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  splitTime: string;
  summary: string;
  bullets: string[];
  tags: string[];
  current?: boolean;
}

export interface EducationItem {
  school: string;
  degree: string;
  period: string;
  location: string;
  detail: string;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
}

export const PROFILE = {
  name: "Benjamin Ayesu-Attah",
  shortName: "Ben Ayesu-Attah",
  handle: "Ben-ayesu",
  role: "Software Developer I",
  company: "Best Buy Canada",
  team: "Mobile Activate",
  location: "Vancouver, BC, Canada",
  tagline: "Trading Gold Medals for Killer Code",
  subtitle:
    "2× Canadian National Champion turned Full-Stack, Mobile & AWS Agentic AI Engineer.",
  bio: [
    "Two-time Canadian National Champion in the 400m and 400m Hurdles, channeling championship discipline into production software engineering.",
    "Currently a Software Developer I at Best Buy Canada building Unified Customer Profile (UCP) loyalty flows, Zebra hardware scanner integrations, and high-throughput retail web & mobile systems.",
    "Outside work, I ship indie mobile apps used by 15,000+ people (Sales Tax Calculator in Kotlin Multiplatform + ML Kit, TrackIt on iOS & Android), architect Amazon Bedrock multi-agent AI systems, and serve as VP, Coach & Webmaster for the Coquitlam Cheetahs (150+ athletes).",
  ],
  email: "ben.ayesu.attah@gmail.com",
  github: "https://github.com/Ben-ayesu",
  linkedin: "https://www.linkedin.com/in/benayesuattah",
  website: "https://ben-ayesu.github.io/",
  resumeUrl: "/Benjamin_Ayesu-Attah_Resume.pdf",
  headshot: "/images/Online-BC-Headshots-March-2024_0019_Ben-Ayesu-Attah.jpg",
  runningPhoto: "/images/ben-running.jpg",
  stats: [
    { label: "Play Store Installs", value: "15,000+", detail: "Sales Tax Calculator" },
    { label: "GitHub Commits (12m)", value: "1,324", detail: "Active builder" },
    { label: "National Titles", value: "2×", detail: "400m & 400m Hurdles" },
    { label: "Athletes Coached", value: "150+", detail: "Coquitlam Cheetahs VP" },
  ],
  testimonial: {
    quote:
      "Ben is a strong developer and natural coach — calm under pressure, quick to untangle tough merge conflicts and breaking issues, and the teammate everyone wants in their corner.",
    author: "Nicolas Martinez",
    role: "Globalization Platform Architect · BrainStation Collaborator",
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "sales-tax",
    title: "Sales Tax Calculator v12.0",
    shortTitle: "Sales Tax KMP",
    tagline: "Kotlin Multiplatform app with live camera ML Kit price-tag scanning",
    category: "mobile",
    year: "2026",
    badge: "15,000+ Downloads",
    metrics: "15K+ Installs · v12.0.1",
    description:
      "Overhauled from an Android utility into a full Kotlin Multiplatform (Android + Desktop) experience built with Jetpack Compose Material 3, CameraX + Google ML Kit Text Recognition for instant live price-tag scanning, Jetpack Glance home widgets, and live US ZIP-code lookup with offline fallback.",
    highlights: [
      "15,000+ organic downloads on Google Play Store (targetSdk 36, 16 KB page-size compliant)",
      "Live CameraX + ML Kit OCR scanner extracts shelf prices in real time",
      "4-tab workflow (Calculate, Cart, Budget, Compare) + Jetpack Glance widget",
      "Shared Kotlin Multiplatform core across Android & Desktop with MVVM/StateFlow",
    ],
    technologies: [
      "Kotlin Multiplatform",
      "Jetpack Compose",
      "CameraX",
      "Google ML Kit",
      "Jetpack Glance",
      "MVVM / StateFlow",
      "DataStore",
    ],
    video: "/videos/out.mp4",
    playStore:
      "https://play.google.com/store/apps/details?id=salestaxcalculator.example.bcsalestax",
    github: "https://github.com/Ben-ayesu/Sales_Tax",
    featured: true,
  },
  {
    id: "aws-agentic-ai",
    title: "AWS Bedrock Multi-Agent Platform",
    shortTitle: "Bedrock AgentCore",
    tagline: "Production multi-agent AI architecture with S3 Vectors, RAG & X-Ray",
    category: "ai",
    year: "2026",
    badge: "120/120 Tests",
    metrics: "Multi-Agent · AWS Cloud",
    description:
      "A 3-stage enterprise Agentic AI engineering suite built on Amazon Bedrock AgentCore. Orchestrates specialized customer-support agents with S3 Vectors semantic retrieval, AgentCore Gateway + AWS Lambda tool execution, persistent memory, CloudFormation IaC, and full CloudWatch + X-Ray distributed tracing.",
    highlights: [
      "Enterprise Multi-Agent architecture with Amazon Bedrock AgentCore & S3 Vectors",
      "Tool-calling AgentCore Gateway backed by Lambda, DynamoDB, Code Interpreter & Browser tools",
      "Automated Bedrock Evaluations + 120/120 passing tests + X-Ray Service Map tracing",
      "Infrastructure-as-Code with AWS CloudFormation and CloudWatch alerting",
    ],
    technologies: [
      "Python",
      "Amazon Bedrock",
      "AgentCore",
      "S3 Vectors",
      "AWS Lambda",
      "CloudFormation",
      "DynamoDB",
      "X-Ray & CloudWatch",
    ],
    github: "https://github.com/Ben-ayesu/cd14764-aws-agentic-c3-classroom",
    extraRepos: [
      {
        label: "Multi-Agent (C3)",
        url: "https://github.com/Ben-ayesu/cd14764-aws-agentic-c3-classroom",
      },
      {
        label: "Prod Agent + RAG (C2)",
        url: "https://github.com/Ben-ayesu/cd14763-project-starter",
      },
      {
        label: "Nova Pro + Evals (C1)",
        url: "https://github.com/Ben-ayesu/aws-c1-prompting-llm-reasoning-nd905-cd14762-project",
      },
    ],
    architectureNodes: [
      { id: "client", label: "User Query", sub: "Session + Memory", role: "Ingress" },
      { id: "router", label: "Bedrock AgentCore", sub: "Nova Pro Orchestrator", role: "Reasoning" },
      { id: "rag", label: "S3 Vectors RAG", sub: "Semantic KB Retrieval", role: "Knowledge" },
      { id: "tools", label: "Gateway + Lambda", sub: "DynamoDB / Code / Web", role: "Execution" },
      { id: "obs", label: "X-Ray & CloudWatch", sub: "120/120 Eval Suite", role: "Observability" },
    ],
    featured: true,
  },
  {
    id: "trackit",
    title: "TrackIt — Sprint Performance Telemetry",
    shortTitle: "TrackIt Mobile",
    tagline: "iOS & Android athletic telemetry platform with Gen AI coaching insights",
    category: "mobile",
    year: "2025",
    badge: "iOS & Android",
    metrics: "App Store + Play Store",
    description:
      "End-to-end mobile platform built for track & field athletes to log sprint workouts, equipment, meet results, personal bests, and injury recovery—paired with Chart.js visualizations and Google Generative AI performance insights.",
    highlights: [
      "Shipped natively to both Apple App Store and Google Play Store",
      "RESTful Node.js + MySQL backend modeling athletes, splits, meets, spikes & injuries",
      "Google Generative AI coaching summaries tailored to recent training load",
    ],
    technologies: [
      "React Native",
      "JavaScript",
      "Node.js",
      "MySQL",
      "REST API",
      "Google Gen AI",
      "Chart.js",
    ],
    video: "/videos/trackit.mp4",
    website: "https://www.trackittf.com",
    playStore: "https://play.google.com/store/apps/details?id=com.benayesu.trackit",
    appStore: "https://apps.apple.com/ca/app/trackit-fitness/id6743180546",
    github: "https://github.com/Ben-ayesu/trackit",
    featured: true,
  },
  {
    id: "balanced-embodied",
    title: "Balanced Embodied Elite",
    shortTitle: "Balanced Embodied",
    tagline: "Athletic performance & wellness brand platform with choreographed motion",
    category: "fullstack",
    year: "2025",
    badge: "Client Launch",
    metrics: "React + Framer Motion",
    description:
      "Designed and engineered the production web presence for Balanced Embodied Elite, showcasing elite athletic training programs, coaching staff, and client onboarding with responsive motion architecture.",
    highlights: [
      "Custom responsive design system in TypeScript, React & Tailwind CSS",
      "Fluid Framer Motion transitions and clean conversion-focused IA",
    ],
    technologies: ["TypeScript", "React", "Tailwind CSS", "Framer Motion"],
    video: "/videos/beembodied.mp4",
    website: "https://balanceembodiedelite.com/",
    github: "https://github.com/Ben-ayesu/atg",
  },
  {
    id: "yldlyfe",
    title: "yldlyfe — E-Commerce Storefront",
    shortTitle: "yldlyfe",
    tagline: "Next.js e-commerce experience built for speed and visual storytelling",
    category: "fullstack",
    year: "2024",
    badge: "Next.js",
    metrics: "SEO + Fast Checkout",
    description:
      "Built a modern, responsive e-commerce landing and storefront experience using Next.js, TypeScript, Tailwind CSS, and Framer Motion with SEO optimization and clean product presentation.",
    highlights: [
      "Next.js App Router + TypeScript architecture",
      "Responsive product storytelling with smooth micro-interactions",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    video: "/videos/yldlyfe-landing.mp4",
    website: "https://yldlyfe.vercel.app/",
    github: "https://github.com/Ben-ayesu/yldlyfe",
  },
  {
    id: "little-lemon",
    title: "Little Lemon — iOS Reservations",
    shortTitle: "Little Lemon iOS",
    tagline: "Native Swift & SwiftUI mobile restaurant discovery and booking flow",
    category: "mobile",
    year: "2024",
    badge: "Native iOS",
    metrics: "Swift + SwiftUI",
    description:
      "Native iOS reservation application crafted in Swift and SwiftUI, letting diners browse curated listings, pick live seating slots, and confirm bookings in seconds.",
    highlights: [
      "Declarative SwiftUI navigation, form validation & interactive time slots",
      "Clean native iOS visual polish and intuitive booking flow",
    ],
    technologies: ["Swift", "SwiftUI", "iOS"],
    video: "/videos/Littlelemon.mp4",
    github: "https://github.com/Ben-ayesu/Little-Lemon-reservation-app",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "bby-swe",
    role: "Software Developer I",
    company: "Best Buy Canada",
    period: "Apr 2025 – Present",
    location: "Vancouver, BC · Hybrid",
    splitTime: "LAP 04 · 2025–NOW",
    current: true,
    summary:
      "Full-stack & mobile engineering on Best Buy Canada's Mobile Activate & retail store platforms.",
    bullets: [
      "Architected UI containers and backend ingestion services for Unified Customer Profile (UCP) data, powering 'My Best Buy' loyalty across retail carrier activation flows.",
      "Co-developed a mobile store check-in feature for associates and customers to streamline peak-hour queue management.",
      "Enhanced the 'One Scan' inventory app using Zebra DataWedge profiles and native Android vibration APIs for responsive tactile scanner feedback.",
      "Spearheaded a full Activate monorepo dependency audit, resolving legacy vulnerabilities and setting tech-debt roadmap milestones.",
      "Redesigned the Price Promotion Catalogue Search Table with data virtualization to render large enterprise datasets smoothly.",
    ],
    tags: ["TypeScript", "React", "Kotlin", "Android", "Zebra DataWedge", "Java / Spring Boot", "Oracle DB"],
  },
  {
    id: "freelance",
    role: "Software Developer & Webmaster",
    company: "Freelance · Coquitlam Cheetahs",
    period: "Nov 2024 – Present",
    location: "Vancouver, BC · Remote",
    splitTime: "LAP 03 · SIDE BUILD",
    summary:
      "Client web applications, indie mobile releases, and digital leadership for a 150+ athlete track club.",
    bullets: [
      "Webmaster, Vice President & Coach for Coquitlam Cheetahs Track & Field Club (150+ athletes).",
      "Shipped production web platforms including Balanced Embodied Elite and yldlyfe (Next.js).",
      "Continuously evolve Sales Tax Calculator (15k+ downloads, KMP + ML Kit) and TrackIt (iOS & Android).",
    ],
    tags: ["Next.js", "React Native", "Kotlin Multiplatform", "Tailwind CSS", "AWS Bedrock"],
  },
  {
    id: "bby-intern",
    role: "Associate Software Developer (Intern)",
    company: "Best Buy Canada",
    period: "Feb 2023 – May 2023",
    location: "Vancouver, BC · Hybrid",
    splitTime: "LAP 02 · 2023",
    summary:
      "Embedded on Best Buy's Mobile App team modernizing in-store Android hardware tooling.",
    bullets: [
      "Migrated legacy Java modules to Kotlin with unit test coverage on the internal store Price Checker (Zebra Scanner).",
      "Collaborated across QA, Product & Engineering in Agile sprints and peer PR reviews to validate production store deployments.",
    ],
    tags: ["Kotlin", "Java", "Android SDK", "JUnit", "Agile"],
  },
  {
    id: "bby-pricing",
    role: "Pricing Administrator → Senior Pricing Administrator",
    company: "Best Buy Canada",
    period: "Aug 2016 – Apr 2025",
    location: "Vancouver, BC",
    splitTime: "LAP 01 · FOUNDATION",
    summary:
      "Nearly 9 years running high-stakes retail pricing operations before transitioning full-time into engineering.",
    bullets: [
      "Managed end-to-end pricing execution across 100,000+ SKUs and promotional bundles across web and retail channels.",
      "Partnered with engineering during the unified promotional engine migration—building & validating 2,000+ bundle configurations to eliminate checkout defects.",
      "Authored SOPs and led technical onboarding for incoming team members.",
    ],
    tags: ["100k+ SKUs", "Promotional Engine", "QA Validation", "Operations"],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    school: "BCIT",
    degree: "Diploma, Computer Systems",
    period: "Jan 2024 – Deferred",
    location: "Burnaby, BC",
    detail: "Object-oriented programming, Python, and applied computer systems.",
  },
  {
    school: "BrainStation",
    degree: "Diploma, Web Development",
    period: "Mar 2024 – Jun 2024",
    location: "Vancouver, BC",
    detail: "Full-stack React, Node.js, MySQL, Agile & Telus Industry Hackathon.",
  },
  {
    school: "University of Idaho",
    degree: "BSc, Business Economics",
    period: "2011 – 2016",
    location: "Moscow, ID",
    detail: "Track & Field: 400m Big Sky & WAC Champion, NCAA Qualifier.",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    name: "AWS AI Engineering / Agentic AI (Bedrock AgentCore)",
    issuer: "Udacity · Hands-On Cloud Projects",
    date: "Aug – Oct 2026",
  },
  {
    name: "Meta Android Developer Specialization",
    issuer: "Coursera",
    date: "Mar 2023",
    credentialId: "Q23CECM5L7CS",
  },
  {
    name: "Mobile Development and JavaScript",
    issuer: "Coursera",
    date: "Feb 2023",
    credentialId: "RN8W73AZG8Q4",
  },
  {
    name: "Google Cloud Fundamentals for AWS Professionals",
    issuer: "Coursera",
    date: "Feb 2022",
    credentialId: "QS4BPM9LJZ95",
  },
];

export const SKILL_GROUPS = [
  {
    name: "Languages",
    items: ["Kotlin", "TypeScript", "JavaScript", "Java", "Python", "Swift", "SQL"],
  },
  {
    name: "Mobile & Hardware",
    items: [
      "Kotlin Multiplatform",
      "Jetpack Compose",
      "React Native",
      "SwiftUI",
      "CameraX & ML Kit",
      "Jetpack Glance",
      "Zebra DataWedge",
    ],
  },
  {
    name: "Frontend",
    items: ["React", "Next.js", "Tailwind CSS", "Framer Motion", "HTML5 / CSS3 / Sass"],
  },
  {
    name: "Backend & Data",
    items: ["Node.js", "Express", "Spring Boot", "REST APIs", "MySQL", "Oracle DB", "Firebase", "Knex.js"],
  },
  {
    name: "AI & Cloud",
    items: [
      "Amazon Bedrock AgentCore",
      "Multi-Agent Systems",
      "S3 Vectors & RAG",
      "AWS Lambda",
      "CloudFormation",
      "X-Ray & CloudWatch",
      "Google Generative AI",
    ],
  },
];
