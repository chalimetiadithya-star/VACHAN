"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { primaryNav, exploreNav } from "@/lib/content";
import { ThemeToggle } from "./theme";

export function Header() {
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [more, setMore] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setMobile(false); setMore(false); }, [path]);
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setMore(false); };
    const key = (e: KeyboardEvent) => { if(e.key === "Escape"){setMore(false);setMobile(false);} };
    document.addEventListener("mousedown",click);
    document.addEventListener("keydown",key);
    return () => {document.removeEventListener("mousedown",click);document.removeEventListener("keydown",key);};
  }, []);
  const active = (href:string) => path === href || path.startsWith(href+"/");
  return <header className="site-header">
    <div className="container nav-shell">
      <Link className="brand" href="/" aria-label="Vachan home">
        <Image src="/logos/vachan-square.webp" alt="" width={42} height={42} className="brand-logo" priority/>
        <span><strong>VACHAN</strong><small>KMIT · THE SPEAKERS’ CLUB</small></span>
      </Link>
      <nav aria-label="Main navigation" className="desktop-nav">
        {primaryNav.map(item=><Link key={item.href} className={active(item.href)?"active":""} aria-current={active(item.href)?"page":undefined} href={item.href}>{item.label}</Link>)}
        <div className="nav-dropdown" ref={ref}>
          <button type="button" aria-expanded={more} aria-controls="explore-menu" className={exploreNav.some(x=>active(x.href))?"active":""} onClick={()=>setMore(!more)}>Explore <ChevronDown size={15}/></button>
          {more && <div className="dropdown" id="explore-menu">{exploreNav.map(item=><Link key={item.href} href={item.href} aria-current={active(item.href)?"page":undefined}>{item.label}</Link>)}</div>}
        </div>
      </nav>
      <div className="nav-actions">
        <ThemeToggle/>
        <Link href="/core" className="button button-outline core-link"><ShieldCheck size={17}/> Core team</Link>
        <button className="icon-button menu-toggle" type="button" aria-label={mobile?"Close navigation":"Open navigation"} aria-expanded={mobile} aria-controls="mobile-navigation" onClick={()=>setMobile(!mobile)}>{mobile?<X size={23}/>:<Menu size={23}/>}</button>
      </div>
    </div>
    {mobile && <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
      <div className="container mobile-nav-list">
        <Link href="/">Home</Link>
        {[...primaryNav,...exploreNav].map(item=><Link href={item.href} className={active(item.href)?"active":""} key={item.href} aria-current={active(item.href)?"page":undefined}>{item.label}</Link>)}
        <Link href="/core" className="button button-outline"><ShieldCheck size={17}/> Core team access</Link>
      </div>
    </nav>}
  </header>;
}
