/** Loading placeholder for the notice detail route (screen + print safe). */
export default function NoticeDetailSkeleton() {
  return (
    <div className="ndc-layout" aria-busy="true" aria-live="polite" aria-label="নোটিশ লোড হচ্ছে">
      <div className="ndc-main">
        <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
        <div className="ndc-sheet mt-5 animate-pulse" aria-hidden="true">
          <div className="ndc-skeleton-head">
            <div className="h-12 w-12 rounded-full bg-gray-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-40 rounded bg-gray-200" />
              <div className="h-4 w-52 rounded bg-gray-300" />
              <div className="h-3 w-44 rounded bg-gray-200" />
            </div>
          </div>
          <div className="mt-8 grid gap-3 border-y border-gray-200 py-5 sm:grid-cols-3">
            <div className="h-3 w-28 rounded bg-gray-200" />
            <div className="h-3 w-36 rounded bg-gray-200" />
            <div className="h-3 w-24 rounded bg-gray-200" />
          </div>
          <div className="mt-7 h-7 w-4/5 rounded bg-gray-300" />
          <div className="mt-8 space-y-3">
            <div className="h-3 w-full rounded bg-gray-200" />
            <div className="h-3 w-full rounded bg-gray-200" />
            <div className="h-3 w-11/12 rounded bg-gray-200" />
            <div className="h-3 w-2/3 rounded bg-gray-200" />
          </div>
          <div className="mt-10 h-16 w-44 rounded bg-gray-100" />
        </div>
      </div>
      <div className="ndc-aside hidden animate-pulse rounded-xl border border-gray-200 bg-white p-6 lg:block" aria-hidden="true">
        <div className="h-5 w-36 rounded bg-gray-200" />
        <div className="mt-6 space-y-5">
          {[0, 1, 2].map((item) => (
            <div className="flex gap-3" key={item}>
              <div className="h-11 w-11 shrink-0 rounded-lg bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-full rounded bg-gray-200" />
                <div className="h-3 w-2/3 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
