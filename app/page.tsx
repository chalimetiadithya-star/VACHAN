import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  MessageCircle,
  Mic2,
  UsersRound,
  Sparkles,
  Instagram,
  Lightbulb,
  Landmark,
  Megaphone,
} from "lucide-react";
import { club } from "@/lib/content";
import { EventCard, SectionHeading } from "@/components/ui";

const focus = [
  {
    icon: Mic2,
    title: "Find your voice",
    text: "Practise expressing ideas with clarity, confidence and conviction.",
  },
  {
    icon: MessageCircle,
    title: "Think critically",
    text: "Challenge perspectives through debate, discussion and thoughtful listening.",
  },
  {
    icon: UsersRound,
    title: "Grow together",
    text: "Build connections and leadership through shared experiences and teamwork.",
  },
];

import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
export default async function Home() {
  const { events } = await publicData();
  return (
    <>
      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="gold-line" /> KESHAV MEMORIAL INSTITUTE OF
              TECHNOLOGY
            </p>
            <h1>
              Every voice
              <br />
              deserves a <em>stage.</em>
            </h1>
            <p className="hero-description">
              Vachan is the Speakers’ Club of KMIT. Explore public speaking,
              debate, meaningful conversations and the confidence to make your
              voice heard.
            </p>
            <div className="hero-actions">
              <Link href="/events" className="button button-gold">
                <CalendarDays size={19} /> Explore events
              </Link>
              <Link href="/about" className="button button-outline">
                Discover Vachan
              </Link>
            </div>
            <p className="hero-note">
              Open to students from any college · No login needed
            </p>
          </div>
          <div className="hero-visual">
            <div className="logo-frame">
              <div className="logo-frame-inner">
                <Image
                  src="/logos/vachan-horizontal.jpg"
                  alt="Vachan — The Speakers’ Club"
                  width={837}
                  height={211}
                  priority
                  sizes="(max-width: 768px) 92vw, 48vw"
                  className="hero-logo"
                />
              </div>
              <div className="logo-caption">
                <span>THE SPEAKERS’ CLUB</span>
                <span>KMIT · HYDERABAD</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="hero-strip">
        <div className="container strip-grid">
          <span>
            <Mic2 size={19} /> Public speaking
          </span>
          <span>
            <MessageCircle size={19} /> Debate &amp; discussion
          </span>
          <span>
            <UsersRound size={19} /> Leadership
          </span>
          <span>
            <Sparkles size={19} /> Personal growth
          </span>
        </div>
      </div>
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="Our activity roadmap"
            title="Indradhanush"
            description="Six months of projected activities designed to develop communication, reasoning and teamwork."
            link="/indradhanush"
            linkText="View complete roadmap"
          />
          <div className="roadmap-preview">
            {events
              .filter((e) => !e.alternate && e.status !== "completed")
              .map((e) => (
                <Link
                  key={e.slug}
                  href={"/events/" + e.slug}
                  style={{ "--event-color": e.color } as React.CSSProperties}
                  className="month-tile"
                >
                  <span>{e.month}</span>
                  <strong>{e.name}</strong>
                  <span className="month-category">{e.category}</span>
                </Link>
              ))}
          </div>
          <p className="small muted mt-4">
            The supplied schedule is projected. Exact dates and registration
            availability will be announced by the club.
          </p>
        </div>
      </section>
      {events.some((e) => e.status === "completed") && (
        <section className="section section-tinted">
          <div className="container">
            <SectionHeading
              eyebrow="Vachan in action"
              title="Recent events"
              description="Explore what our members have organised, with real photographs and highlights."
              link="/events?view=past"
              linkText="All past events"
            />
            <div className="event-grid">
              {events
                .filter((e) => e.status === "completed")
                .sort((a, b) =>
                  (b.eventDate || "").localeCompare(a.eventDate || ""),
                )
                .slice(0, 3)
                .map((event) => (
                  <EventCard key={event.slug} event={event} />
                ))}
            </div>
          </div>
        </section>
      )}
      <section className="section section-tinted">
        <div className="container">
          <SectionHeading
            eyebrow="Explore activities"
            title="A stage for every kind of speaker"
            description="Discover some of the activities in the half-yearly plan."
            link="/events"
            linkText="All events"
          />
          <div className="event-grid">
            {events
              .filter((e) => e.status !== "completed")
              .slice(0, 3)
              .map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading
            title="What Vachan helps you build"
            description="The skills you carry into the classroom, the workplace and the world."
          />
          <div className="focus-grid">
            {focus.map(({ title, text, icon: Icon }) => (
              <article key={title} className="focus-card">
                <Icon size={28} className="gold" />
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-tinted">
        <div className="container community-grid">
          <article className="community-feature">
            <p className="eyebrow">For first-year students</p>
            <h2>Your college journey starts with a conversation.</h2>
            <p className="muted">
              Nervous about speaking in front of people? Find approachable ways
              to participate and build confidence at your own pace.
            </p>
            <Link href="/first-years" className="button button-gold">
              Explore first-year corner
            </Link>
          </article>
          <div className="community-links">
            <Link href="/ideas">
              <Lightbulb size={24} />
              <div>
                <h3>Have an idea?</h3>
                <p>Help shape what Vachan does next.</p>
              </div>
              <ArrowUpRight size={20} />
            </Link>
            <Link href="/legacy">
              <Landmark size={24} />
              <div>
                <h3>Preserving our legacy</h3>
                <p>Explore the history of the club.</p>
              </div>
              <ArrowUpRight size={20} />
            </Link>
            <Link href="/announcements">
              <Megaphone size={24} />
              <div>
                <h3>Club announcements</h3>
                <p>Find event updates and news.</p>
              </div>
              <ArrowUpRight size={20} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section final-cta">
        <div className="container cta-inner">
          <div>
            <p className="eyebrow">Stay connected</p>
            <h2>Keep the conversation going.</h2>
            <p className="muted">
              Follow Vachan’s official Instagram for club updates and
              highlights.
            </p>
          </div>
          <a
            className="button button-outline"
            href={club.instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Instagram size={20} /> @vachan.official
          </a>
        </div>
      </section>
    </>
  );
}
