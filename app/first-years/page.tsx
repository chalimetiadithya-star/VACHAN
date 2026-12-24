import Link from "next/link";
import { Mic2, HeartHandshake, Users, BookOpen } from "lucide-react";
import { PageIntro, SectionHeading } from "@/components/ui";
export const metadata={title:"First-year corner"};
const faqs=[
 ["Do I need to be a good speaker already?","No. You can start with activities that match your comfort level and practise at your own pace."],
 ["Can I join activities if I am from another college?","The website is open to students from any college. Check individual event announcements for participation details."],
 ["Do I have to create an account?","No. Public pages can be explored directly. Event registrations will ask only for the details needed for that event."],
 ["How can I learn about upcoming activities?","Explore Indradhanush and check the announcements page and official Instagram account."],
 ["How can I suggest something new?","The Idea Box will let students submit suggestions, including anonymous ones, after the submission system is connected."],
];
export default function FirstYears(){return <><PageIntro eyebrow="First-year corner" title="Your first step. Your own voice." description="College is a chance to discover what you can do. Vachan gives you a space to explore public speaking, meet people and develop communication skills."><Link className="button button-gold" href="/events">Find an activity</Link><Link className="button button-outline" href="/indradhanush">View the roadmap</Link></PageIntro><section className="section"><div className="container"><SectionHeading title="Start at your own pace"/><div className="focus-grid four-grid">{[[Mic2,"Speak","Try an impromptu pitch or a workshop."],[HeartHandshake,"Listen","Explore different perspectives through discussion."],[Users,"Connect","Collaborate with other students."],[BookOpen,"Reflect","Learn from each experience."]].map(([Icon,title,text])=>{const C=Icon as typeof Mic2;return <article className="focus-card" key={String(title)}><C size={26} className="gold"/><h3>{String(title)}</h3><p className="muted">{String(text)}</p></article>})}</div></div></section><section className="section section-tinted"><div className="container narrow"><SectionHeading title="Frequently asked questions"/><div className="faq">{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p className="muted">{a}</p></details>)}</div></div></section></>;}
