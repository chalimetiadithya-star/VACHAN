"use client";
import { useMemo, useState } from "react";
import { Search, CalendarX } from "lucide-react";
import { categories, type ClubEvent } from "@/lib/content";
import { EventCard, EmptyState } from "./ui";
export function EventBrowser({
  events,
  initialView = "all",
}: {
  events: ClubEvent[];
  initialView?: "all" | "projected" | "past";
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [view, setView] = useState<"all" | "projected" | "past">(initialView);
  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          (view === "all" ||
            (view === "past"
              ? e.status === "completed"
              : e.status !== "completed")) &&
          (category === "All categories" || e.category === category) &&
          [e.name, e.month, e.description, e.category]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [query, category, view, events],
  );
  return (
    <>
      <div className="filter-bar">
        <div className="segmented" aria-label="Event archive">
          <button
            type="button"
            aria-pressed={view === "all"}
            onClick={() => setView("all")}
          >
            All events
          </button>
          <button
            type="button"
            aria-pressed={view === "projected"}
            onClick={() => setView("projected")}
          >
            Projected events
          </button>
          <button
            type="button"
            aria-pressed={view === "past"}
            onClick={() => setView("past")}
          >
            Past events
          </button>
        </div>
        <div className="filter-fields">
          <label className="search-field">
            <Search size={19} />
            <span className="sr-only">Search events</span>
            <input
              type="search"
              placeholder="Search events"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="select-field">
            <span className="sr-only">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <p className="muted small results-count" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "event" : "events"}
      </p>
      {filtered.length ? (
        <div className="event-grid">
          {filtered.map((e) => (
            <EventCard key={e.slug} event={e} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<CalendarX size={30} />}
          heading={
            view === "past" && !events.some((e) => e.status === "completed")
              ? "The event archive is waiting for club records"
              : "No matching events"
          }
          description={
            view === "past" && !events.some((e) => e.status === "completed")
              ? "Completed event details and photos will appear once the core team adds them."
              : "Try another search or choose a different category."
          }
        >
          {(query || category !== "All categories") && (
            <button
              className="button button-outline"
              onClick={() => {
                setQuery("");
                setCategory("All categories");
              }}
            >
              Clear filters
            </button>
          )}
        </EmptyState>
      )}
    </>
  );
}
