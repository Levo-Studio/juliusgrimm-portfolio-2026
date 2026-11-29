import type { Paragraph } from "@/types/project";

export const paragraphPlainText = (paragraph: Paragraph): string => paragraph.map((segment) => segment.text).join("");
