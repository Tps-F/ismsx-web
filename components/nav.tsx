import Link from "next/link";

export type PageKey = "works" | "about" | "contact";

const ITEMS: { key: PageKey; href: string; accent: string; bar: string }[] = [
  { key: "works", href: "/works", accent: "text-works", bar: "bg-works" },
  { key: "about", href: "/about", accent: "text-about", bar: "bg-about" },
  {
    key: "contact",
    href: "/contact",
    accent: "text-contact",
    bar: "bg-contact",
  },
];

export default function Nav({
  current,
  mono,
}: {
  current?: PageKey;
  mono?: boolean;
}) {
  return (
    <nav className="text-right text-nav leading-nav">
      {ITEMS.map(({ key, href, accent, bar }) => {
        const active = key === current;
        return (
          <div key={key}>
            <Link href={href} className="relative inline-block">
              {active && (
                <span
                  aria-hidden
                  className={`absolute inset-x-0 top-[0.40625em] h-[0.78125em] ${bar}`}
                />
              )}
              <span
                className={`relative ${
                  active ? "text-nav-active" : mono ? "text-current" : accent
                }`}
              >
                {key}
              </span>
            </Link>
          </div>
        );
      })}
    </nav>
  );
}
