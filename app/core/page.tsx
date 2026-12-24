import { CoreForm } from "@/components/forms";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
export const metadata = { title: "Core team access" };
export default function Core() {
  return (
    <section className="section core-screen">
      <div className="container core-container">
        <div className="panel core-panel">
          <div className="core-indicator">
            <ShieldCheck size={34} />
          </div>
          <p className="eyebrow">Vachan club operations</p>
          <h1>Core team access</h1>
          <p className="muted">
            The secure entry point for the club’s six core team members.
          </p>
          <CoreForm
            names={(process.env.CORE_MEMBERS || "").split("|").filter(Boolean)}
          />
          <Link className="text-link" href="/">
            Return to public website
          </Link>
        </div>
      </div>
    </section>
  );
}

export const dynamic = "force-dynamic";
