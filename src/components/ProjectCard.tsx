import type { Project } from "@/site-content";

export default function ProjectCard({
  project,
  variant,
  headingLevel = 3,
}: {
  project: Project;
  /** compact: a station card on a short (landscape phone) viewport, with tighter type.
   *  list: a featured card on /work. more: a smaller card for the "More projects" list. */
  variant: "station" | "compact" | "list" | "more";
  /** Heading level of the title, so the card fits the outline of the page it sits in. */
  headingLevel?: 2 | 3 | 4;
}) {
  const compact = variant === "compact";
  const station = variant === "station" || compact;
  const more = variant === "more";
  const Heading = `h${headingLevel}` as const;
  return (
    <article
      data-project={project.id}
      className={
        station
          ? compact
            ? "w-full max-w-sm rounded-2xl bg-white p-3 text-slate-900 shadow-xl"
            : "w-full max-w-sm rounded-2xl bg-white p-4 text-slate-900 shadow-xl sm:p-5"
          : more
            ? "flex h-full flex-col rounded-xl border border-[#e4cfa6]/70 bg-white p-5 text-slate-900 shadow-sm"
            : "flex h-full flex-col rounded-2xl border border-[#e4cfa6]/70 bg-white p-6 text-slate-900 shadow-sm sm:p-7"
      }
    >
      <Heading className={`font-serif font-semibold ${compact || more ? "text-lg leading-tight" : station ? "text-xl" : "text-2xl"}`}>
        {project.title}
      </Heading>
      <p className={`text-slate-700 ${compact ? "mt-1 text-xs leading-snug" : station || more ? "mt-2 text-sm leading-relaxed" : "mt-2 text-base leading-relaxed"}`}>
        {project.blurb}
      </p>
      <ul className={`flex flex-wrap gap-1.5 ${compact ? "mt-2" : more || variant === "list" ? "mt-auto pt-3" : "mt-3"}`} aria-label="Technologies">
        {project.tags.map((t) => (
          <li key={t} className="rounded-full bg-[#1d6fa5]/10 px-2.5 py-0.5 text-xs font-medium text-[#14527c]">
            {t}
          </li>
        ))}
      </ul>
      {project.links.length > 0 && (
        <div className={`flex flex-wrap gap-2 ${compact ? "mt-2.5" : more ? "mt-3" : "mt-4"}`}>
          {project.links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#1d6fa5] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#14527c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6fa5]"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
