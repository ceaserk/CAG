import Link from "next/link";
import { PublicPage, ContentSection } from "../public-components";

export const metadata = {
  title: "Contact Candidate Assessment Group",
  description: "Contact CAG about employer recruitment support, partnerships or an existing job application.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Contact"
      title="Tell us what you need help with."
      intro="Use the official email address below for employer enquiries, partnership discussions and questions about the CAG website or an application."
    >
      <ContentSection title="Official email contact">
        <p>For employer, partnership and general enquiries, email Candidate Assessment Group:</p>
        <p><a href="mailto:adrianclark@candidateassessmentgroup.com">adrianclark@candidateassessmentgroup.com</a></p>
        <p>For an employer enquiry, include your organization name, work contact details, the role you are hiring for and the recruitment support you are considering. For an application enquiry, include the job title and the email address used to apply.</p>
        <p>Please do not email passwords, payment details or unnecessary sensitive personal information. Do not send candidate records or identity documents unless an authorized recruitment representative has specifically requested them through an appropriate channel.</p>
      </ContentSection>
      <ContentSection title="Candidates">
        <p>For available roles, visit <Link href="/jobs">Career opportunities</Link> and follow the instructions on the relevant vacancy page. If you have already applied and need to ask a question, identify the vacancy so your enquiry can be understood.</p>
      </ContentSection>
      <ContentSection title="Employers">
        <p>To discuss a current or upcoming hiring requirement, see <Link href="/employers">Recruitment support for employers</Link> before getting in touch. An initial enquiry does not create an engagement; the scope and responsibilities should be discussed and agreed separately.</p>
      </ContentSection>
    </PublicPage>
  );
}