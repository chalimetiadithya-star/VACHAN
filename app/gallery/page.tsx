import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
import { Images } from "lucide-react";
import Link from "next/link";
import { PageIntro, EmptyState } from "@/components/ui";
export const metadata = { title: "Gallery" };
export default async function Gallery() {
  const { content, photos, events } = await publicData();
  const items = content.filter((c) => c.kind === "album");
  return (
    <>
      <PageIntro
        eyebrow="Moments and highlights"
        title="Vachan in pictures"
        description="A dedicated space for photographs, memorable events, achievements and the people who make them possible."
      />
      <section className="section">
        <div className="container">
          {items.length ? (
            <div className="admin-list">
              {items.map((c) => {
                const event = events.find((e) => e.slug === c.event_slug);
                const albumPhotos = photos.filter((p) => p.album === c.id);
                return (
                  <article className="panel" key={c.id}>
                    <h2>{c.title}</h2>
                    {event && (
                      <Link
                        className="text-link"
                        href={"/events/" + event.slug}
                      >
                        View event details
                      </Link>
                    )}
                    <p className="admin-pre muted">{c.body}</p>
                    <div className="public-photo-grid">
                      {event?.poster && (
                        <figure>
                          <a
                            href={"/media/" + event.poster}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img
                              className="gallery-poster"
                              src={"/media/" + event.poster}
                              alt={event.name + " original poster"}
                              loading="lazy"
                            />
                          </a>
                          <figcaption>Original event poster</figcaption>
                        </figure>
                      )}
                      {albumPhotos.map((p) => (
                        <figure key={p.id}>
                          <a
                            href={"/media/" + p.id}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img
                              src={"/media/" + p.id}
                              loading="lazy"
                              alt={p.caption || c.title}
                            />
                          </a>
                          <figcaption>{p.caption}</figcaption>
                        </figure>
                      ))}
                    </div>
                    {!albumPhotos.length && !event?.poster && (
                      <p className="muted">
                        Photographs have not been supplied for this event.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Images size={32} />}
              heading="Our gallery is awaiting photographs"
              description="Official Vachan event photographs will appear here once they are supplied and published by the core team."
            >
              <Link className="button button-gold" href="/events">
                Explore events
              </Link>
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
