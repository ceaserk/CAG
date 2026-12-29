import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PublicHeader, PublicFooter } from "../../public-components";

export const dynamic = "force-dynamic";

export default async function JobDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id,title,slug,summary,description,responsibilities,qualifications,other_benefits,location_city,location_state,workplace_type,employment_type,salary_min,salary_max,application_deadline,organizations(name)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!job) notFound();

  const closed = Boolean(job.application_deadline && new Date(job.application_deadline + "T23:59:59") < new Date());
  const salary = job.salary_min && job.salary_max
    ? "$" + Number(job.salary_min).toLocaleString("en-US") + " – $" + Number(job.salary_max).toLocaleString("en-US")
    : job.salary_min
      ? "From $" + Number(job.salary_min).toLocaleString("en-US")
      : job.salary_max
        ? "Up to $" + Number(job.salary_max).toLocaleString("en-US")
        : "Compensation not listed";
  const organization = Array.isArray(job.organizations) ? job.organizations[0] : job.organizations;
  const location = [job.location_city, job.location_state].filter(Boolean).join(", ") || "United States";
  const label = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <>
      <PublicHeader />
      <main className="shell">
        <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/jobs">Careers</Link><span>/</span><span>{job.title}</span></div>
        <section className="role-hero">
          <div className="role-hero-main">
            <div className="eyebrow">Career opportunity</div>
            <h1>{job.title}</h1>
            <p className="role-employer">{organization?.name || "CAG Hiring Partner"}</p>
            {job.summary && <p className="role-summary">{job.summary}</p>}
            <div className="role-facts">
              <span><b>Location</b>{location}</span>
              <span><b>Workplace</b>{label(job.workplace_type)}</span>
              <span><b>Employment</b>{label(job.employment_type)}</span>
              <span><b>Compensation</b>{salary}</span>
            </div>
          </div>
          <aside className="role-apply-panel">
            <span className="role-panel-kicker">Interested in this role?</span>
            <strong>{closed ? "Applications have closed" : "Take the next step"}</strong>
            <p>{closed ? "The application deadline for this vacancy has passed." : "Submit your details and resume through the secure online application form."}</p>
            {!closed ? <Link className="btn gold role-apply-button" href={"/jobs/" + job.slug + "/apply"}>Apply for this role <span aria-hidden="true">→</span></Link> : <Link className="btn outline role-apply-button" href="/jobs">Browse current opportunities</Link>}
            {!closed && <small>No candidate account is required.</small>}
          </aside>
        </section>

        <div className="role-content-layout">
          <article className="role-description">
            <section><div className="eyebrow">The opportunity</div><h2>About the role</h2><p className="preserve">{job.description || "Further details about this opportunity will be shared by the hiring team during the recruitment process."}</p></section>
            {job.responsibilities && <section><h2>Key responsibilities</h2><p className="preserve">{job.responsibilities}</p></section>}
            {job.qualifications && <section><h2>Qualifications and requirements</h2><p className="preserve">{job.qualifications}</p></section>}
            {job.other_benefits && <section><h2>Benefits and perks</h2><p className="preserve">{job.other_benefits}</p></section>}
            {job.application_deadline && <p className="role-deadline">Application deadline: {new Date(job.application_deadline + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>}
            <section className="role-description-apply">
              <h2>{closed ? "Explore your next opportunity" : "Ready to take the next step?"}</h2>
              <p>{closed ? "Applications for this role have closed. Browse our other current opportunities." : "If this opportunity matches your experience, submit your application and resume online."}</p>
              {!closed ? <Link className="btn gold role-apply-button" href={"/jobs/" + job.slug + "/apply"}>Apply for this role <span aria-hidden="true">→</span></Link> : <Link className="btn outline role-apply-button" href="/jobs">Browse current opportunities</Link>}
            </section>
          </article>
          <aside className="role-partner-note"><div className="role-partner-mark">C</div><div className="eyebrow">Recruitment partner</div><h2>Connecting organisations with talent.</h2><p>Candidate Assessment Group works with hiring organisations to share opportunities and support their recruitment process. Applications for this role are submitted through CAG for review by the hiring team.</p><Link href="/jobs">Explore other opportunities →</Link></aside>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
