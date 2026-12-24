import { IdeasForm } from "@/components/forms";
import {
  Lightbulb,
  MessageSquareText,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { PageIntro, SectionHeading } from "@/components/ui";
export const metadata = { title: "Idea Box" };
const types = [
  "Event ideas",
  "New initiatives",
  "Club improvement",
  "Collaborations",
  "Creative suggestions",
  "Other ideas",
];
export default function Ideas() {
  return (
    <>
      <PageIntro
        eyebrow="A space for innovation"
        title="Your ideas belong here."
        description="Help shape the future of Vachan. Suggest an activity, a new initiative or a way to make the club more welcoming."
      />
      <section className="section">
        <div className="container detail-grid">
          <div>
            <SectionHeading title="What could your idea be?" />
            <div className="skill-tags">
              {types.map((t) => (
                <span key={t}>
                  <Lightbulb size={16} />
                  {t}
                </span>
              ))}
            </div>
            <h2 className="mt-9">What happens to an idea?</h2>
            <div className="steps mt-5">
              {[
                [
                  MessageSquareText,
                  "Submitted",
                  "Send an idea, with the option to remain anonymous.",
                ],
                [
                  Lightbulb,
                  "Under review",
                  "The core team considers your suggestion.",
                ],
                [
                  CheckCircle2,
                  "Approved or in progress",
                  "See whether the club can act on it.",
                ],
                [
                  Sparkles,
                  "Implemented",
                  "Ideas that become reality can be highlighted.",
                ],
              ].map(([Icon, title, text]) => {
                const Component = Icon as typeof Lightbulb;
                return (
                  <article key={String(title)}>
                    <Component className="gold" size={23} />
                    <div>
                      <h3>{String(title)}</h3>
                      <p className="muted">{String(text)}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
          <aside className="panel">
            <h2>Submit an idea</h2>
            <p className="muted">Choose whether to include your name. Please avoid adding personal contact details to the idea itself.</p>
            <IdeasForm types={types} />
          </aside>
        </div>
      </section>
    </>
  );
}
