import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { sendToN8n } from "@/lib/n8n";

/*
 * =========================================================
 * CLASS AGE RULES
 * =========================================================
 */

const CLASS_AGE_RULES: Record<
  string,
  { min: number; max: number }
> = {
  "Play Group": { min: 3, max: 5 },
  "K.G.1": { min: 4, max: 6 },
  "K.G.2": { min: 5, max: 7 },
  "Class 1": { min: 5, max: 8 },
  "Class 2": { min: 6, max: 9 },
  "Class 3": { min: 7, max: 10 },
  "Class 4": { min: 8, max: 11 },
  "Class 5": { min: 9, max: 12 },
  "Class 6": { min: 10, max: 13 },
  "Class 7": { min: 11, max: 14 },
  "Class 8": { min: 12, max: 15 },
  "Class 9": { min: 13, max: 16 },
  "Class 10": { min: 14, max: 17 },
};

/*
 * =========================================================
 * ALLOWED VALUES
 * =========================================================
 */

const ALLOWED_GENDERS = [
  "Male",
  "Female",
];

const ALLOWED_BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

/*
 * =========================================================
 * REGEX VALIDATION
 * =========================================================
 */

const NAME_REGEX =
  /^[A-Za-zÀ-ÿ\s.'-]+$/;

const CNIC_REGEX =
  /^\d{5}-\d{7}-\d{1}$/;

const MOBILE_REGEX =
  /^(03\d{9}|\+923\d{9})$/;

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const B_FORM_REGEX =
  /^[A-Za-z0-9-]{5,30}$/;

/*
 * =========================================================
 * CLEAN TEXT
 * =========================================================
 */

function cleanText(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .replace(/\s+/g, " ");
}

/*
 * =========================================================
 * SAFE DATE PARSER
 *
 * IMPORTANT:
 * Do NOT use toISOString() here.
 * We validate the YYYY-MM-DD components directly.
 * =========================================================
 */

function parseDateOfBirth(
  value: string
): Date | null {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(
      value
    );

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return null;
  }

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  /*
   * Create the date using local date components.
   */
  const date = new Date(
    year,
    month - 1,
    day
  );

  /*
   * Verify that JavaScript did not roll
   * the date into another day/month.
   */
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/*
 * =========================================================
 * CALCULATE AGE
 * =========================================================
 */

function calculateAge(
  dateOfBirth: Date,
  today: Date
): number {
  let age =
    today.getFullYear() -
    dateOfBirth.getFullYear();

  const monthDifference =
    today.getMonth() -
    dateOfBirth.getMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getDate() <
        dateOfBirth.getDate()
    )
  ) {
    age--;
  }

  return age;
}

/*
 * =========================================================
 * ERROR RESPONSES
 * =========================================================
 */

function validationError(
  message: string
) {
  return NextResponse.json(
    {
      success: false,
      errorType: "validation",
      error: message,
    },
    {
      status: 400,
    }
  );
}

function serverError(
  message: string
) {
  return NextResponse.json(
    {
      success: false,
      errorType: "server",
      error: message,
    },
    {
      status: 500,
    }
  );
}

/*
 * =========================================================
 * POST
 * =========================================================
 */

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json();

    /*
     * =======================================================
     * CLEAN INPUTS
     * =======================================================
     */

    const studentName =
      cleanText(body.student_name);

    const classAppliedFor =
      cleanText(
        body.class_applied_for
      );

    const dateOfBirth =
      cleanText(
        body.date_of_birth
      );

    const gender =
      cleanText(body.gender);

    const bFormCrc =
      cleanText(body.b_form_crc);

    const bloodGroup =
      cleanText(body.blood_group);

    const fatherName =
      cleanText(body.father_name);

    const motherName =
      cleanText(body.mother_name);

    const fatherOccupation =
      cleanText(
        body.father_occupation
      );

    const fatherCnic =
      cleanText(body.father_cnic);

    const mobileNumber =
      cleanText(body.mobile_number);

    const email =
      cleanText(body.email);

    const presentAddress =
      cleanText(
        body.present_address
      );

    const permanentAddress =
      cleanText(
        body.permanent_address
      );

    const previousSchool =
      cleanText(
        body.previous_school
      );

    const lastClass =
      cleanText(body.last_class);

    const medium =
      cleanText(body.medium);

    const leavingYear =
      cleanText(
        body.leaving_year
      );

    const chronicIllness =
      cleanText(
        body.chronic_illness
      );

    const allergies =
      cleanText(body.allergies);

    const specialCareNotes =
      cleanText(
        body.special_care_notes
      );

    /*
     * =======================================================
     * REQUIRED FIELDS
     * =======================================================
     */

    if (!studentName) {
      return validationError(
        "Please enter the student's full name."
      );
    }

    if (!classAppliedFor) {
      return validationError(
        "Please select the class you are applying for."
      );
    }

    if (!dateOfBirth) {
      return validationError(
        "Please enter the student's date of birth."
      );
    }

    if (!gender) {
      return validationError(
        "Please select the student's gender."
      );
    }

    if (!fatherName) {
      return validationError(
        "Please enter the father or guardian's name."
      );
    }

    if (!mobileNumber) {
      return validationError(
        "Please enter a parent or guardian mobile number."
      );
    }

    /*
     * =======================================================
     * CLASS VALIDATION
     * =======================================================
     */

    const ageRule =
      CLASS_AGE_RULES[
        classAppliedFor
      ];

    if (!ageRule) {
      return validationError(
        "The selected class is not available. Please select a valid class."
      );
    }

    /*
     * =======================================================
     * STUDENT NAME
     * =======================================================
     */

    if (
      studentName.length < 2 ||
      studentName.length > 100
    ) {
      return validationError(
        "Student name must contain between 2 and 100 characters."
      );
    }

    if (
      !NAME_REGEX.test(studentName)
    ) {
      return validationError(
        "Student name can contain letters, spaces, apostrophes, dots, and hyphens only."
      );
    }

    /*
     * =======================================================
     * FATHER / GUARDIAN NAME
     * =======================================================
     */

    if (
      fatherName.length < 2 ||
      fatherName.length > 100
    ) {
      return validationError(
        "Father or guardian name must contain between 2 and 100 characters."
      );
    }

    if (
      !NAME_REGEX.test(fatherName)
    ) {
      return validationError(
        "Father or guardian name contains invalid characters."
      );
    }

    /*
     * =======================================================
     * MOTHER NAME
     * =======================================================
     */

    if (motherName) {
      if (
        motherName.length < 2 ||
        motherName.length > 100
      ) {
        return validationError(
          "Mother name must contain between 2 and 100 characters."
        );
      }

      if (
        !NAME_REGEX.test(motherName)
      ) {
        return validationError(
          "Mother name contains invalid characters."
        );
      }
    }

    /*
     * =======================================================
     * GENDER
     * =======================================================
     */

    if (
      !ALLOWED_GENDERS.includes(
        gender
      )
    ) {
      return validationError(
        "Please select either Male or Female."
      );
    }

    /*
     * =======================================================
     * DATE OF BIRTH
     *
     * This is the important fix.
     * =======================================================
     */

    const dob =
      parseDateOfBirth(
        dateOfBirth
      );

    if (!dob) {
      return validationError(
        "Please enter a valid date of birth."
      );
    }

    /*
     * =======================================================
     * TODAY
     * =======================================================
     */

    const today =
      new Date();

    /*
     * Remove time from today's date
     * for a clean date comparison.
     */

    const todayOnly =
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );

    /*
     * =======================================================
     * FUTURE DOB CHECK
     * =======================================================
     */

    if (dob > todayOnly) {
      return validationError(
        "Date of birth cannot be in the future."
      );
    }

    /*
     * =======================================================
     * OLDEST SUPPORTED AGE
     *
     * Prevent obviously invalid dates.
     * =======================================================
     */

    const oldestAllowedDate =
      new Date(
        todayOnly.getFullYear() - 25,
        todayOnly.getMonth(),
        todayOnly.getDate()
      );

    if (
      dob < oldestAllowedDate
    ) {
      return validationError(
        "The entered date of birth is outside the supported admission age range."
      );
    }

    /*
     * =======================================================
     * AGE / CLASS CHECK
     * =======================================================
     */

    const calculatedAge =
      calculateAge(
        dob,
        todayOnly
      );

    if (
      calculatedAge <
        ageRule.min ||
      calculatedAge >
        ageRule.max
    ) {
      return validationError(
        `${classAppliedFor} applicants should be approximately ${ageRule.min}–${ageRule.max} years old. The entered date of birth makes the applicant ${calculatedAge} years old. Please check the class or date of birth.`
      );
    }

    /*
     * =======================================================
     * B-FORM / CRC
     * =======================================================
     */

    if (
      bFormCrc &&
      !B_FORM_REGEX.test(
        bFormCrc
      )
    ) {
      return validationError(
        "Please enter a valid B-Form / CRC number, or leave this field empty if you do not have it."
      );
    }

    /*
     * =======================================================
     * BLOOD GROUP
     * =======================================================
     */

    if (
      bloodGroup &&
      !ALLOWED_BLOOD_GROUPS.includes(
        bloodGroup
      )
    ) {
      return validationError(
        "Please select a valid blood group."
      );
    }

    /*
     * =======================================================
     * CNIC
     * =======================================================
     */

    if (
      fatherCnic &&
      !CNIC_REGEX.test(
        fatherCnic
      )
    ) {
      return validationError(
        "Please enter the CNIC in this format: 12345-1234567-1."
      );
    }

    /*
     * =======================================================
     * MOBILE
     * =======================================================
     */

    if (
      !MOBILE_REGEX.test(
        mobileNumber
      )
    ) {
      return validationError(
        "Please enter a valid Pakistani mobile number, for example 03001234567."
      );
    }

    /*
     * =======================================================
     * EMAIL
     * =======================================================
     */

    if (
      email &&
      !EMAIL_REGEX.test(email)
    ) {
      return validationError(
        "Please enter a valid email address, for example parent@example.com."
      );
    }

    /*
     * =======================================================
     * ADDRESS
     * =======================================================
     */

    if (
      presentAddress &&
      (
        presentAddress.length < 5 ||
        presentAddress.length > 500
      )
    ) {
      return validationError(
        "Present address must contain between 5 and 500 characters."
      );
    }

    if (
      permanentAddress &&
      (
        permanentAddress.length < 5 ||
        permanentAddress.length > 500
      )
    ) {
      return validationError(
        "Permanent address must contain between 5 and 500 characters."
      );
    }

    /*
     * =======================================================
     * PREVIOUS SCHOOL
     * =======================================================
     */

    const classNumberMatch =
      classAppliedFor.match(
        /\d+/
      );

    const classNumber =
      classNumberMatch
        ? Number(
            classNumberMatch[0]
          )
        : 0;

    if (classNumber >= 2) {
      if (!previousSchool) {
        return validationError(
          `Previous school information is required when applying for ${classAppliedFor}.`
        );
      }

      if (!lastClass) {
        return validationError(
          `Please enter the last class attended when applying for ${classAppliedFor}.`
        );
      }
    }

    if (
      previousSchool &&
      (
        previousSchool.length < 2 ||
        previousSchool.length > 200
      )
    ) {
      return validationError(
        "Please enter a valid previous school name."
      );
    }

    if (
      lastClass &&
      lastClass.length > 50
    ) {
      return validationError(
        "Last class information is too long."
      );
    }

    if (
      medium &&
      medium.length > 50
    ) {
      return validationError(
        "Medium information is too long."
      );
    }

    /*
     * =======================================================
     * LEAVING YEAR
     * =======================================================
     */

    if (leavingYear) {
      const year =
        Number(leavingYear);

      const currentYear =
        todayOnly.getFullYear();

      if (
        !Number.isInteger(year) ||
        year < 1900 ||
        year > currentYear
      ) {
        return validationError(
          `Please enter a valid previous school leaving year between 1900 and ${currentYear}.`
        );
      }
    }

    /*
     * =======================================================
     * TEXT LENGTH SECURITY
     * =======================================================
     */

    const textFields = [
      {
        name: "Father occupation",
        value: fatherOccupation,
        max: 150,
      },
      {
        name: "Chronic illness",
        value: chronicIllness,
        max: 500,
      },
      {
        name: "Allergies",
        value: allergies,
        max: 500,
      },
      {
        name: "Special care notes",
        value: specialCareNotes,
        max: 1000,
      },
    ];

    for (const field of textFields) {
      if (
        field.value.length >
        field.max
      ) {
        return validationError(
          `${field.name} is too long. Please shorten it and try again.`
        );
      }
    }

    /*
     * =======================================================
     * DUPLICATE APPLICATION CHECK
     * =======================================================
     */

    const {
      data: duplicateApplication,
      error:
        duplicateCheckError,
    } =
      await supabaseServer
        .from(
          "admission_applications"
        )
        .select(
          "id, student_name, class_applied_for"
        )
        .eq(
          "student_name",
          studentName
        )
        .eq(
          "date_of_birth",
          dateOfBirth
        )
        .eq(
          "class_applied_for",
          classAppliedFor
        )
        .limit(1)
        .maybeSingle();

    if (duplicateCheckError) {
      console.error(
        "Duplicate application check failed:",
        duplicateCheckError
      );

      return serverError(
        "We could not verify the application right now. Please try again in a few moments."
      );
    }

    if (duplicateApplication) {
      return validationError(
        `An admission application for ${studentName} already exists for ${classAppliedFor}. Please do not submit the same application again.`
      );
    }

    /*
     * =======================================================
     * SAVE APPLICATION
     * =======================================================
     */

    const {
      data,
      error,
    } =
      await supabaseServer
        .from(
          "admission_applications"
        )
        .insert({
          application_no:
            body.application_no ||
            null,

          registration_date:
            body.registration_date ||
            null,

          class_applied_for:
            classAppliedFor,

          student_name:
            studentName,

          father_name:
            fatherName || null,

          mother_name:
            motherName || null,

          date_of_birth:
            dateOfBirth,

          gender:
            gender,

          b_form_no:
            bFormCrc || null,

          blood_group:
            bloodGroup || null,

          age:
            String(
              calculatedAge
            ),

          father_occupation:
            fatherOccupation ||
            null,

          father_cnic:
            fatherCnic || null,

          father_mobile:
            mobileNumber || null,

          parent_email:
            email || null,

          present_address:
            presentAddress || null,

          permanent_address:
            permanentAddress || null,

          previous_school:
            previousSchool || null,

          previous_class:
            lastClass || null,

          previous_medium:
            medium || null,

          leaving_year:
            leavingYear || null,

          chronic_illness:
            chronicIllness || null,

          allergies:
            allergies || null,

          special_care:
            specialCareNotes ||
            null,

          admission_status:
            "Pending",
        })
        .select()
        .single();

    if (error) {
      console.error(
        "Supabase admission error:",
        error
      );

      return serverError(
        "We could not save your application right now. Please try again in a few moments."
      );
    }

    /*
     * =======================================================
     * SEND TO N8N
     * =======================================================
     *
     * n8n failure does NOT fail the admission.
     * =======================================================
     */

    try {
      await sendToN8n({
        event: "new_admission",

        application_id:
          data.id,

        student_name:
          data.student_name,

        class_applied_for:
          data.class_applied_for,

        parent_name:
          data.father_name,

        // Include the saved parent email so n8n can resolve the recipient.
        parent_email:
          data.parent_email || null,
        email:
          data.parent_email || null,
      });
    } catch (error) {
      console.error(
        "n8n admission notification failed:",
        error
      );
    }

    /*
     * =======================================================
     * SUCCESS
     * =======================================================
     */

    return NextResponse.json(
      {
        success: true,
        message:
          "Admission application submitted successfully.",
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "Admission API unexpected error:",
      error
    );

    return serverError(
      "We could not process your application right now. Please try again in a few moments."
    );
  }
}