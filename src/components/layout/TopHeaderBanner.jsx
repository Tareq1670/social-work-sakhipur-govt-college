export default function TopHeaderBanner() {
  return (
    <header className="border-b border-separator bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 py-3 sm:flex-row sm:gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-xl font-bold text-accent">
          SW
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-lg font-bold sm:text-xl">সখিপুর সরকারি কলেজ</h2>
          <p className="text-sm font-medium">Sakhipur Govt. College</p>
          <p className="text-xs text-muted">Sakhipur, Tangail, Dhaka</p>
        </div>
      </div>
    </header>
  );
}