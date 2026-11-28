export type ContactItem = {
  title: string;
  value: string;
  note: string;
  href: string;
};

export const contactItems: ContactItem[] = [
  {
    title: "EMAIL",
    value: "me@juliusgrimm.dev",
    note: "Ancient technology. Surprisingly reliable. Hate typing it out.",
    href: "mailto:me@juliusgrimm.dev"
  },
  { title: "WhatsApp", value: "+49 176 61028522", note: "Convenient. Mildly concerning.", href: "tel:+4917661028522" },
  { title: "LinkedIn", value: "@julius-gr", note: "Pretending to be professional.", href: "https://linkedin.com/in/julius-gr/" },
  {
    title: "Instagram",
    value: "@JustThatRandomCoder",
    note: "Building things publicly instead of sleeping.",
    href: "https://www.instagram.com/justthatrandomcoder"
  },
  {
    title: "GitHub",
    value: "@justthatrandomcoder",
    note: "Version-controlled overengineering.",
    href: "https://github.com/justthatrandomcoder"
  }
];

export const levoStudioContactItems: ContactItem[] = [
  {
    title: "Website",
    value: "levo-studio.com",
    note: "The polished version of this whole page.",
    href: "https://levo-studio.com"
  },
  {
    title: "EMAIL",
    value: "julius@levo-studio.com",
    note: "The one for actual business, not side quests.",
    href: "mailto:julius@levo-studio.com"
  },
  {
    title: "LinkedIn",
    value: "Levo Studio",
    note: "The professional version of all this.",
    href: "https://www.linkedin.com/company/115850202"
  },
  {
    title: "Instagram",
    value: "@levo_studio",
    note: "Behind the scenes of things breaking in production.",
    href: "https://www.instagram.com/levo_studio/"
  },
  {
    title: "GitHub",
    value: "@levo-studio",
    note: "Where the client work lives, mostly organized.",
    href: "https://github.com/levo-studio/"
  }
];
