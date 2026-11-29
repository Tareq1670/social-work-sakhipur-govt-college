export default function PageHero({ eyebrow, title, children }) {
  return (
    <section className="page-hero green-pattern">
      <div className="page-width">
        <span>{eyebrow}</span>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}