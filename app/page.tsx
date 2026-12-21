import Link from "next/link";

const services = [
  { number: "01", title: "Talent acquisition", text: "A disciplined approach to identifying, attracting and evaluating talent against the responsibilities and expectations of each role." },
  { number: "02", title: "Candidate assessment", text: "Structured screening and role-relevant assessments that help bring consistency, clarity and evidence into selection decisions." },
  { number: "03", title: "Recruitment process support", text: "Clear stages, timely communication and organized candidate review from application through final consideration." },
  { number: "04", title: "Hiring decision support", text: "Practical insight that helps hiring teams compare qualifications, strengths and role alignment with greater confidence." }
];

const principles = [
  { title: "Clarity at every stage", text: "Candidates should understand the opportunity, the process and what is expected of them. Hiring teams should be able to see where each application stands." },
  { title: "Assessment with purpose", text: "Evaluation should be relevant to the role. Screening questions and assessments should help explore the capabilities that matter, not create unnecessary barriers." },
  { title: "Respect for people", text: "A professional candidate experience is built on clear information, considerate communication and a process that respects people's time." }
];

export default function Home() {
  return <>
    <header className="topbar">
      <div className="shell navrow">
        <Link href="/" className="brand"><span className="brandmark">C</span><span>CAG<small>CANDIDATE ASSESSMENT GROUP</small></span></Link>
        <nav className="navlinks">
          <Link href="/#services">Our services</Link>
          <Link href="/#approach">Our approach</Link>
          <Link href="/jobs">Career opportunities</Link>
          <Link className="btn gold" href="/jobs">View open positions <span aria-hidden="true">→</span></Link>
        </nav>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="shell">
          <div className="eyebrow">Talent acquisition · Candidate assessment · United States</div>
          <h1>Recruitment decisions deserve more than a résumé review.</h1>
          <p>Candidate Assessment Group brings structure and care to the way organizations discover, assess and select talent. We help make the path from opportunity to informed hiring decision clearer for both employers and candidates.</p>
          <div className="hero-actions">
            <Link className="btn gold" href="/jobs">Explore career opportunities <span aria-hidden="true">→</span></Link>
            <Link className="btn outline" href="/#services">Explore what we do</Link>
          </div>
          <div className="hero-note">
            <div><strong>Role-focused</strong>Evaluation grounded in the opportunity</div>
            <div><strong>Structured</strong>Clear stages and consistent criteria</div>
            <div><strong>People-centred</strong>A respectful candidate experience</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell" style={{display:"grid",gridTemplateColumns:"minmax(0,1.05fr) minmax(260px,.95fr)",gap:48,alignItems:"center"}}>
          <div>
            <div className="eyebrow">Who we are</div>
            <h2>Bringing greater confidence to the hiring process.</h2>
            <p className="section-sub">The quality of a hiring decision depends on more than finding applicants. It depends on understanding the role, evaluating candidates thoughtfully and keeping the process organized from beginning to end.</p>
            <p className="section-sub">CAG is focused on the connection between talent and opportunity: helping employers make considered decisions while giving candidates a straightforward way to understand and pursue roles.</p>
          </div>
          <div className="panel" style={{padding:32,background:"#f4f6fa",border:"1px solid #e4e9f0"}}>
            <div className="eyebrow">Our commitment</div>
            <h3 style={{fontSize:25,lineHeight:1.25,margin:"12px 0"}}>A better process creates space for better decisions.</h3>
            <p className="muted" style={{fontSize:14,lineHeight:1.8}}>Clear expectations. Relevant evaluation. Consistent communication. A process designed to recognize capability and potential.</p>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="shell">
          <div className="section-head">
            <div><div className="eyebrow">What we do</div><h2>Recruitment and assessment, connected.</h2><p className="section-sub">A thoughtful hiring process brings the right activities together around the needs of each role.</p></div>
          </div>
          <div className="cards">
            {services.map((item) => <article className="feature" key={item.number}><div className="feature-icon">{item.number}</div><h3>{item.title}</h3><p>{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section" id="approach" style={{background:"#f7f8fb"}}>
        <div className="shell">
          <div className="section-head"><div><div className="eyebrow">How we work</div><h2>Principles that make the process stronger.</h2><p className="section-sub">Good recruitment is not simply a sequence of steps. It is a considered experience for everyone involved.</p></div></div>
          <div className="cards">
            {principles.map((item, index) => <article className="feature" key={item.title}><div className="feature-icon">0{index+1}</div><h3>{item.title}</h3><p>{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-head"><div><div className="eyebrow">For candidates</div><h2>Your next step starts with a clear opportunity.</h2><p className="section-sub">Explore current vacancies, review the responsibilities and requirements, and submit your application directly. You do not need to create a candidate account.</p></div></div>
          <div className="cta">
            <div><div className="eyebrow">Explore opportunities</div><h2 style={{marginBottom:6}}>Find a role that matches your next ambition.</h2><div className="muted" style={{fontSize:13}}>Review open positions and apply through our straightforward application process.</div></div>
            <Link className="btn" href="/jobs">Browse open positions <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="section" style={{paddingTop:0}}>
        <div className="shell" style={{borderTop:"1px solid #e5e9ef",paddingTop:36}}>
          <div className="eyebrow">For employers</div>
          <h2>Make every hiring stage more intentional.</h2>
          <p className="section-sub" style={{maxWidth:760}}>A consistent process can help teams define what success looks like, assess applicants against role-related criteria and keep decisions grounded in evidence. Candidate Assessment Group is committed to making recruitment more organized, transparent and human.</p>
        </div>
      </section>
    </main>

    <footer className="footer">
      <div className="shell footer-row">
        <span>© {new Date().getFullYear()} Candidate Assessment Group. All rights reserved.</span>
        <span>United States · People. Potential. Progress.</span>
      </div>
    </footer>
  </>;
}
