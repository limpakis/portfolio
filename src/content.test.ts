import { FORBIDDEN_PLACE, PRIVATE_REPO } from "../tests/forbidden";
import { describe, it, expect } from "vitest";
import { allContent, hobbies, visibleProjects, featuredProjects, moreProjects, projects, hackathons, skills } from "./content";

function allLinks() {
  const out: string[] = [];
  const p = allContent.profile;
  out.push(p.links.github, p.links.linkedin, p.links.cv, `mailto:${p.email}`);
  for (const h of hackathons) h.links.forEach((l) => out.push(l.url));
  for (const pr of projects) pr.links.forEach((l) => out.push(l.url));
  return out;
}

/** Every string anywhere in allContent that looks like a link target. */
function everyUrl(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") {
    if (/^(https?:|mailto:|\/)|github\.com|vercel\.app/i.test(v)) out.push(v);
  } else if (Array.isArray(v)) v.forEach((x) => everyUrl(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => everyUrl(x, out));
  return out;
}

describe("content", () => {
  it("never links the private repo", () => {
    const urls = everyUrl(allContent);
    expect(urls.length).toBeGreaterThan(5);
    for (const u of urls) expect(u.toLowerCase()).not.toContain(PRIVATE_REPO);
  });
  it("TechBliz links its demo and its (now public) repository", () => {
    const tb = hackathons.find((h) => h.title.includes("TechBliz"))!;
    expect(tb.links.map((l) => l.label)).toEqual(["Demo", "Repository"]);
  });
  it("no forbidden strings", () => {
    expect(JSON.stringify(allContent)).not.toMatch(FORBIDDEN_PLACE);
    expect(JSON.stringify(allContent).toLowerCase()).not.toContain(PRIVATE_REPO);
  });
  it("every link is https, mailto or site-internal", () => {
    for (const u of allLinks()) expect(u).toMatch(/^(https:\/\/|mailto:|\/)/);
  });
  it("visibleProjects excludes offline-ai", () => {
    expect(projects.some((p) => p.id === "offline-ai")).toBe(true);
    expect(visibleProjects().map((p) => p.id)).not.toContain("offline-ai");
  });
  it("skydiving copy says next", () => {
    expect(hobbies.skydive).toContain("Next adventure");
  });
  it("project and hackathon order", () => {
    expect(projects.map((p) => p.id)).toEqual([
      "truenorth", "business-sites", "copytrack", "polispraxis",
      "etl-greek", "vitalscan", "nlp-transformers", "carbrand", "jms", "ipc", "eshop", "csp",
      "offline-ai",
    ]);
    expect(hackathons).toHaveLength(3);
  });
  it("no html tags in copy", () => {
    expect(JSON.stringify(allContent)).not.toMatch(/<\/?[a-z]+>/i);
  });
  it("featured projects are the four journey projects, in order", () => {
    expect(featuredProjects().map((p) => p.id)).toEqual(["truenorth", "business-sites", "copytrack", "polispraxis"]);
  });
  it("more projects come from the CV, visible but not featured", () => {
    expect(moreProjects().map((p) => p.id)).toEqual(["etl-greek", "vitalscan", "nlp-transformers", "carbrand", "jms", "ipc", "eshop", "csp"]);
    for (const p of moreProjects()) {
      expect(p.featured).toBe(false);
      expect(p.hidden).toBeFalsy();
      expect(p.tags.length).toBeGreaterThan(0);
    }
  });
  it("offline-ai is hidden, not featured and in no list", () => {
    const off = projects.find((p) => p.id === "offline-ai")!;
    expect(off.hidden).toBe(true);
    expect(off.featured).toBe(false);
    expect([...featuredProjects(), ...moreProjects()].map((p) => p.id)).not.toContain("offline-ai");
  });
  it("more project links are exactly the ones given", () => {
    const base = "https://github.com/limpakis/my-projects/tree/main/";
    const want: Record<string, string[]> = {
      "etl-greek": [],
      vitalscan: [`${base}Vital%20Scan`],
      "nlp-transformers": [],
      carbrand: [`${base}car-project`],
      jms: [],
      ipc: [`${base}IPCMessenger`],
      eshop: [`${base}E-Shop%20Management%20System`],
      csp: [`${base}Constraint%20Satisfaction%20Problem%20Solver`],
    };
    for (const p of moreProjects()) expect(p.links.map((l) => l.url)).toEqual(want[p.id]);
  });
  it("skills: five groups, Docker stays basic", () => {
    expect(skills.map((g) => g.label)).toEqual(["Languages", "Web", "AI & Data", "Databases", "Tools"]);
    expect(skills[0].items).toEqual(["Python", "TypeScript", "JavaScript", "SQL", "C", "C++", "Bash"]);
    expect(skills.find((g) => g.label === "Tools")!.items).toContain("Docker (basic)");
  });
  it("skydiving is never claimed as done", () => {
    expect(JSON.stringify(allContent)).not.toMatch(/(did|done|went|have)\s+skydiv/i);
  });
});
