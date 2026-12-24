import { Landmark } from "lucide-react";
import Link from "next/link";
import { PageIntro, EmptyState } from "@/components/ui";
export const metadata={title:"Legacy"};
export default function Legacy(){return <><PageIntro eyebrow="Across generations" title="The Vachan legacy" description="A home for the people, moments and milestones that have shaped the club. Each generation deserves a place in its story."/><section className="section"><div className="container"><EmptyState icon={<Landmark size={32}/>} heading="Leadership records are coming" description="Previous club heads, core teams, years of service, milestones and historical records will appear here when the club provides them."><Link className="button button-outline" href="/team">Explore our team</Link></EmptyState></div></section></>;}
