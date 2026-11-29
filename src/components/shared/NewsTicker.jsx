import Image from "next/image";

const tickerItems = [
  {
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=96&h=96&fit=crop&auto=format",
    text: "Admission for 2026-27 session is now open",
  },
  {
    image:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=96&h=96&fit=crop&auto=format",
    text: "New blog: How to prepare for the Social Work exam",
  },
  {
    image:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=96&h=96&fit=crop&auto=format",
    text: "Updated class routine published for 1st & 2nd year",
  },
  {
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=96&h=96&fit=crop&auto=format",
    text: "Assignment deadline extended for 3rd year students",
  },
  {
    image:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=96&h=96&fit=crop&auto=format",
    text: "Department seminar on community development this Friday",
  },
];

export default function NewsTicker() {
  return (
    <section
      aria-label="Latest updates"
      className="border-y border-separator bg-card"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          Latest
        </span>
        <div className="marquee-mask min-w-0 flex-1 overflow-hidden">
          <div className="animate-marquee">
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                aria-hidden={copy === 1}
                className="flex items-center"
              >
                {tickerItems.map((item) => (
                  <li
                    key={`${copy}-${item.text}`}
                    className="flex items-center gap-2 pr-6 text-sm text-foreground/85 sm:gap-3 sm:pr-10"
                  >
                    <Image
                      src={item.image}
                      alt=""
                      width={40}
                      height={40}
                      className="hidden h-8 w-8 rounded-lg object-cover sm:block sm:h-10 sm:w-10"
                    />
                    <span className="whitespace-nowrap">{item.text}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
