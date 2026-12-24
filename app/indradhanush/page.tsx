import { PageIntro } from "@/components/ui";
import { Roadmap } from "@/components/roadmap";
export const metadata = { title: "Indradhanush" };
import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
export default async function Indradhanush() {
  const { events } = await publicData();
  return (
    <>
      <PageIntro
        eyebrow="Half-yearly projected plan"
        title="Indradhanush"
        description="A six-month roadmap of speaking, debating, teamwork and creative thinking. Explore the programme by month or as a timeline."
      />
      <section className="section">
        <div className="container">
          <Roadmap events={events} />
        </div>
      </section>
    </>
  );
}
