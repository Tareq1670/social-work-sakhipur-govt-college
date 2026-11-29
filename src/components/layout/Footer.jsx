import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-separator bg-background">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:grid-cols-3">
        <div>
          <h3 className="mb-2 font-semibold">About</h3>
          <p className="text-sm text-muted">
            Social Work Department of Sakhipur Govt. College, dedicated to
            academic excellence and student communication.
          </p>
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Quick Links</h3>
          <ul className="space-y-1 text-sm text-muted">
            <li><Link href="/" className="hover:text-accent">Home</Link></li>
            <li><Link href="/notices" className="hover:text-accent">Notices</Link></li>
            <li><Link href="/blogs" className="hover:text-accent">Blogs</Link></li>
            <li><Link href="/routine" className="hover:text-accent">Routine</Link></li>
            <li><Link href="/developer" className="hover:text-accent">Developer</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Contact Info</h3>
          <p className="text-sm text-muted">Sakhipur, Tangail, Dhaka</p>
          <p className="text-sm text-muted">Social Work Department</p>
        </div>
      </div>
      <div className="border-t border-separator py-4 text-center text-xs text-muted">
        Designed &amp; developed by Tariqul Islam Tareq · © 2025 Sakhipur Govt.
        College — Social Work Dept.
      </div>
    </footer>
  );
}