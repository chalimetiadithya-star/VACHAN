import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
import {
  UsersRound,
  Crown,
  FileText,
  Megaphone,
  CalendarDays,
  UserRound,
} from "lucide-react";
import { PageIntro, Notice, SectionHeading } from "@/components/ui";
export const metadata = { title: "Our team" };
const roles = [
  [
    Crown,
    "Club heads",
    "Guide the club’s direction and oversee its activities.",
  ],
  [
    FileText,
    "Documentation",
    "Preserve meeting records, reports and the club’s archives.",
  ],
  [
    Megaphone,
    "Content creation",
    "Share club stories, highlights and announcements.",
  ],
  [
    CalendarDays,
    "Event coordination",
    "Organize events and support participant experiences.",
  ],
  [
    UserRound,
    "Core team members",
    "Contribute to club operations and student engagement.",
  ],
] as const;
export default async function Team() {
  const { content, photos } = await publicData();
  const items = content.filter((c) => c.kind === "team");
  return (
    <>
      <PageIntro
        eyebrow="The people behind Vachan"
        title="Our team"
        description="Meet the responsibilities that keep Vachan organized, active and connected across batches."
      />
      <section className="section">
        <div className="container">
          {items.length ? (
            <div className="focus-grid">
              {items.map((c) => (
                <article className="focus-card" key={c.id}>
                  <h3>{c.title}</h3>
                  <p className="admin-pre muted">{c.body}</p>
                </article>
              ))}
            </div>
          ) : (
            <Notice>
              Official names, profile photos and individual role assignments
              have not yet been provided.
            </Notice>
          )}
          <SectionHeading title="Core team responsibilities" />
          <div className="focus-grid">
            {roles.map(([Icon, title, text]) => (
              <article className="focus-card" key={title}>
                <Icon size={28} className="gold" />
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </article>
            ))}
          </div>
          <div className="panel mt-8">
            <UsersRound className="gold" size={28} />
            <h2>Club members</h2>
            <p className="muted">
              Member profiles will be published here once the core team adds
              approved public information.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
