import Link from "next/link";
import { Megaphone, CalendarDays, Instagram } from "lucide-react";
import { PageIntro, EmptyState } from "@/components/ui";
import { club } from "@/lib/content";
export const metadata={title:"Announcements"};
export default function Announcements(){return <><PageIntro eyebrow="Club updates" title="Announcements" description="Find official event announcements, registration updates, meetings and club opportunities here."/><section className="section"><div className="container"><EmptyState icon={<Megaphone size={32}/>} heading="No announcements published yet" description="The core team’s published updates will appear here. In the meantime, explore the projected plan or follow the club’s official Instagram."><Link className="button button-gold" href="/indradhanush"><CalendarDays size={18}/> Projected roadmap</Link><a className="button button-outline" href={club.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={18}/> Official Instagram</a></EmptyState></div></section></>;}
