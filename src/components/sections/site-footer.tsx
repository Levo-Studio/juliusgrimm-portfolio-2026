import { TextLink } from "@/components/shared/text-link";

const FOOTER_LINKS = [
  { label: "RSS", href: "/rss.xml" },
  { label: "Source", href: "https://github.com/Levo-Studio/juliusgrimm-portfolio-2026" },
  { label: "Legal notice", href: "/impressum" },
  { label: "Privacy", href: "/datenschutz" },
  { label: "Accessibility", href: "/barrierefreiheit" }
];

export const SiteFooter = (): React.JSX.Element => (
  <footer className="flex flex-wrap justify-between gap-x-5 gap-y-2 border-t border-hairline pt-6 pb-16 text-sm text-muted">
    <p>© {new Date().getFullYear()} Julius Grimm</p>
    <nav aria-label="Footer">
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {FOOTER_LINKS.map((link) => (
          <li key={link.href}>
            <TextLink href={link.href} className="hit">
              {link.label}
            </TextLink>
          </li>
        ))}
      </ul>
    </nav>
  </footer>
);
