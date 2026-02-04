import React, { useState, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { FaCloudUploadAlt, FaTrash } from "react-icons/fa";
import { registerUser } from "../api/auth";

export default function RegisterPage({ role: propRole }) {
  const navigate = useNavigate();
  const location = useLocation();

  const queryRole = useMemo(() => {
    try {
      return new URLSearchParams(location.search).get("role");
    } catch {
      return null;
    }
  }, [location.search]);

  const role = propRole || location.state?.role || queryRole || "tutor";

  /* ================= TUTOR STATES ================= */
  const [tFirstName, setTFirstName] = useState("");
  const [tLastName, setTLastName] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tPassword, setTPassword] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [pEmail, setPEmail] = useState("");
  const [pPhone, setPPhone] = useState("");
  const [pAddress, setPAddress] = useState("");


  const [tTeachingLevel, setTTeachingLevel] = useState("");

  // High school subjects
  const [schoolSubjects, setSchoolSubjects] = useState([]);

  // College subjects (custom)
  const [collegeSubjectInput, setCollegeSubjectInput] = useState("");
  const [collegeSubjects, setCollegeSubjects] = useState([]);

  // College departments
  const [collegeDepartmentInput, setCollegeDepartmentInput] = useState("");
  const [collegeDepartments, setCollegeDepartments] = useState([]);

  const [educationLevel, setEducationLevel] = useState("");
  const [educationFile, setEducationFile] = useState(null);

  const [experienceYears, setExperienceYears] = useState("");
  const [resumeFile, setResumeFile] = useState(null);

  const [tShowPassword, setTShowPassword] = useState(false);
  const [tLoading, setTLoading] = useState(false);
  const [tError, setTError] = useState(null);
  const [tSuccess, setTSuccess] = useState(false);

  /* ================= STUDENT + PARENT STATES ================= */
  const [sFirstName, setSFirstName] = useState("");
  const [sLastName, setSLastName] = useState("");
  const [sEmail, setSEmail] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [grade, setGrade] = useState("");
  const [stream, setStream] = useState("");
  const [preferredSubjects, setPreferredSubjects] = useState("");

  const [linkParent, setLinkParent] = useState(false);
  const [parentEmail, setParentEmail] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [parentAddress, setParentAddress] = useState("");

  const [sShowPassword, setSShowPassword] = useState(false);
  const [sLoading, setSLoading] = useState(false);
  const [sError, setSError] = useState(null);
  const [sSuccess, setSSuccess] = useState(false);

  /* ================= HELPERS ================= */
  const toggleSchoolSubject = (subject) => {
    setSchoolSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  const addCollegeSubject = () => {
    if (
      collegeSubjectInput.trim() &&
      !collegeSubjects.includes(collegeSubjectInput.trim())
    ) {
      setCollegeSubjects([...collegeSubjects, collegeSubjectInput.trim()]);
      setCollegeSubjectInput("");
    }
  };

  const removeCollegeSubject = (subject) => {
    setCollegeSubjects(collegeSubjects.filter((s) => s !== subject));
  };

  const addCollegeDepartment = () => {
    if (
      collegeDepartmentInput.trim() &&
      !collegeDepartments.includes(collegeDepartmentInput.trim())
    ) {
      setCollegeDepartments([...collegeDepartments, collegeDepartmentInput.trim()]);
      setCollegeDepartmentInput("");
    }
  };

  const removeCollegeDepartment = (department) => {
    setCollegeDepartments(collegeDepartments.filter((d) => d !== department));
  };

  /* ================= SUBMIT HANDLERS ================= */
  const handleTutorSubmit = async (e) => {
    e.preventDefault();
    setTLoading(true);
    setTError(null);

    try {
      // Prepare data for registration
      const registrationData = {
        role: "tutor",
        first_name: tFirstName,
        last_name: tLastName,
        email: tEmail,
        phone: tPhone,
        password: tPassword,
        teaching_level: tTeachingLevel,
        school_subjects: schoolSubjects.join(","),
        college_subjects: collegeSubjects.join(","),
        college_departments: collegeDepartments.join(","),
        education_level: educationLevel,
        experience_years: experienceYears
      };

      // Handle file uploads separately if needed
      const formData = new FormData();
      Object.keys(registrationData).forEach(key => {
        formData.append(key, registrationData[key]);
      });

      if (educationFile) formData.append("education_certificate", educationFile);
      if (resumeFile) formData.append("resume", resumeFile);

      console.log('Sending tutor registration data:', registrationData);
      const res = await registerUser(formData);
      if (res?.error) throw new Error(res.error);

      setTSuccess(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setTError(err.message || "Registration failed");
    } finally {
      setTLoading(false);
    }
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setSLoading(true);
    setSError(null);

    try {
      const payload = {
        role: "student",
        first_name: sFirstName,
        last_name: sLastName,
        email: sEmail,
        phone: sPhone,
        password: sPassword,
        grade,
        stream,
        preferred_subjects: preferredSubjects,
        parent_email: pEmail,
        parent_phone: pPhone,
        parent_address: pAddress,
      };

      const res = await registerUser(payload);
      if (res?.error) throw new Error(res.error);

      setSSuccess(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setSError(err.message || "Registration failed");
    } finally {
      setSLoading(false);
    }
  };

  /* ================= STYLES ================= */
  const inputBase =
    "w-full px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#49BBBD]";
  const selectBase = inputBase + " bg-white";
  const btnBase =
    "bg-[#49BBBD] text-white px-8 py-3 rounded-full hover:opacity-90 transition";

  /* ================= UI ================= */
  return (
    <div className="min-h-screen flex justify-center items-center bg-white px-4">
      <div className="w-full max-w-4xl border rounded-xl p-10 shadow-md">
        <h2 className="text-center text-xl font-semibold mb-8 text-[#49BBBD]">
          Register as {role === "tutor" ? "Tutor" : "Student"}
        </h2>

        {/* ================= TUTOR FORM ================= */}
        {role === "tutor" && (
          <form onSubmit={handleTutorSubmit} className="space-y-6">
            {tError && <p className="text-red-500">{tError}</p>}
            {tSuccess && <p className="text-green-600">Registered successfully!</p>}

            {/* BASIC INFO */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input className={inputBase} placeholder="First Name" onChange={e=>setTFirstName(e.target.value)} required />
              <input className={inputBase} placeholder="Last Name" onChange={e=>setTLastName(e.target.value)} required />
              <input className={inputBase} type="email" placeholder="Email" onChange={e=>setTEmail(e.target.value)} required />
              <input className={inputBase} placeholder="Phone" onChange={e=>setTPhone(e.target.value)} />

              <div className="relative">
                <input
                  type={tShowPassword ? "text" : "password"}
                  className={inputBase}
                  placeholder="Password"
                  onChange={e=>setTPassword(e.target.value)}
                  required
                />
                <button type="button" onClick={()=>setTShowPassword(!tShowPassword)} className="absolute right-4 top-3">
                  {tShowPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>

              <select
                className={selectBase}
                value={tTeachingLevel}
                onChange={(e) => setTTeachingLevel(e.target.value)}
                required
              >
                <option value="">Teaching Level</option>
                <option value="highschool">High School</option>
                <option value="college">College</option>
                <option value="both">Both</option>
              </select>
            </div>

            {/* HIGH SCHOOL SUBJECTS */}
            {(tTeachingLevel === "highschool" || tTeachingLevel === "both") && (
              <div>
                <p className="font-medium text-[#49BBBD] mb-2">High School Subjects</p>
                <div className="flex flex-col gap-2">
                  {["Math", "Physics", "Chemistry", "Biology", "English"].map((sub) => (
                    <label key={sub} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={schoolSubjects.includes(sub)}
                        onChange={() => toggleSchoolSubject(sub)}
                      />
                      {sub}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* COLLEGE SUBJECTS – CUSTOM INPUT */}
            {(tTeachingLevel === "college" || tTeachingLevel === "both") && (
              <div>
                <p className="font-medium text-[#49BBBD] mb-2">College Subjects</p>

                <div className="flex gap-2">
                  <input
                    className={inputBase}
                    placeholder="Enter subject name"
                    value={collegeSubjectInput}
                    onChange={(e) => setCollegeSubjectInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={addCollegeSubject}
                    className="px-4 rounded-full bg-[#49BBBD] text-white"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  {collegeSubjects.map((sub) => (
                    <div
                      key={sub}
                      className="flex items-center justify-between border px-4 py-2 rounded-lg"
                    >
                      <span>{sub}</span>
                      <button type="button" onClick={() => removeCollegeSubject(sub)}>
                        <FaTrash className="text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>

                <p className="font-medium text-[#49BBBD] mb-2 mt-6">College Departments</p>

                <div className="flex gap-2">
                  <input
                    className={inputBase}
                    placeholder="Enter department name"
                    value={collegeDepartmentInput}
                    onChange={(e) => setCollegeDepartmentInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={addCollegeDepartment}
                    className="px-4 rounded-full bg-[#49BBBD] text-white"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  {collegeDepartments.map((dept) => (
                    <div
                      key={dept}
                      className="flex items-center justify-between border px-4 py-2 rounded-lg"
                    >
                      <span>{dept}</span>
                      <button type="button" onClick={() => removeCollegeDepartment(dept)}>
                        <FaTrash className="text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EDUCATION + EXPERIENCE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <select
                className={selectBase}
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                required
              >
                <option value="">Educational Background</option>
                <option value="bsc">BSc</option>
                <option value="msc">MSc</option>
              </select>

              {educationLevel && (
                <label className="flex items-center gap-3 border rounded-full px-4 py-3 cursor-pointer">
                  <FaCloudUploadAlt className="text-[#49BBBD]" />
                  <span className="text-sm">
                    {educationFile ? educationFile.name : "Upload Degree Certificate"}
                  </span>
                  <input
                    type="file"
                    hidden
                    onChange={(e) => setEducationFile(e.target.files[0])}
                  />
                </label>
              )}

              <select
                className={selectBase}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                required
              >
                <option value="">Teaching Experience</option>
                <option value="1-2">1–2 Years</option>
                <option value="3-5">3–5 Years</option>
                <option value="5+">5+ Years</option>
              </select>

              {experienceYears && (
                <label className="flex items-center gap-3 border rounded-full px-4 py-3 cursor-pointer">
                  <FaCloudUploadAlt className="text-[#49BBBD]" />
                  <span className="text-sm">
                    {resumeFile ? resumeFile.name : "Upload Resume"}
                  </span>
                  <input
                    type="file"
                    hidden
                    onChange={(e) => setResumeFile(e.target.files[0])}
                  />
                </label>
              )}
            </div>

            <button className={btnBase} disabled={tLoading}>
              {tLoading ? "Registering..." : "Register"}
            </button>
          </form>
        )}

    {/* ================= STUDENT FORM ================= */}
{role === "student" && (
  <div>
    {sSuccess && (
      <div className="text-green-600 mb-4">
        You have registered successfully! Redirecting...
      </div>
    )}

    {sError && (
      <div className="text-red-600 mb-4">
        Error: {sError}
      </div>
    )}

    <form onSubmit={handleStudentSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* First Name */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            First Name
          </label>
          <input
            className={inputBase}
            placeholder="Enter your First Name"
            value={sFirstName}
            onChange={(e) => setSFirstName(e.target.value)}
            required
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            Phone Number
          </label>
          <input
            className={inputBase}
            placeholder="Optional"
            value={sPhone}
            onChange={(e) => setSPhone(e.target.value)}
          />
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            Last Name
          </label>
          <input
            className={inputBase}
            placeholder="Enter your Last Name"
            value={sLastName}
            onChange={(e) => setSLastName(e.target.value)}
            required
          />
        </div>

        {/* Grade */}
        <div className="relative">
          <label className="block text-sm text-gray-700 mb-2">
            Grade
          </label>
          <select
            className={selectBase}
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            required
          >
            <option value="">Select Grade</option>
            <option>Grade 7</option>
            <option>Grade 8</option>
            <option>Grade 9</option>
            <option>Grade 10</option>
            <option>Grade 11</option>
            <option>Grade 12</option>
          </select>
         
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            Email
          </label>
          <input
            type="email"
            className={inputBase}
            placeholder="Enter your Email Address"
            value={sEmail}
            onChange={(e) => setSEmail(e.target.value)}
            required
          />
        </div>

        {/* Stream */}
        <div className="relative">
          <label className="block text-sm text-gray-700 mb-2">
            Stream
          </label>
          <select
            className={selectBase}
            value={stream}
            onChange={(e) => setStream(e.target.value)}
            required
          >
            <option value="">Select Stream</option>
            <option>Science</option>
            <option>Social Science</option>
            <option>Arts</option>
          </select>
         
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={sShowPassword ? "text" : "password"}
              className={`${inputBase} pr-12`}
              placeholder="Enter your Password"
              value={sPassword}
              onChange={(e) => setSPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setSShowPassword(!sShowPassword)}
              className="absolute right-4 top-3 text-gray-600"
            >
              {sShowPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Preferred Subjects */}
        <div className="relative">
          <label className="block text-sm text-gray-700 mb-2">
            Preferred Subjects
          </label>
          <select
            className={selectBase}
            value={preferredSubjects}
            onChange={(e) => setPreferredSubjects(e.target.value)}
            required
          >
            <option value="">Select Subjects</option>
            <option>Mathematics</option>
            <option>Physics</option>
            <option>Chemistry</option>
            <option>Biology</option>
            <option>Computer Science</option>
            <option>History</option>
            <option>Geography</option>
            <option>English</option>
          </select>

{/* ================= PARENT INFORMATION ================= */}
<div className="w-full flex justify-center mt-8 transform -translate-x-1/2">

  <div className="w-full max-w-3xl border-t pt-6">

    <h3 className="text-lg font-semibold text-gray-800 mb-6 text-center w-full">
      Parent / Guardian Information
    </h3>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">

      {/* Parent Email */}
      <div>
        <label className="block text-sm text-gray-700 mb-2">
          Parent Email
        </label>
        <input
          type="email"
          className={inputBase}
          placeholder="parent@email.com"
          value={pEmail}
          onChange={(e) => setPEmail(e.target.value)}
          required
        />
      </div>

      {/* Parent Phone */}
      <div>
        <label className="block text-sm text-gray-700 mb-2">
          Parent Phone Number
        </label>
        <input
          className={inputBase}
          placeholder="+2519xxxxxxx"
          value={pPhone}
          onChange={(e) => setPPhone(e.target.value)}
          required
        />
      </div>

      {/* Parent Address */}
      <div className="md:col-span-2">
        <label className="block text-sm text-gray-700 mb-2">
          Parent Address
        </label>
        <textarea
          className={`${inputBase} resize-none w-full`}
          rows="3"
          placeholder="City, Sub-city, House No..."
          value={pAddress}
          onChange={(e) => setPAddress(e.target.value)}
          required
        />
      </div>

    </div>
  </div>
</div>

        </div>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={sLoading}
          className="mx-auto block  bg-[#49BBBD] hover:bg-[#3AA8A9] text-white px-8 py-3 rounded-full  shadow transition"
        >
          {sLoading ? "Registering..." : "Register"}
        </button>

       \
      </div>
    </form>
  </div>
)}




        <p className="text-center mt-6 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-[#49BBBD] font-medium">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
