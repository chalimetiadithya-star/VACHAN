import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarDays, CircleDot, MoveUpRight } from "lucide-react";
import type { ClubEvent } from "@/lib/content";

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-intro">
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display-heading">{title}</h1>
        <p className="lead">{description}</p>
        {children && (
          <div className="mt-6 flex flex-wrap gap-3">{children}</div>
        )}
      </div>
    </section>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  linkText,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  link?: string;
  linkText?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p className="muted mt-2 max-w-2xl">{description}</p>}
      </div>
      {link && (
        <Link className="text-link" href={link}>
          {linkText || "View all"} <MoveUpRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function EventCard({ event }: { event: ClubEvent }) {
  return (
    <article
      className="event-card"
      style={{ "--event-color": event.color } as React.CSSProperties}
    >
      <div className="event-card-top">
        <span className="event-month">
          <CalendarDays size={16} /> {event.month}
        </span>
        <span className="pill">
          <CircleDot size={13} />{" "}
          {event.status === "completed"
            ? "Completed"
            : event.accepting
              ? "Open"
              : "Projected"}
        </span>
      </div>
      {(event.cover || event.poster) && (
        <img
          className="event-poster"
          src={"/media/" + (event.cover || event.poster)}
          alt={
            event.cover && event.cover !== event.poster
              ? event.name + " event photograph"
              : event.name + " poster"
          }
          loading="lazy"
        />
      )}
      <div className="event-card-body">
        <p className="eyebrow event-category">{event.category}</p>
        <h3>
          <Link href={"/events/" + event.slug}>{event.name}</Link>
        </h3>
        <p className="muted">{event.description}</p>
      </div>
      <div className="event-card-bottom">
        <Link href={"/events/" + event.slug} className="text-link">
          Event details <MoveUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}
export function EmptyState({
  icon,
  heading,
  description,
  children,
}: {
  icon: ReactNode;
  heading: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <h2>{heading}</h2>
      <p className="muted">{description}</p>
      {children && (
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="notice" role="note">
      {children}
    </div>
  );
}
