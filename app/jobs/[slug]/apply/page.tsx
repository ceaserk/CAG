import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ApplicationForm } from "./application-form";
import { PublicHeader, PublicFooter } from "../../../public-components";

export const dynamic = "force-dynamic";

export default async function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id,title,slug,application_deadline,organizations(name)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!job) notFound();

  const { data: questions } = await supabase
    .from("screening_questions")
    .select("id,question,question_type,options,is_required")
    .eq("job_id", job.id)
    .order("sort_order");

  const closed = Boolean(job.application_deadline && new Date(job.application_deadline + "T23:59:59") < new Date());
  const organization = Array.isArray(job.organizations) ? job.organizations[0] : job.organizations;

  return (
    <>
      <PublicHeader />
      <main className="shell apply-page">
        <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><Link href="/jobs">Careers</Link><span>/</span><Link href={"/jobs/" + job.slug}>{job.title}</Link><span>/</span><span>Application</span></div>
        <section className="apply-page-intro">
          <div className="eyebrow">Candidate application</div>
          <h1>Apply for this opportunity.</h1>
          <p>{job.title} <span>·</span> {organization?.name || "CAG Hiring Partner"}</p>
        </section>
        {closed
          ? <div className="notice apply-closed">This vacancy is no longer accepting applications. <Link href="/jobs">Explore other opportunities.</Link></div>
          : <ApplicationForm jobId={job.id} jobTitle={job.title} questions={questions || []} />}
      </main>
      <PublicFooter />
    </>
  );
}
