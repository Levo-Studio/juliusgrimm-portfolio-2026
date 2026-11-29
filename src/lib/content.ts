export type ContactItem = {
  title: string;
  value: string;
  href: string;
};

export const contactItems: ContactItem[] = [
  { title: "Email", value: "me@juliusgrimm.dev", href: "mailto:me@juliusgrimm.dev" },
  { title: "WhatsApp", value: "+49 176 61028522", href: "https://wa.me/4917661028522" },
  { title: "LinkedIn", value: "@julius-gr", href: "https://linkedin.com/in/julius-gr/" },
  { title: "GitHub", value: "@justthatrandomcoder", href: "https://github.com/justthatrandomcoder" }
];

export const levoStudioContactItems: ContactItem[] = [
  { title: "Website", value: "levo-studio.com", href: "https://levo-studio.com" },
  { title: "Email", value: "julius@levo-studio.com", href: "mailto:julius@levo-studio.com" },
  { title: "LinkedIn", value: "Levo Studio", href: "https://www.linkedin.com/company/115850202" },
  { title: "GitHub", value: "@levo-studio", href: "https://github.com/levo-studio/" }
];
