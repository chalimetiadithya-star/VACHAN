import { Images } from "lucide-react";
import Link from "next/link";
import { PageIntro, EmptyState } from "@/components/ui";
export const metadata={title:"Gallery"};
export default function Gallery(){return <><PageIntro eyebrow="Moments and highlights" title="Vachan in pictures" description="A dedicated space for photographs, memorable events, achievements and the people who make them possible."/><section className="section"><div className="container"><EmptyState icon={<Images size={32}/>} heading="Our gallery is awaiting photographs" description="Official Vachan event photographs will appear here once they are supplied and published by the core team."><Link className="button button-gold" href="/events">Explore events</Link></EmptyState></div></section></>;}
