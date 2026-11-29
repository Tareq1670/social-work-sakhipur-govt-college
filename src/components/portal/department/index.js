"use client";

// The eight sections of the public /department-info page, as reusable pieces.
//
// Both the public page (app/(portal)/department-info/page.js) and the dashboard
// preview render from this map, so what an editor sees in the preview is the
// exact markup the visitor gets. The `id` values are also the page's
// deep-link anchors (#overview, #faculty, …).
import DepartmentOverview from "./DepartmentOverview";
import DepartmentFaculty from "./DepartmentFaculty";
import DepartmentAcademic from "./DepartmentAcademic";
import DepartmentFacilities from "./DepartmentFacilities";
import DepartmentActivities from "./DepartmentActivities";
import DepartmentGallery from "./DepartmentGallery";
import DepartmentContact from "./DepartmentContact";
import DepartmentFaq from "./DepartmentFaq";
import DepartmentHero from "./DepartmentHero";

export const DEPARTMENT_SECTION_COMPONENTS = {
  overview: DepartmentOverview,
  faculty: DepartmentFaculty,
  academic: DepartmentAcademic,
  facilities: DepartmentFacilities,
  activities: DepartmentActivities,
  gallery: DepartmentGallery,
  contact: DepartmentContact,
  faq: DepartmentFaq,
};

export {
  DepartmentOverview,
  DepartmentFaculty,
  DepartmentAcademic,
  DepartmentFacilities,
  DepartmentActivities,
  DepartmentGallery,
  DepartmentContact,
  DepartmentFaq,
  DepartmentHero,
};
