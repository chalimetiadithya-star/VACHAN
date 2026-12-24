import { publicData } from "@/lib/public-data";
export const dynamic = "force-dynamic";
import { Landmark } from "lucide-react";
import Link from "next/link";
import { PageIntro, EmptyState } from "@/components/ui";
export const metadata = { title: "Legacy" };
export default async function Legacy() {
  const { content, photos } = await publicData();
  const items = content.filter((c) => c.kind === "achievement");
  return (
    <>
      <PageIntro
        eyebrow="Across generations"
        title="The Vachan legacy"
        description="A home for the people, moments and milestones that have shaped the club. Each generation deserves a place in its story."
      />
      <section className="section">
        <div className="container">
          {items.length ? (
            <div className="admin-list">
              {items.map((c) => (
                <article className="panel" key={c.id}>
                  <h2>{c.title}</h2>
                  <p className="muted small">
                    {new Date(c.created_at).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </p>
                  <p className="admin-pre">{c.body}</p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Landmark size={32} />}
              heading="Leadership records are coming"
              description="Previous club heads, core teams, years of service, milestones and historical records will appear here when the club provides them."
            >
              <Link className="button button-outline" href="/team">
                Explore our team
              </Link>
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
