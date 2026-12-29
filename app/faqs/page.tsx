import {PublicPage,ContentSection} from "../public-components";
export const metadata={title:"Frequently Asked Questions | CAG",description:"Answers about applying for vacancies, candidate assessments and employer recruitment enquiries."};
const candidateFaqs=[
["Do I need to create an account to apply?","The CAG vacancy application process does not require a candidate account. Follow the instructions on the individual job page."],
["Which documents can I upload?","The application form shows the accepted file formats and any size limits. Requirements may differ by vacancy."],
["Can I apply for more than one role?","You may apply for more than one vacancy where you meet the stated requirements. Submit a separate application for each role."],
["How will I know my application was received?","Follow the confirmation shown after submission. If you do not see a confirmation or encounter an error, use the contact details provided on the website and identify the role you applied for."],
["How are candidates assessed?","The process depends on the role and may include application review, screening questions, written exercises, aptitude questions or interviews. The relevant vacancy or invitation should explain the steps that apply."],
["Can I request an accommodation?","If you need an accommodation for an assessment or interview, contact the recruitment representative using the details in your invitation as early as possible."],
["When will I hear back?","Timelines vary by vacancy and hiring organization. If a specific timeline has been provided in the vacancy or in direct correspondence, use that as your guide."],
["Who is the employer for a vacancy?","Check the employer named in the individual vacancy. CAG may coordinate recruitment activities, but the organization identified as the hiring employer is responsible for the employment decision and terms."],
["Does CAG guarantee an interview or job offer?","No. Applying or completing an assessment does not guarantee an interview, offer or placement. The hiring organization makes the final decision."]
];
const employerFaqs=[
["What recruitment support can CAG provide?","Depending on the agreed scope, support may include vacancy preparation and advertising, application coordination, screening, assessment coordination and organizing candidate information for review."],
["Does every engagement include all services?","No. The activities are agreed for each recruitment assignment and may differ according to the employer's requirements."],
["What should we include in an enquiry?","Include your organization name, work contact details, role title, location, hiring timeline and a short description of the support you are seeking. Do not include candidate personal data in an initial enquiry."],
["Who makes the final hiring decision?","The hiring organization remains responsible for its selection process, employment offers and final hiring decision."]
];
export default function Page(){return <PublicPage eyebrow="Frequently asked questions" title="Answers about applications and recruitment support." intro="Find practical information for candidates using the CAG careers site and organizations considering recruitment support."><ContentSection title="For candidates">{candidateFaqs.map(([q,a])=><details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}</ContentSection><ContentSection title="For employers">{employerFaqs.map(([q,a])=><details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}</ContentSection></PublicPage>}