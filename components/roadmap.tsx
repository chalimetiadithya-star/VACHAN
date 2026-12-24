"use client";
import { CalendarDays, List, Info } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { type ClubEvent } from "@/lib/content";
import { EventCard } from "./ui";
export function Roadmap({ events }: { events: ClubEvent[] }) {
  const [view, setView] = useState<"timeline" | "calendar">("timeline");
  const main = events.filter((e) => !e.alternate && e.status !== "completed");
  return (
    <>
      <div className="roadmap-toolbar">
        <p className="muted">
          <Info size={17} /> November – April · projected schedule
        </p>
        <div className="segmented" aria-label="Roadmap view">
          <button
            aria-pressed={view === "timeline"}
            onClick={() => setView("timeline")}
          >
            <List size={17} /> Timeline
          </button>
          <button
            aria-pressed={view === "calendar"}
            onClick={() => setView("calendar")}
          >
            <CalendarDays size={17} /> Month view
          </button>
        </div>
      </div>
      {view === "timeline" ? (
        <div className="timeline">
          {main.map((e) => (
            <article
              className="timeline-row"
              key={e.slug}
              style={{ "--event-color": e.color } as React.CSSProperties}
            >
              <div className="timeline-date">
                <span className="timeline-dot" />
                <strong>{e.month}</strong>
              </div>
              <div className="timeline-content">
                <EventCard event={e} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="calendar-grid">
          {main.map((e) => (
            <article
              key={e.slug}
              className="calendar-month"
              style={{ "--event-color": e.color } as React.CSSProperties}
            >
              <div className="calendar-heading">
                <CalendarDays size={20} />
                <h3>{e.month}</h3>
              </div>
              <Link href={"/events/" + e.slug} className="calendar-entry">
                <span>{e.category}</span>
                <strong>{e.name}</strong>
                <small>
                  {e.eventDate
                    ? new Date(e.eventDate).toLocaleDateString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })
                    : "Date pending"}
                </small>
              </Link>
            </article>
          ))}
        </div>
      )}
      <h2 className="mb-5 mt-12">Alternate activities</h2>
      <div className="event-grid">
        {events
          .filter((e) => e.alternate && e.status !== "completed")
          .map((e) => (
            <EventCard key={e.slug} event={e} />
          ))}
      </div>
    </>
  );
}
