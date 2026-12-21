import Link from "next/link";
import type { ReactNode } from "react";

const nav = [
  ["/about","About CAG"],["/services","Services"],["/industries","Industries"],["/assessment-methodology","Assessment"],["/employers","For employers"],["/resources","Candidate resources"]
];

export function PublicHeader(){return <header className="topbar"><div className="shell navrow"><Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link><nav className="navlinks">{nav.map(([href,label])=><Link key={href} href={href}>{label}</Link>)}<Link href="/jobs">Careers</Link><Link className="btn gold" href="/contact">Contact CAG</Link></nav></div></header>}

export function PublicFooter(){return <footer className="footer"><div className="shell"><div className="footer-links">{nav.map(([href,label])=><Link key={href} href={href}>{label}</Link>)}<Link href="/faqs">FAQs</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/jobs">Careers</Link></div><div className="footer-row"><span>© {new Date().getFullYear()} Candidate Assessment Group. All rights reserved.</span><span>United States · People. Potential. Progress.</span></div></div></footer>}

export function PublicPage({eyebrow,title,intro,children}:{eyebrow:string;title:string;intro:string;children:ReactNode}){return <><PublicHeader/><main className="shell"><section className="public-pagehead"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{intro}</p></section><div className="public-content">{children}</div></main><PublicFooter/></>}

export function ContentSection({title,children}:{title:string;children:ReactNode}){return <section className="public-section"><h2>{title}</h2>{children}</section>}
export function InfoGrid({items}:{items:{title:string;text:string}[]}){return <div className="cards">{items.map((item,i)=><article className="feature" key={item.title}><div className="feature-icon">{String(i+1).padStart(2,"0")}</div><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>}
