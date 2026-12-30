import Link from "next/link";
import { profile } from "@/site-content";

/** "Software Engineer · AI & Full-Stack" breaks only at the dot, so on phones it stacks in two lines. */
const roleParts = profile.role.split(" · ");

export default function TopBar({ variant = "scene" }: { variant?: "scene" | "light" }) {
  const light = variant === "light";
  const pill = light
    ? "bg-white/80 text-slate-900 ring-1 ring-slate-300 hover:bg-white"
    : "bg-black/35 text-white hover:bg-black/50 sm:backdrop-blur";
  const btn = `shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6fa5] sm:px-3 sm:py-1.5 sm:text-sm ${pill}`;
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 px-4 py-2 sm:gap-4 sm:px-6 sm:py-3 ${
        light ? "bg-white/85 text-slate-900 backdrop-blur" : "text-white"
      }`}
    >
      {/* name and role always visible; on phones the role wraps under the name */}
      <Link href="/" className="min-w-0 leading-tight">
        <span className="block whitespace-nowrap text-sm font-semibold sm:text-base">{profile.name}</span>
        <span className="block text-[11px] leading-tight opacity-85 sm:text-xs">
          {roleParts.map((part, i) => (
            <span key={part}>
              {i > 0 && " "}
              <span className="whitespace-nowrap">{i < roleParts.length - 1 ? `${part} ·` : part}</span>
            </span>
          ))}
        </span>
      </Link>
      <nav aria-label="Top" className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
        <a href={profile.links.cv} target="_blank" rel="noopener noreferrer" className={btn}>
          CV ↓
        </a>
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className={btn}>
          GitHub
        </a>
        <Link href="/work#projects" aria-label="Skip to projects" className={btn}>
          <span className="hidden sm:inline">Skip to projects</span>
          <span className="sm:hidden">Projects</span> →
        </Link>
      </nav>
    </header>
  );
}
