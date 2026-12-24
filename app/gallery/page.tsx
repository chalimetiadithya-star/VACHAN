import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
import { Images } from "lucide-react";
import Link from "next/link";
import { PageIntro, EmptyState } from "@/components/ui";
export const metadata = { title: "Gallery" };
export default async function Gallery() {
  const { content, photos } = await publicData();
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
              {items.map((c) => (
                <article className="panel" key={c.id}>
                  <h2>{c.title}</h2>
                  <p className="admin-pre muted">{c.body}</p>
                  <div className="public-photo-grid">
                    {photos
                      .filter((p) => p.album === c.id)
                      .map((p) => (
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
                </article>
              ))}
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
