import Link from "next/link";
import { PublicPage, ContentSection } from "../public-components";

export const metadata = {
  title: "Contact Candidate Assessment Group",
  description:
    "Contact Candidate Assessment Group for recruitment and candidate assessment enquiries.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Contact"
      title="Contact Candidate Assessment Group."
      intro="Candidate Assessment Group welcomes enquiries from employers and candidates. Please use the official email contact below."
    >
      <ContentSection title="Official contact">
        <p>
          For employer, partnership and general business enquiries, contact
          Candidate Assessment Group by email:
        </p>
        <p>
          <a href="mailto:adrianclark@candidateassessmentgroup.com">
            adrianclark@candidateassessmentgroup.com
          </a>
        </p>
        <p>
          Please include enough context for us to understand your enquiry.
          Candidates should include the job title and the email address used
          when applying. Do not send passwords, payment card details or
          unnecessary sensitive personal information.
        </p>
      </ContentSection>
      <ContentSection title="Candidate enquiries">
        <p>
          For current opportunities, visit{" "}
          <Link href="/jobs">Career opportunities</Link>. If you have already
          applied, include the relevant job title when contacting CAG.
        </p>
      </ContentSection>
    </PublicPage>
  );
}
