import { Registration } from "@/components/forms";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CircleDot, MapPin } from "lucide-react";
import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
import { EventCard, Notice, SectionHeading } from "@/components/ui";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { events } = await publicData();
  return { title: events.find((e) => e.slug === slug)?.name || "Event" };
}
export default async function EventDetails({ params }: Props) {
  const { slug } = await params;
  const { events, content, photos } = await publicData();
  const event = events.find((e) => e.slug === slug);
  if (!event) notFound();
  const album = content.find(
    (c) => c.kind === "album" && c.event_slug === slug,
  );
  const eventPhotos = photos.filter((p) => p.album === album?.id);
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
              <CalendarDays size={19} />{" "}
              {event.eventDate
                ? new Date(event.eventDate).toLocaleDateString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })
                : event.month}
            </span>
            {event.schedule && <span>{event.schedule}</span>}
            <span>
              <MapPin size={19} />{" "}
              {event.venue ||
                (event.status === "completed"
                  ? "Venue not recorded"
                  : "Venue to be announced")}
            </span>
            <span className="pill">
              <CircleDot size={13} />{" "}
              {event.status === "completed"
                ? "Completed"
                : event.accepting
                  ? "Registration open"
                  : "Projected"}
            </span>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container detail-grid">
          <div>
            {event.poster && (
              <img
                className="event-poster"
                src={"/media/" + event.poster}
                alt={event.name + " poster"}
              />
            )}
            {event.status === "completed" && event.poster && (
              <p className="muted small mb-4">
                Original promotional poster. Event details above reflect the
                completed-event record.
              </p>
            )}
            <h2>About the event</h2>
            <p className="lead mt-4">{event.description}</p>
            {event.highlights?.length ? (
              <>
                <h2 className="mt-8">Event highlights</h2>
                <ul className="event-highlights">
                  {event.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </>
            ) : null}
            <h2 className="mt-8">
              {event.status === "completed"
                ? "Skills practised"
                : "Skills to develop"}
            </h2>
            <div className="skill-tags mt-4">
              {event.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            {event.status !== "completed" && (
              <div className="mt-8">
                <Notice>
                  {event.eventDate && event.venue
                    ? "Check the event description for participation rules."
                    : "Unconfirmed details will be announced by the club."}
                </Notice>
              </div>
            )}
          </div>
          <aside className="panel registration-panel">
            <p className="eyebrow">Participation</p>
            {event.status === "completed" ? (
              <>
                <h2>Event completed</h2>
                {event.participation && (
                  <p className="event-participation">{event.participation}</p>
                )}
                <p className="muted">
                  Registration has ended. Browse the event highlights and
                  photographs.
                </p>
                <Link
                  className="button button-gold mt-4"
                  href="/events?view=past"
                >
                  More past events
                </Link>
              </>
            ) : (
              <Registration key={slug} slug={slug} />
            )}
          </aside>
        </div>
      </section>
      {event.status === "completed" && (
        <section className="section section-tinted">
          <div className="container">
            <SectionHeading
              title="Event glimpses"
              description="Photographs supplied in Vachan’s official event documentation."
            />
            {eventPhotos.length ? (
              <div className="public-photo-grid">
                {eventPhotos.map((p) => (
                  <figure key={p.id}>
                    <a href={"/media/" + p.id} target="_blank" rel="noreferrer">
                      <img
                        src={"/media/" + p.id}
                        alt={p.caption || event.name}
                        loading="lazy"
                      />
                    </a>
                    <figcaption>{p.caption}</figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="muted">
                {event.poster
                  ? "The original event poster appears above. No event photographs were provided."
                  : "Photographs have not been provided for this event yet."}
              </p>
            )}
          </div>
        </section>
      )}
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
