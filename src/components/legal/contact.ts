import { contactItems } from "@/lib/content";

const valueOf = (title: string): string => contactItems.find((item) => item.title === title)?.value ?? "";

export const contactEmail = valueOf("Email");
export const contactPhone = valueOf("WhatsApp");
export const contactPhoneHref = `tel:${contactPhone.replace(/\s/g, "")}`;
export const contactEmailHref = `mailto:${contactEmail}`;
