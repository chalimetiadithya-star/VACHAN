import Link from "next/link";
import { Mic2, MessageSquare, Brain, Users, Target, Compass } from "lucide-react";
import { PageIntro, SectionHeading } from "@/components/ui";
export const metadata = {title:"About"};
const skills = [
 [Mic2,"Public speaking","Learn to prepare, structure and deliver ideas to an audience."],
 [MessageSquare,"Communication","Practise expressing ideas clearly and listening with attention."],
 [Brain,"Critical thinking","Explore multiple viewpoints and thoughtfully defend your position."],
 [Users,"Leadership","Work with others, contribute ideas and take responsibility."],
] as const;
export default function About(){return <>
 <PageIntro eyebrow="Our identity" title="The Speakers’ Club of KMIT" description="Vachan brings students together around a shared purpose: to express ideas, listen actively and grow into confident communicators."/>
 <section className="section"><div className="container two-grid">
  <article className="panel"><Target className="gold" size={32}/><h2>Our mission</h2><p className="muted">Create opportunities for students to develop their voice through debate, public speaking, discussion and workshops in a supportive environment.</p></article>
  <article className="panel"><Compass className="gold" size={32}/><h2>Our vision</h2><p className="muted">Build a lasting student community that values thoughtful communication, curiosity, collaboration and leadership across generations.</p></article>
 </div></section>
 <section className="section section-tinted"><div className="container"><SectionHeading title="Skills beyond the stage"/><div className="focus-grid four-grid">{skills.map(([Icon,title,text])=><article key={title} className="focus-card"><Icon size={27} className="gold"/><h3>{title}</h3><p className="muted">{text}</p></article>)}</div></div></section>
 <section className="section"><div className="container"><SectionHeading title="Start where you are" description="You can attend an event, share a suggestion or explore what the club offers. Participation is open to students from any college."/><div className="flex flex-wrap gap-3"><Link href="/first-years" className="button button-gold">First-year corner</Link><Link href="/events" className="button button-outline">Explore events</Link></div></div></section>
 </>;}
