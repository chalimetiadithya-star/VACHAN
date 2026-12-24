import Image from "next/image";
import Link from "next/link";
import { Instagram } from "lucide-react";
import { club, primaryNav, exploreNav } from "@/lib/content";
export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div>
        <Link className="brand footer-brand" href="/"><Image src="/logos/vachan-square.webp" width={50} height={50} alt="" className="brand-logo"/><span><strong>VACHAN</strong><small>THE SPEAKERS’ CLUB</small></span></Link>
        <p className="muted footer-description">{club.college}, Hyderabad.</p>
        <a className="social-link" href={club.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={19}/> @vachan.official</a>
      </div>
      <div><h2>Discover</h2><div className="footer-links">{primaryNav.map(n=><Link key={n.href} href={n.href}>{n.label}</Link>)}</div></div>
      <div><h2>Get involved</h2><div className="footer-links">{exploreNav.map(n=><Link key={n.href} href={n.href}>{n.label}</Link>)}</div></div>
      <div><h2>Club operations</h2><div className="footer-links"><Link href="/core">Core team access</Link><Link href="/contact">Contact</Link></div><p className="muted small mt-4">Public access is open to students from any college.</p></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} Vachan, KMIT</span><span>Made for the voices of tomorrow.</span></div>
  </footer>;
}
