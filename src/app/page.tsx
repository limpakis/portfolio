import TopBar from "@/components/TopBar";
import Journey from "@/components/Journey";
import MotionSwitch from "@/components/MotionSwitch";
import WorkContent from "@/components/WorkContent";
import { profile, featuredProjects } from "@/content";

export default function Home() {
  return (
    <MotionSwitch
      reduced={
        <>
          <TopBar variant="light" />
          <WorkContent />
        </>
      }
    >
      <TopBar />
      <main className="w-full">
        <h1 className="sr-only">
          {profile.name}, {profile.role}
        </h1>
        <noscript>
          <p className="fixed inset-x-4 top-20 z-50 rounded-xl bg-white p-4 text-slate-900 shadow-xl">
            This walk needs JavaScript. See <a href="/work" className="font-medium text-[#1d6fa5] underline">the plain version</a> instead.
          </p>
        </noscript>
        <Journey projects={featuredProjects()} />
      </main>
    </MotionSwitch>
  );
}
