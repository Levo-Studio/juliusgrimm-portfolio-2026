import { contactEmailHref, whatsAppHref } from "@/lib/contact";
import { LINE_ICONS, type LineIcon } from "@/lib/line-icons";

type ProfileLink = { label: string; href: string; icon: LineIcon };

export const PROFILE_LINKS: ProfileLink[] = [
  { label: "GitHub", href: "https://github.com/justthatrandomcoder", icon: LINE_ICONS.github },
  { label: "LinkedIn", href: "https://linkedin.com/in/julius-gr/", icon: LINE_ICONS.linkedin },
  { label: "Email", href: contactEmailHref, icon: LINE_ICONS.email },
  { label: "WhatsApp", href: whatsAppHref, icon: LINE_ICONS.whatsapp }
];
