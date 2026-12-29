import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PublicHeader, PublicFooter } from "../public-components";

export const dynamic = "force-dynamic";

type JobSummary = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  location_city: string | null;
  location_state: string | null;
  workplace_type: string;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  application_deadline: string | null;
  organizations: { name: string } | { name: string }[] | null;
};

function salary(min: number | null, max: number | null) {
  if (min && max) return "$" + min.toLocaleString("en-US") + " – $" + max.toLocaleString("en-US");
  if (min) return "From $" + min.toLocaleString("en-US");
  if (max) return "Up to $" + max.toLocaleString("en-US");
  return "Compensation not listed";
}

function organizationName(value: JobSummary["organizations"]) {
  return Array.isArray(value) ? value[0]?.name || "CAG Hiring Partner" : value?.name || "CAG Hiring Partner";
}

function label(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function Jobs() {
  let jobs: JobSummary[] = [];
  let configured = true;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("id,title,slug,summary,location_city,location_state,workplace_type,employment_type,salary_min,salary_max,application_deadline,organizations(name)")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error) throw error;
    jobs = (data || []) as JobSummary[];
  } catch {
    configured = false;
  }

  return (
    <>
      <PublicHeader />
      <main className="careers-page">
        <section className="careers-hero">
          <div className="shell careers-hero-inner">
            <div>
              <div className="eyebrow">CAG career opportunities</div>
              <h1>Find the right next step.</h1>
              <p>Explore opportunities shared by organizations working with Candidate Assessment Group. Review the role, understand the requirements and apply online.</p>
              <div className="careers-trust-points">
                <span><b>01</b> Opportunities from hiring organizations</span>
                <span><b>02</b> Clear role information</span>
                <span><b>03</b> Direct online applications</span>
              </div>
            </div>
            <div className="careers-side-note">
              <span className="careers-side-mark">C</span>
              <strong>People. Potential. Progress.</strong>
              <p>CAG helps connect employers with people ready for their next opportunity.</p>
            </div>
          </div>
        </section>

        <section className="shell careers-results">
          <div className="careers-results-head">
            <div>
              <div className="eyebrow">Explore vacancies</div>
              <h2>Current opportunities</h2>
              <p>Browse the roles currently published through CAG.</p>
            </div>
            {configured && <div className="vacancy-count"><strong>{jobs.length}</strong><span>{jobs.length === 1 ? "open opportunity" : "open opportunities"}</span></div>}
          </div>

          {!configured ? (
            <div className="careers-empty"><span className="careers-empty-icon">!</span><h3>Opportunities are temporarily unavailable</h3><p>Please check back shortly.</p></div>
          ) : !jobs.length ? (
            <div className="careers-empty"><span className="careers-empty-icon">↗</span><h3>New opportunities are on the way</h3><p>There are no published vacancies at the moment. Please check back as new roles become available.</p></div>
          ) : (
            <div className="vacancy-grid">
              {jobs.map((job) => {
                const location = [job.location_city, job.location_state].filter(Boolean).join(", ") || "United States";
                return (
                  <article className="vacancy-card" key={job.id}>
                    <div className="vacancy-card-top">
                      <span className="vacancy-company-mark">C</span>
                      <span className="vacancy-company-name">{organizationName(job.organizations)}</span>
                      <span className="vacancy-status"><i /> Open</span>
                    </div>
                    <h3>{job.title}</h3>
                    {job.summary && <p className="vacancy-summary">{job.summary}</p>}
                    <div className="vacancy-tags">
                      <span>{label(job.workplace_type)}</span>
                      <span>{label(job.employment_type)}</span>
                    </div>
                    <div className="vacancy-card-details">
                      <span><b>Location</b>{location}</span>
                      <span><b>Compensation</b>{salary(job.salary_min, job.salary_max)}</span>
                    </div>
                    <div className="vacancy-card-bottom">
                      <span>View role details and requirements</span>
                      <Link className="vacancy-view-link" href={"/jobs/" + job.slug} aria-label={"View " + job.title}>View opportunity <span aria-hidden="true">→</span></Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <div className="careers-footer-note">
            <span>Looking for your next opportunity?</span>
            <p>New vacancies are added as recruitment requirements are confirmed with hiring organizations.</p>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
