import { PageIntro, Notice } from "@/components/ui";
import { EventBrowser } from "@/components/event-browser";
export const metadata = { title: "Events" };
import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const { events } = await publicData();
  return (
    <>
      <PageIntro
        eyebrow="Activities and experiences"
        title="Explore events"
        description="Find speaking, debate, quiz, workshop and ideation activities. Browse the projected programme or explore the past event archive."
      />
      <section className="section">
        <div className="container">
          <Notice>
            Completed events are drawn from the club report. Future dates and
            registration availability are subject to official announcements.
          </Notice>
          <EventBrowser
            events={events}
            initialView={view === "past" || view === "projected" ? view : "all"}
          />
        </div>
      </section>
    </>
  );
}
