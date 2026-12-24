import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

export const metadata: Metadata = {
 title:{default:"Vachan | The Speakers’ Club of KMIT",template:"%s | Vachan"},
 description:"Explore Vachan, the Speakers’ Club of Keshav Memorial Institute of Technology. Discover events, ideas, leadership and public speaking.",
 icons:{icon:"/logos/vachan-square.webp"},
};

const themeScript = `try{var t=localStorage.getItem("vachan-theme")==="light"?"light":"dark";document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;}catch(e){}`;
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en" data-theme="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head><body><a className="skip-link" href="#main-content">Skip to content</a><Header/><main id="main-content">{children}</main><Footer/></body></html>;
}
