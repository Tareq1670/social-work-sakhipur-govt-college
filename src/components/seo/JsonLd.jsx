// Next.js 16 recommends a native <script type="application/ld+json"> tag for
// structured data (JSON-LD is data, not executable code). Escaping "<" prevents
// a stray string from breaking out of the script element.
export default function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
