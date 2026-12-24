import Link from "next/link";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/ui";
export default function NotFound(){return <section className="section"><div className="container"><EmptyState icon={<Compass size={32}/>} heading="This page could not be found" description="The page may have moved or the address may be incorrect."><Link className="button button-gold" href="/">Return home</Link></EmptyState></div></section>;}
