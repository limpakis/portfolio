import type { ReactNode } from "react";
import ProjectCard from "@/components/ProjectCard";
import WorkHeader from "@/components/work/WorkHeader";
import NightHarbour from "@/components/work/NightHarbour";
import { AdrenalineArt, PadelArt, TravelArt } from "@/components/work/HobbyArt";
import { profile, hobbies, hackathons, skills, featuredProjects, moreProjects } from "@/content";

const wrap = "mx-auto w-full max-w-6xl px-6";
const h2 = "scroll-mt-24 font-serif text-3xl font-semibold text-slate-900 sm:text-4xl";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.18em] text-[#b0623a]";
const linkBtn =
  "inline-flex items-center rounded-full bg-[#1d6fa5] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#14527c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6fa5]";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Section heading with a small eyebrow and an optional intro line. */
function Heading({ id, kicker, intro, children }: { id: string; kicker: string; intro?: string; children: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className={eyebrow} aria-hidden="true">
        {kicker}
      </p>
      <h2 id={id} className={`mt-2 ${h2}`}>
        {children}
      </h2>
      {intro && <p className="mt-3 leading-relaxed text-slate-600">{intro}</p>}
    </div>
  );
}

/** A thin wave line between sections, in the sea blue of the journey. */
function Wave() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 12" className="mx-auto block h-3 w-28 text-[#3a80c2]/50">
      <path d="M2 6 Q12 0 22 6 T42 6 T62 6 T82 6 T102 6 T118 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const HOBBIES = [
  {
    title: "Padel",
    art: <PadelArt />,
    text: <>{hobbies.padel} I play whenever I can.</>,
  },
  {
    title: "Travel",
    art: <TravelArt />,
    // TODO(content): replace with the real list of places once Sotirios provides it.
    text: <>{hobbies.travel} New places, new people, and always planning the next trip.</>,
  },
  {
    title: "Adrenaline",
    art: <AdrenalineArt />,
    text: (
      <>
        I like a bit of adrenaline, in a good way. <strong className="font-semibold text-slate-900">{hobbies.skydive}</strong>
      </>
    ),
  },
];

/**
 * The static version of the site: intro, hackathons, projects, skills, off the clock, contact.
 * Rendered by /work, and by / for visitors who prefer reduced motion.
 */
export default function WorkContent() {
  const featured = featuredProjects();
  const more = moreProjects();
  return (
    <main className="w-full bg-[#fbf7ef] text-slate-800">
      <section aria-labelledby="about">
        <WorkHeader>
          <div className="max-w-2xl">
            <h1 id="about" className="font-serif text-4xl font-semibold text-[#12263d] sm:text-6xl">
              {profile.name}
            </h1>
            <p className="mt-3 text-lg font-semibold text-[#14527c] sm:text-xl">{profile.role}</p>
            <p className="mt-1 text-slate-700">{profile.school}</p>
            <p className="mt-6 text-lg leading-relaxed text-[#1c2f45] sm:text-xl">{profile.hello}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#projects" className={`${linkBtn} px-4 py-2`}>
                See projects
              </a>
              <a
                href="#contact"
                className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-[#12263d] ring-1 ring-[#12263d]/15 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d6fa5]"
              >
                Get in touch
              </a>
            </div>
          </div>
        </WorkHeader>
      </section>

      <section aria-labelledby="hackathons" className="py-16 sm:py-20">
        <div className={wrap}>
          <Heading id="hackathons" kicker="Team builds">
            Hackathons
          </Heading>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {hackathons.map((h, i) => (
              <article
                key={h.title}
                className={`flex flex-col rounded-2xl border p-6 shadow-sm ${
                  i === 0 ? "border-[#e8b98f] bg-gradient-to-b from-[#fff4e6] to-white" : "border-[#e4cfa6]/70 bg-white"
                }`}
              >
                <h3 className="font-serif text-xl font-semibold leading-snug text-slate-900">{h.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-700">{h.blurb}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {h.links.map((l) => (
                    <a key={l.url} href={l.url} {...ext} className={linkBtn}>
                      {l.label}
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="projects" className="border-y border-[#e4cfa6]/60 bg-[#f4ead8] py-16 sm:py-20">
        <div className={wrap}>
          <Heading id="projects" kicker="Selected work">
            Projects
          </Heading>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {featured.map((p) => (
              <ProjectCard key={p.id} project={p} variant="list" />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="more-projects" className="py-16 sm:py-20">
        <div className={wrap}>
          <Heading id="more-projects" kicker="Course and side projects" intro="Smaller builds: data pipelines, machine learning, systems programming and algorithms.">
            More projects
          </Heading>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {more.map((p) => (
              <ProjectCard key={p.id} project={p} variant="more" />
            ))}
          </div>
        </div>
      </section>

      <Wave />

      <section aria-labelledby="skills" className="py-16 sm:py-20">
        <div className={wrap}>
          <Heading id="skills" kicker="Toolbox">
            Skills
          </Heading>
          <div className="mt-8 divide-y divide-[#e4cfa6]/70 rounded-2xl border border-[#e4cfa6]/70 bg-white shadow-sm">
            {skills.map((g) => (
              <div key={g.label} className="grid gap-3 p-5 sm:grid-cols-[11rem_1fr] sm:items-center sm:p-6">
                <h3 className="font-serif text-lg font-semibold text-slate-900">{g.label}</h3>
                <ul className="flex flex-wrap gap-2" aria-label={g.label}>
                  {g.items.map((s) => (
                    <li key={s} className="rounded-full bg-[#1d6fa5]/10 px-3 py-1 text-sm font-medium text-[#14527c]">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="offclock" className="border-t border-[#e4cfa6]/60 bg-[#eef4f8] py-16 sm:py-20">
        <div className={wrap}>
          <Heading id="offclock" kicker="Away from the keyboard">
            Off the clock
          </Heading>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {HOBBIES.map((h) => (
              <article key={h.title} className="wk-card overflow-hidden rounded-2xl border border-[#cfdde8] bg-white shadow-sm">
                <div className="flex justify-center bg-gradient-to-b from-[#dcebf6] to-[#f3f8fb] pb-2 pt-5">{h.art}</div>
                <div className="p-6 pt-4">
                  <h3 className="font-serif text-xl font-semibold text-slate-900">{h.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-700">{h.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact"
        className="relative overflow-hidden pb-[170px] pt-16 text-white sm:pb-[220px] sm:pt-20"
        style={{ background: "linear-gradient(to bottom, #0e1a33 0%, #1b2b52 100%)" }}
      >
        <NightHarbour />
        <div className={`relative ${wrap}`}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd58a]" aria-hidden="true">
            Say hello
          </p>
          <h2 id="contact" className="mt-2 scroll-mt-24 font-serif text-3xl font-semibold sm:text-4xl">
            Contact
          </h2>
          <p className="mt-3 max-w-xl leading-relaxed text-slate-200">
            Open to software/AI roles · websites for businesses
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex max-w-full items-center break-all rounded-full bg-[#ffd58a] px-4 py-2 text-sm font-semibold text-[#0e1a33] hover:bg-[#ffe2a8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd58a]"
            >
              {profile.email}
            </a>
            {[
              { label: "LinkedIn", url: profile.links.linkedin },
              { label: "GitHub", url: profile.links.github },
              { label: "CV (PDF)", url: profile.links.cv },
            ].map((l) => (
              <a
                key={l.label}
                href={l.url}
                {...ext}
                className="inline-flex items-center rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/30 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd58a]"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
