import ReportForm from "@/components/dashboard/ReportForm";
import ReportManageList from "@/components/dashboard/ReportManageList";
import YearwiseStudentReports from "@/components/dashboard/YearwiseStudentReports";

export default function TeacherReportsPage() {
  return (
    <>
      <div className="dash-page-head">
        <h1>আমার রিপোর্ট</h1>
        <p>শিক্ষার্থীদের আচরণ বা সমস্যা সম্পর্কে রিপোর্ট দাখিল করুন এবং আপনার জমা দেওয়া রিপোর্ট দেখুন।</p>
      </div>
      <div className="dash-card dash-card-pad" style={{ marginBottom: 20 }}>
        <h2 className="dash-card-title">নতুন রিপোর্ট</h2>
        <ReportForm />
      </div>
      <YearwiseStudentReports />
      <ReportManageList role="teacher" head={false} />
    </>
  );
}
