/**
 * The content client components may import: profile, hobbies and hackathons.
 * Projects live in `content.ts` and reach client components only as props
 * (the visible ones), so hidden projects never ship in the browser bundle.
 */
export type Link = { label: string; url: string };
export type Project = {
  id: string;
  title: string;
  blurb: string;
  tags: string[];
  links: Link[];
  screenshot?: string;
  /** Featured projects are the journey's project cards and lead the /work list. */
  featured: boolean;
  hidden?: boolean;
};
export type SkillGroup = { label: string; items: string[] };
export type Hackathon = { title: string; blurb: string; links: Link[] };

export const profile = {
  name: "Sotirios Lympakis",
  role: "Software Engineer · AI & Full-Stack",
  school: "Computer Science @ NKUA (graduating 2027)",
  hello: "I'm Sotirios. I build web apps and AI tools, and I enjoy turning ideas into things people can use.",
  email: "sotirioslympakis@gmail.com",
  links: {
    github: "https://github.com/limpakis",
    linkedin: "https://www.linkedin.com/in/sotirios-lympakis",
    cv: "/Sotirios_Lympakis_Resume.pdf",
  },
};

export const hobbies = {
  padel: "I love playing padel.",
  travel: "I love travelling.",
  skydive: "Next adventure: skydiving",
};

/** Grouped skills for the /work page. */
export const skills: SkillGroup[] = [
  { label: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL", "C", "C++", "Bash"] },
  { label: "Web", items: ["React", "Next.js", "Tailwind CSS", "Node.js/Express", "FastAPI", "REST APIs", "Stripe"] },
  {
    label: "AI & Data",
    items: ["LangChain", "RAG", "Hugging Face", "PyTorch", "scikit-learn", "Pandas", "Prefect", "Streamlit"],
  },
  { label: "Databases", items: ["PostgreSQL/Supabase", "SQLite", "MongoDB"] },
  { label: "Tools", items: ["Git/GitHub", "Linux", "Docker (basic)", "Vercel", "Claude Code"] },
];

export const hackathons: Hackathon[] = [
  {
    title: "1st Place — TechBliz Hackathon, NBG Challenge",
    blurb:
      "Our team won the National Bank of Greece challenge with Next Jr., a banking app for kids and teens with savings goals, parental controls and AI savings suggestions.",
    links: [
      { label: "Demo", url: "https://frontend-sand-pi-23.vercel.app" },
      { label: "Repository", url: "https://github.com/limpakis/nbgtechbliz" },
    ],
  },
  {
    title: "Apps4Athens 3.0 — ATHENA OS",
    blurb:
      "A team of four built a smart-city platform for the City of Athens. I worked on the Python/FastAPI simulation service that estimates how changes like closing a road or planting trees affect traffic and heat.",
    links: [{ label: "Repository", url: "https://github.com/georgebon5/ATHENA-OS" }],
  },
  {
    title: "Apps4Athens 2.0 — PolisPraxis",
    blurb:
      "A platform where citizens report local problems on a map and volunteers or businesses offer help. I wrote most of the code.",
    links: [{ label: "Repository", url: "https://github.com/Apps4Athens-Hackathon-2-0/01_AIvengers" }],
  },
];
