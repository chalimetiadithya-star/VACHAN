import { PageIntro, Notice } from "@/components/ui";
import { EventBrowser } from "@/components/event-browser";
export const metadata={title:"Events"};
export default function EventsPage(){return <>
 <PageIntro eyebrow="Activities and experiences" title="Explore events" description="Find speaking, debate, quiz, workshop and ideation activities. Browse the projected programme or explore the past event archive."/>
 <section className="section"><div className="container"><Notice>Dates and registration status are subject to official announcements. These events come from the supplied projected plan.</Notice><EventBrowser/></div></section>
 </>;}
