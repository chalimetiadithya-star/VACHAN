import { Registration } from "@/components/forms";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CircleDot, MapPin } from "lucide-react";
import { events } from "@/lib/content";
import { EventCard, Notice, SectionHeading } from "@/components/ui";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: events.find((e) => e.slug === slug)?.name || "Event" };
}
export default async function EventDetails({ params }: Props) {
  const { slug } = await params;
  const event = events.find((e) => e.slug === slug);
  if (!event) notFound();
  const related = events
    .filter((e) => e.slug !== slug && e.category === event.category)
    .slice(0, 3);
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Link className="text-link mb-5" href="/events">
            All events
          </Link>
          <p className="eyebrow">{event.category}</p>
          <h1 className="display-heading">{event.name}</h1>
          <div className="event-meta">
            <span>
              <CalendarDays size={19} /> {event.month}
            </span>
            <span>
              <MapPin size={19} /> Venue to be announced
            </span>
            <span className="pill">
              <CircleDot size={13} /> Projected
            </span>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container detail-grid">
          <div>
            <h2>About the event</h2>
            <p className="lead mt-4">{event.description}</p>
            <h2 className="mt-8">Skills to develop</h2>
            <div className="skill-tags mt-4">
              {event.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <div className="mt-8">
              <Notice>
                Exact date, time, venue and participation rules have yet to be
                confirmed.
              </Notice>
            </div>
          </div>
          <aside className="panel registration-panel">
            <p className="eyebrow">Participation</p>
            <Registration key={slug} slug={slug} />
          </aside>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section section-tinted">
          <div className="container">
            <SectionHeading title="Related activities" />
            <div className="event-grid">
              {related.map((e) => (
                <EventCard event={e} key={e.slug} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
