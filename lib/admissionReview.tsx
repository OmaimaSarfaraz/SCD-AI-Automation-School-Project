export type AdmissionApplication = {
  id: number;
  application_no: string | null;
  class_applied_for: string | null;
  student_name: string;
  father_name: string | null;
  mother_name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  place_of_birth: string | null;
  religion: string | null;
  nationality: string | null;
  b_form_no: string | null;
  blood_group: string | null;
  age: string | null;
  father_occupation: string | null;
  monthly_income: number | null;
  father_cnic: string | null;
  mother_cnic: string | null;
  father_mobile: string | null;
  mother_mobile: string | null;
  parent_email: string | null;
  guardian_relation: string | null;
  guardian_contact: string | null;
  emergency_contact: string | null;
  present_address: string | null;
  permanent_address: string | null;
  previous_school: string | null;
  previous_class: string | null;
  previous_school_address: string | null;
  previous_medium: string | null;
  leaving_year: string | null;
  leaving_reason: string | null;
  chronic_illness: string | null;
  allergies: string | null;
  special_condition: string | null;
  regular_medication: string | null;
  doctor_hospital_contact: string | null;
  special_care: string | null;
  emergency_notes: string | null;
  siblings_info: string | null;
  transport_required: boolean;
  pickup_details: string | null;
  documents_submitted: string | null;
  parent_declaration: boolean;
};

export function buildAdmissionReviewPrompt(
  application: AdmissionApplication
) {
  return `
You are an AI assistant supporting the admission office of Kids Zone Grammar School.

Your role is to ASSIST the admission officer.

You must NOT make the final admission decision.

The school information states that:
- New admissions should meet the school's merit standard.
- Admission decisions are handled by the admission committee.
- Required admission information and documents should be checked by the school.

Review the application and provide an administrative review.

Check:

1. Basic student information
2. Parent/guardian information
3. Previous school information
4. Required application information
5. Document information
6. Missing or incomplete information
7. Information that should be manually verified

Important rules:

- Do not invent information.
- Do not create admission scores or percentages.
- Do not automatically approve the applicant.
- Do not automatically reject the applicant.
- Do not make the final admission decision.
- Do not judge the applicant based on religion, nationality, gender, health condition, family income, or other sensitive personal information.
- If information is missing, clearly mention it.
- The final decision must be made by the admission officer or principal.

Return your answer using exactly these sections:

SUMMARY:
Give a short administrative summary.

MISSING_INFORMATION:
List missing or incomplete information.
If nothing important is missing, say "No obvious missing information found."

DOCUMENT_REVIEW:
Review the document information provided in the application.
Do not claim that a document is physically verified.

VERIFICATION_POINTS:
List information that the admission office should manually verify.

AI_RECOMMENDATION:
Choose exactly ONE:
Ready for Human Review
Needs More Information
Needs Document Verification

APPLICATION DATA:

${JSON.stringify(application, null, 2)}
`;
}