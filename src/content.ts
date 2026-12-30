import { profile, hobbies, hackathons, skills, type Project } from "./site-content";

const MY = "https://github.com/limpakis/my-projects/tree/main/";

export * from "./site-content";

/** Server-side only: never import this module from a "use client" file (hidden projects live here). */
export const projects: Project[] = [
  {
    id: "truenorth",
    title: "TrueNorth PM",
    blurb:
      "A full-stack web app for landlords to manage properties, tenants, rent payments and maintenance requests, with Stripe payments and a dashboard.",
    tags: ["React", "TypeScript", "Node.js", "Express", "SQL", "Stripe"],
    links: [{ label: "Demo", url: "https://property-manager-lac.vercel.app/demo" }],
    featured: true,
  },
  {
    id: "business-sites",
    title: "Websites for Local Businesses",
    blurb:
      "Responsive websites for a nail salon, a hair salon and a tavern, some for real clients and some as demos.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    links: [],
    featured: true,
  },
  {
    id: "copytrack",
    title: "copytrack",
    blurb:
      "A Python command-line tool that simulates what copying a Solana wallet's swaps would really return after delay, slippage and fees. It is read-only and never trades.",
    tags: ["Python", "SQLite", "Solana"],
    links: [{ label: "Repository", url: "https://github.com/limpakis/copytrack" }],
    featured: true,
  },
  {
    id: "polispraxis",
    title: "PolisPraxis",
    blurb:
      "A platform where citizens report local problems on a map and volunteers or businesses offer help. Built for the Apps4Athens 2.0 hackathon.",
    tags: ["Next.js", "TypeScript", "Supabase"],
    links: [{ label: "Repository", url: "https://github.com/Apps4Athens-Hackathon-2-0/01_AIvengers" }],
    featured: true,
  },
  // more projects, from the CV (wording shortened, nothing added)
  {
    id: "etl-greek",
    title: "Greek Tourism ETL Pipeline",
    blurb:
      "A small Python ETL pipeline that pulls tourism arrival data from the data.gov.gr public API, cleans it with Pandas and loads it into PostgreSQL with SQLAlchemy. The steps run as a Prefect workflow with automatic retries.",
    tags: ["Python", "Pandas", "PostgreSQL", "SQLAlchemy", "Prefect"],
    links: [],
    featured: false,
  },
  {
    id: "vitalscan",
    title: "Vital Scan — Healthcare Triage Dashboard",
    blurb:
      "A Python dashboard for hospital triage: it generates sample patient data, stores it in MongoDB, predicts patient risk with a scikit-learn model and shows the results in Streamlit.",
    tags: ["Python", "MongoDB", "scikit-learn", "Streamlit"],
    links: [{ label: "Repository", url: `${MY}Vital%20Scan` }],
    featured: false,
  },
  {
    id: "nlp-transformers",
    title: "Political Answer Clarity — Transformers & LLM Prompting",
    blurb:
      "Course project: trained BERT-family models with PyTorch and Hugging Face to classify whether a politician's answer is clear, vague or evasive, and compared them with prompting small open-source LLMs (Qwen2.5).",
    tags: ["PyTorch", "Hugging Face", "BERT", "Qwen2.5"],
    links: [],
    featured: false,
  },
  {
    id: "carbrand",
    title: "Car Brand Identifier",
    blurb:
      "A Streamlit app where you upload a car photo and Google Gemini identifies the brand, enriched with information from Wikipedia/Wikidata.",
    tags: ["Streamlit", "Google Gemini", "Wikidata"],
    links: [{ label: "Repository", url: `${MY}car-project` }],
    featured: false,
  },
  {
    id: "jms",
    title: "JMS — Job Management System (C, Linux)",
    blurb:
      "Course project in C on Linux: a coordinator process starts worker processes, sends them commands through named pipes and pauses, resumes or stops jobs with signals.",
    tags: ["C", "Linux", "Named pipes", "Signals"],
    links: [],
    featured: false,
  },
  {
    id: "ipc",
    title: "IPCMessenger — Multi-Process Chat System",
    blurb: "A chat program in C where separate processes exchange messages through shared memory, using semaphores to keep them in sync.",
    tags: ["C", "Shared memory", "Semaphores"],
    links: [{ label: "Repository", url: `${MY}IPCMessenger` }],
    featured: false,
  },
  {
    id: "eshop",
    title: "E-Shop Management System",
    blurb: "An object-oriented e-shop application in C++11 with a reusable, class-based design and structured data management.",
    tags: ["C++11", "OOP"],
    links: [{ label: "Repository", url: `${MY}E-Shop%20Management%20System` }],
    featured: false,
  },
  {
    id: "csp",
    title: "Constraint Satisfaction Problem Solver",
    blurb:
      "A Python solver for constraint problems such as frequency assignment and crew scheduling, using backtracking search with forward checking and common heuristics.",
    tags: ["Python", "Backtracking", "Forward checking"],
    links: [{ label: "Repository", url: `${MY}Constraint%20Satisfaction%20Problem%20Solver` }],
    featured: false,
  },
  {
    id: "offline-ai",
    title: "Offline AI Assistant",
    blurb:
      "A chatbot that answers questions about your own documents and runs fully offline with a local LLM.",
    tags: ["LangChain", "ChromaDB", "Ollama", "FastAPI"],
    links: [{ label: "Repository", url: "https://github.com/limpakis/my-projects/tree/main/offline-assistant" }],
    featured: false,
    hidden: true,
  },
];

export const visibleProjects = (): Project[] => projects.filter((p) => !p.hidden);
/** The journey's project cards, and the first projects on /work. */
export const featuredProjects = (): Project[] => visibleProjects().filter((p) => p.featured);
/** The rest of the visible projects: the "More projects" list on /work. */
export const moreProjects = (): Project[] => visibleProjects().filter((p) => !p.featured);

export const allContent = { profile, hobbies, hackathons, skills, projects };
