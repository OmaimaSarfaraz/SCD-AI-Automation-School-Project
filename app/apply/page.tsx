"use client";

import { useState, type FormEvent } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";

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

/**
 * Safely calculate age from an HTML date input value.
 *
 * HTML <input type="date"> normally returns:
 * YYYY-MM-DD
 *
 * We deliberately avoid new Date("YYYY-MM-DD")
 * because browser/timezone parsing can cause unexpected results.
 */
function calculateAge(
  dateOfBirth: string
): number | null {
  if (!dateOfBirth) {
    return null;
  }

  const match =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(
      dateOfBirth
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
    year < 1900 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  // Create the DOB using local date components.
  const dob = new Date(
    year,
    month - 1,
    day
  );

  // Make sure the date really exists.
  // For example, 2020-02-31 must be rejected.
  if (
    dob.getFullYear() !== year ||
    dob.getMonth() !== month - 1 ||
    dob.getDate() !== day
  ) {
    return null;
  }

  const today = new Date();

  // Future DOB is invalid.
  if (dob > today) {
    return null;
  }

  let age =
    today.getFullYear() - year;

  const birthdayMonth =
    month - 1;

  const birthdayHasPassed =
    today.getMonth() >
      birthdayMonth ||
    (
      today.getMonth() ===
        birthdayMonth &&
      today.getDate() >= day
    );

  if (!birthdayHasPassed) {
    age--;
  }

  if (age < 0) {
    return null;
  }

  return age;
}

/**
 * Get today's date in the format required by
 * <input type="date">.
 *
 * We use local date instead of toISOString()
 * so timezone differences cannot move the date
 * backward or forward.
 */
function getTodayDate(): string {
  const today = new Date();

  return `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(
    today.getDate()
  ).padStart(2, "0")}`;
}

export default function ApplyPage() {
  const [submitted, setSubmitted] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [selectedClass, setSelectedClass] =
    useState("");

  const [dateOfBirth, setDateOfBirth] =
    useState("");

  /*
   * ---------------------------------------------------------
   * DOB / AGE
   * ---------------------------------------------------------
   */

  const calculatedAge =
    calculateAge(dateOfBirth);

  const ageRule =
    CLASS_AGE_RULES[selectedClass];

  const ageIsValid =
    calculatedAge !== null &&
    ageRule !== undefined &&
    calculatedAge >= ageRule.min &&
    calculatedAge <= ageRule.max;

  const today = getTodayDate();

  /*
   * ---------------------------------------------------------
   * SUBMIT
   * ---------------------------------------------------------
   */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setErrorMessage("");

    const form =
      event.currentTarget;

    const formData =
      new FormData(form);

    /*
     * -------------------------------------------------------
     * GET FORM VALUES
     * -------------------------------------------------------
     */

    const studentName =
      String(
        formData.get("student_name") || ""
      ).trim();

    const fatherName =
      String(
        formData.get("father_name") || ""
      ).trim();

    const mobileNumber =
      String(
        formData.get("mobile_number") || ""
      ).trim();

    /*
     * IMPORTANT:
     * Use React state for DOB because the date input
     * is controlled by dateOfBirth.
     */
    const submittedDateOfBirth =
      dateOfBirth.trim();

    /*
     * -------------------------------------------------------
     * FRONTEND VALIDATION
     * -------------------------------------------------------
     */

    if (!studentName) {
      setErrorMessage(
        "Please enter the student's full name."
      );

      setLoading(false);
      return;
    }

    if (!selectedClass) {
      setErrorMessage(
        "Please select the class you are applying for."
      );

      setLoading(false);
      return;
    }

    if (!submittedDateOfBirth) {
      setErrorMessage(
        "Please enter the student's date of birth."
      );

      setLoading(false);
      return;
    }

    /*
     * Validate the actual DOB value.
     */
    const submittedAge =
      calculateAge(
        submittedDateOfBirth
      );

    if (submittedAge === null) {
      setErrorMessage(
        "Please enter a valid date of birth."
      );

      setLoading(false);
      return;
    }

    /*
     * Class age validation.
     */
    const submittedAgeRule =
      CLASS_AGE_RULES[selectedClass];

    if (!submittedAgeRule) {
      setErrorMessage(
        "Please select a valid class."
      );

      setLoading(false);
      return;
    }

    const submittedAgeIsValid =
      submittedAge >=
        submittedAgeRule.min &&
      submittedAge <=
        submittedAgeRule.max;

    if (!submittedAgeIsValid) {
      setErrorMessage(
        `${selectedClass} applicants should be approximately ${submittedAgeRule.min}–${submittedAgeRule.max} years old. The entered date of birth makes the applicant ${submittedAge} years old. Please check the class or date of birth.`
      );

      setLoading(false);
      return;
    }

    if (!fatherName) {
      setErrorMessage(
        "Please enter the father or guardian's name."
      );

      setLoading(false);
      return;
    }

    if (!mobileNumber) {
      setErrorMessage(
        "Please enter a parent or guardian mobile number."
      );

      setLoading(false);
      return;
    }

    /*
     * ---------------------------------------------------------
     * COLLECT APPLICATION DATA
     * ---------------------------------------------------------
     *
     * DOB intentionally comes directly from dateOfBirth.
     */

    const applicationData = {
      student_name:
        formData.get("student_name"),

      class_applied_for:
        selectedClass,

      date_of_birth:
        submittedDateOfBirth,

      gender:
        formData.get("gender"),

      b_form_crc:
        formData.get("b_form_crc"),

      blood_group:
        formData.get("blood_group"),

      father_name:
        formData.get("father_name"),

      mother_name:
        formData.get("mother_name"),

      father_occupation:
        formData.get("father_occupation"),

      father_cnic:
        formData.get("father_cnic"),

      mobile_number:
        formData.get("mobile_number"),

      email:
        formData.get("email"),

      present_address:
        formData.get("present_address"),

      permanent_address:
        formData.get("permanent_address"),

      previous_school:
        formData.get("previous_school"),

      last_class:
        formData.get("last_class"),

      medium:
        formData.get("medium"),

      leaving_year:
        formData.get("leaving_year"),

      chronic_illness:
        formData.get("chronic_illness"),

      allergies:
        formData.get("allergies"),

      special_care_notes:
        formData.get(
          "special_care_notes"
        ),
    };

    /*
     * ---------------------------------------------------------
     * SUBMIT TO API
     * ---------------------------------------------------------
     */

    try {
      const response =
        await fetch(
          "/api/admissions",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(
              applicationData
            ),
          }
        );

      let result: {
        error?: string;
        message?: string;
      } = {};

      try {
        result =
          await response.json();
      } catch {
        result = {};
      }

      /*
       * -------------------------------------------------------
       * SERVER VALIDATION ERROR
       * -------------------------------------------------------
       */

      if (!response.ok) {
        setErrorMessage(
          result.error ||
            result.message ||
            "We could not submit the application. Please check your information and try again."
        );

        return;
      }

      /*
       * -------------------------------------------------------
       * SUCCESS
       * -------------------------------------------------------
       */

      setSubmitted(true);

      form.reset();

      setSelectedClass("");
      setDateOfBirth("");
      setErrorMessage("");
    } catch (error) {
      console.error(
        "Admission submission error:",
        error
      );

      setErrorMessage(
        "We could not connect to the school admission system. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * ---------------------------------------------------------
   * SUCCESS SCREEN
   * ---------------------------------------------------------
   */

  if (submitted) {
    return (
      <main className="min-h-screen bg-slate-50">
        <Navbar />

        <PageHeader
          title="Apply Online"
          description="Submit an online admission application for the 2026–27 academic session."
        />

        <section className="px-6 py-16">
          <div className="mx-auto max-w-5xl">
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
                ✓
              </div>

              <h2 className="mt-6 text-3xl font-bold text-gray-900">
                Application Submitted
              </h2>

              <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-600">
                Your admission application has
                been submitted successfully.
                The application has been saved
                for review by the school.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setErrorMessage("");
                }}
                className="mt-7 rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Submit Another Application
              </button>

            </div>
          </div>
        </section>

        <Footer />
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * MAIN FORM
   * ---------------------------------------------------------
   */

  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <PageHeader
        title="Apply Online"
        description="Submit an online admission application for the 2026–27 academic session."
      />

      <section className="px-6 py-16">
        <div className="mx-auto max-w-5xl">

          <form
            onSubmit={handleSubmit}
            className="space-y-8"
          >

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
              >
                <div className="flex gap-3">

                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold text-red-700">
                    !
                  </div>

                  <div>
                    <p className="font-semibold">
                      Please check your information
                    </p>

                    <p className="mt-1 text-sm leading-6">
                      {errorMessage}
                    </p>
                  </div>

                </div>
              </div>
            )}

            {/* =================================================
                STUDENT INFORMATION
            ================================================= */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-gray-900">
                Student Information
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                {/* STUDENT NAME */}

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Student Name *
                  </label>

                  <input
                    name="student_name"
                    type="text"
                    required
                    maxLength={100}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                {/* CLASS */}

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Class Applied For *
                  </label>

                  <select
                    name="class_applied_for"
                    required
                    value={selectedClass}
                    onChange={(event) => {
                      setSelectedClass(
                        event.target.value
                      );
                      setErrorMessage("");
                    }}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  >
                    <option value="">
                      Select Class
                    </option>

                    <option value="Play Group">
                      Play Group
                    </option>

                    <option value="K.G.1">
                      K.G.1
                    </option>

                    <option value="K.G.2">
                      K.G.2
                    </option>

                    <option value="Class 1">
                      Class 1
                    </option>

                    <option value="Class 2">
                      Class 2
                    </option>

                    <option value="Class 3">
                      Class 3
                    </option>

                    <option value="Class 4">
                      Class 4
                    </option>

                    <option value="Class 5">
                      Class 5
                    </option>

                    <option value="Class 6">
                      Class 6
                    </option>

                    <option value="Class 7">
                      Class 7
                    </option>

                    <option value="Class 8">
                      Class 8
                    </option>

                    <option value="Class 9">
                      Class 9
                    </option>

                    <option value="Class 10">
                      Class 10
                    </option>
                  </select>
                </div>

                {/* DATE OF BIRTH */}

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Date of Birth *
                  </label>

                  <input
                    name="date_of_birth"
                    type="date"
                    required
                    value={dateOfBirth}
                    max={today}
                    onChange={(event) => {
                      setDateOfBirth(
                        event.target.value
                      );
                      setErrorMessage("");
                    }}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />

                  {calculatedAge !== null &&
                    selectedClass &&
                    ageRule && (
                      <div
                        className={`mt-2 rounded-lg p-3 text-sm ${
                          ageIsValid
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {ageIsValid ? (
                          <>
                            ✓ Calculated age:{" "}
                            <strong>
                              {calculatedAge} years
                            </strong>
                          </>
                        ) : (
                          <>
                            ✕ Calculated age:{" "}
                            <strong>
                              {calculatedAge} years
                            </strong>

                            <br />

                            {selectedClass} applicants
                            should be approximately{" "}
                            {ageRule.min}–
                            {ageRule.max} years old.
                          </>
                        )}
                      </div>
                    )}
                </div>

                {/* GENDER */}

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Gender *
                  </label>

                  <select
                    name="gender"
                    required
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  >
                    <option value="">
                      Select Gender
                    </option>

                    <option value="Male">
                      Male
                    </option>

                    <option value="Female">
                      Female
                    </option>
                  </select>
                </div>

                {/* B-FORM */}

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    B-Form No.
                  </label>

                  <input
                    name="b_form_crc"
                    type="text"
                    maxLength={30}
                    placeholder="Optional"
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                {/* BLOOD GROUP */}

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Blood Group
                  </label>

                  <select
                    name="blood_group"
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  >
                    <option value="">
                      Select Blood Group
                    </option>

                    <option value="A+">
                      A+
                    </option>

                    <option value="A-">
                      A-
                    </option>

                    <option value="B+">
                      B+
                    </option>

                    <option value="B-">
                      B-
                    </option>

                    <option value="AB+">
                      AB+
                    </option>

                    <option value="AB-">
                      AB-
                    </option>

                    <option value="O+">
                      O+
                    </option>

                    <option value="O-">
                      O-
                    </option>
                  </select>
                </div>

              </div>
            </div>

            {/* =================================================
                PARENT INFORMATION
            ================================================= */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-gray-900">
                Parent / Guardian Information
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Father Name *
                  </label>

                  <input
                    name="father_name"
                    type="text"
                    required
                    maxLength={100}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Mother Name
                  </label>

                  <input
                    name="mother_name"
                    type="text"
                    maxLength={100}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Father Occupation
                  </label>

                  <input
                    name="father_occupation"
                    type="text"
                    maxLength={150}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Father / Guardian CNIC
                  </label>

                  <input
                    name="father_cnic"
                    type="text"
                    placeholder="12345-1234567-1"
                    maxLength={15}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Mobile Number *
                  </label>

                  <input
                    name="mobile_number"
                    type="tel"
                    required
                    placeholder="03001234567"
                    maxLength={13}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Email
                  </label>

                  <input
                    name="email"
                    type="email"
                    maxLength={150}
                    placeholder="parent@example.com"
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

              </div>
            </div>

            {/* =================================================
                ADDRESS
            ================================================= */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-gray-900">
                Address Information
              </h2>

              <div className="mt-6">

                <label className="text-sm font-medium text-gray-700">
                  Present Address
                </label>

                <textarea
                  name="present_address"
                  rows={4}
                  maxLength={500}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                />

              </div>

              <div className="mt-5">

                <label className="text-sm font-medium text-gray-700">
                  Permanent Address
                </label>

                <textarea
                  name="permanent_address"
                  rows={4}
                  maxLength={500}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                />

              </div>

            </div>

            {/* =================================================
                PREVIOUS SCHOOL
            ================================================= */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-gray-900">
                Previous School Information
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Previous School
                  </label>

                  <input
                    name="previous_school"
                    type="text"
                    maxLength={200}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Last Class
                  </label>

                  <input
                    name="last_class"
                    type="text"
                    maxLength={50}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Medium
                  </label>

                  <input
                    name="medium"
                    type="text"
                    maxLength={50}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Leaving Year
                  </label>

                  <input
                    name="leaving_year"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear()}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

              </div>
            </div>

            {/* =================================================
                HEALTH
            ================================================= */}

            <div className="rounded-2xl bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-gray-900">
                Health Information
              </h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Chronic Illness
                  </label>

                  <input
                    name="chronic_illness"
                    type="text"
                    maxLength={500}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Allergies
                  </label>

                  <input
                    name="allergies"
                    type="text"
                    maxLength={500}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />
                </div>

                <div className="md:col-span-2">

                  <label className="text-sm font-medium text-gray-700">
                    Emergency / Special Care Notes
                  </label>

                  <textarea
                    name="special_care_notes"
                    rows={4}
                    maxLength={1000}
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
                  />

                </div>

              </div>
            </div>

            {/* =================================================
                DECLARATION
            ================================================= */}

            <div className="rounded-2xl bg-blue-50 p-6">

              <p className="text-sm leading-6 text-blue-900">
                By submitting this application,
                the parent or guardian confirms
                that the information provided is
                accurate.
              </p>

            </div>

            {/* =================================================
                SUBMIT
            ================================================= */}

            <div className="text-center">

              <button
                type="submit"
                disabled={
                  loading ||
                  (
                    !!selectedClass &&
                    calculatedAge !== null &&
                    !ageIsValid
                  )
                }
                className="rounded-lg bg-blue-700 px-8 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Submitting..."
                  : "Submit Application"}
              </button>

            </div>

          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
}