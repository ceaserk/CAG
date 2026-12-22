import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const stages = [
  ["application_received", "Received"],
  ["initial_screening", "Initial screening"],
  ["under_review", "Under review"],
  ["shortlisted", "Shortlisted"],
  ["assessment_invited", "Assessment invited"],
  ["interview_invited", "Interview invited"],
  ["final_review", "Final review"],
  ["selected", "Selected"],
  ["rejected", "Rejected"],
] as const;

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("full_name, role, is_active").eq("id", user.id).maybeSingle();
  if (!profile?.is_active || profile.role !== "super_admin") redirect("/admin");

  const since = new Date();
  since.setDate(since.getDate() - 30);
  const sinceIso = since.toISOString();

  const [
    { count: totalJobs },
    { count: liveJobs },
    { count: totalApplications },
    { count: recentApplications },
    { data: applications, error: applicationsError },
    { data: jobs },
  ] = await Promise.all([
    supabase.from("jobs").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("applications").select("*", { count: "exact", head: true }),
    supabase.from("applications").select("*", { count: "exact", head: true }).gte("submitted_at", sinceIso),
    supabase.from("applications").select("stage, job_id").order("submitted_at", { ascending: false }).limit(2000),
    supabase.from("jobs").select("id, title, status").order("created_at", { ascending: false }).limit(100),
  ]);

  const stageCounts = stages.map(([key, label]) => ({ key, label, count: (applications || []).filter((a) => a.stage === key).length }));
  const maxStage = Math.max(1, ...stageCounts.map((s) => s.count));
  const jobCounts = (jobs || []).map((job) => ({
    ...job,
    applications: (applications || []).filter((a) => a.job_id === job.id).length,
  })).sort((a, b) => b.applications - a.applications).slice(0, 8);

  return (
    <div className="admin">
      <aside className="sidebar">
        <Link href="/admin" className="brand"><span className="brandmark">C</span><span>CAG<small>RECRUITER WORKSPACE</small></span></Link>
        <div className="side-label">Workspace</div>
        <Link className="side-link" href="/admin">Overview</Link>
        <Link className="side-link" href="/admin/jobs">Job management</Link>
        <Link className="side-link" href="/admin/applications">Applications</Link>
        <Link className="side-link" href="/admin/assessments">Assessments</Link>
        <div className="side-label">Administration</div>
        <Link className="side-link active" href="/admin/analytics">Analytics</Link>
        <Link className="side-link" href="/admin/team">Recruiter team</Link>
        <Link className="side-link" href="/admin/settings">Settings</Link>
        <div style={{ marginTop: 45, fontSize: 11, color: "#8998af", padding: "0 10px" }}>{profile.full_name || user.email}<br />Super Administrator</div>
      </aside>
      <main className="admin-main">
        <div className="admin-top">
          <div><div className="eyebrow">Performance overview</div><h1>Analytics</h1><p className="muted" style={{ fontSize: 13 }}>Recruitment activity across CAG.</p></div>
          <Link className="btn outline" href="https://analytics.google.com/analytics/web/" target="_blank">Open Google Analytics ↗</Link>
        </div>
        <div className="stats">
          <div className="stat"><span>Total applications</span><strong>{totalApplications ?? 0}</strong><span>All time</span></div>
          <div className="stat"><span>Applications</span><strong>{recentApplications ?? 0}</strong><span>Last 30 days</span></div>
          <div className="stat"><span>Live vacancies</span><strong>{liveJobs ?? 0}</strong><span>Currently published</span></div>
          <div className="stat"><span>Total vacancies</span><strong>{totalJobs ?? 0}</strong><span>All statuses</span></div>
        </div>
        {applicationsError ? <div className="notice">{applicationsError.message}</div> : <>
          <div className="panel" style={{ marginBottom: 22 }}>
            <h2>Application pipeline</h2>
            <p className="muted" style={{ fontSize: 12, marginBottom: 22 }}>Up to the latest 2,000 applications, grouped by current stage.</p>
            <div style={{ display: "grid", gap: 15 }}>
              {stageCounts.map((stage) => <div key={stage.key} style={{ display: "grid", gridTemplateColumns: "minmax(120px, 180px) 1fr 42px", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, color: "#52627a" }}>{stage.label}</span>
                <div style={{ height: 9, background: "#edf1f6", borderRadius: 20, overflow: "hidden" }}><div style={{ height: "100%", width: ((stage.count / maxStage) * 100) + "%", background: "#244b83", borderRadius: 20 }} /></div>
                <strong style={{ fontSize: 13, textAlign: "right" }}>{stage.count}</strong>
              </div>)}
            </div>
          </div>
          <div className="panel">
            <h2>Vacancy performance</h2>
            <p className="muted" style={{ fontSize: 12, marginBottom: 18 }}>Applications received per vacancy.</p>
            {!jobCounts.length ? <div className="empty">No vacancies found yet.</div> : <table className="table"><thead><tr><th>VACANCY</th><th>STATUS</th><th>APPLICATIONS</th></tr></thead><tbody>
              {jobCounts.map((job) => <tr key={job.id}><td>{job.title}</td><td><span className="pill">{job.status}</span></td><td><strong>{job.applications}</strong></td></tr>)}
            </tbody></table>}
          </div>
        </>}
        <p className="muted" style={{ fontSize: 11, marginTop: 18, lineHeight: 1.7 }}>Website visitors, page views and click events are measured separately in Google Analytics. Those live website metrics are not yet connected to this dashboard.</p>
      </main>
    </div>
  );
}
