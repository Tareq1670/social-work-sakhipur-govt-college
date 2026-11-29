// Role-aware profile-info visibility rules, shared by ProfileView and
// ProfileEdit so the two screens can never disagree.
//
// Each account renders at most one info block besides contact details:
// - student:  academic info (year / section / semester)
// - teacher:  professional info (designation / expertise / qualifications)
// - admin:    never a professional block — those fields don't apply
// - moderator: asked once on the edit page whether they also hold student
//   status (the `alsoStudent` flag). "Yes" renders academic info; "No" renders
//   no professional block at all. Accounts predating the toggle fall back to
//   the academic fields that survived a student -> moderator promotion.

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== "";

// Student accounts keep their academic data through the role change, so any
// of these fields being set marks a moderator as also being a student.
const STUDENT_STATUS_FIELDS = ["studentId", "year", "semester", "section"];

// A moderator's own answer is authoritative once stored; only when it is
// unset do we fall back to detecting academic data. Non-moderators are
// unaffected — callers gate on role first.
export const hasStudentStatus = (user) =>
  typeof user?.alsoStudent === "boolean"
    ? user.alsoStudent
    : STUDENT_STATUS_FIELDS.some((field) => hasValue(user?.[field]));

// Whether to render the academic (student) block.
export const showsStudentInfo = (user) =>
  user?.role === "student" ||
  (user?.role === "moderator" && hasStudentStatus(user));

// Whether to render the professional (teacher) block. Admins and moderators
// are excluded entirely.
export const showsProfessionalInfo = (user) => user?.role === "teacher";
