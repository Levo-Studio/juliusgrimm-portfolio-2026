import { contactEmailHref } from "@/lib/contact";
import { LINE_ICONS, type LineIcon } from "@/lib/line-icons";

type ProfileLink = { label: string; href: string; icon: LineIcon };

export const GITHUB_PROFILE: ProfileLink = { label: "GitHub", href: "https://github.com/justthatrandomcoder", icon: LINE_ICONS.github };
export const LINKEDIN_PROFILE: ProfileLink = { label: "LinkedIn", href: "https://www.linkedin.com/in/julius-gr", icon: LINE_ICONS.linkedin };

export const PROFILE_LINKS: ProfileLink[] = [
  GITHUB_PROFILE,
  { label: "Email", href: contactEmailHref, icon: LINE_ICONS.email },
  LINKEDIN_PROFILE
];
