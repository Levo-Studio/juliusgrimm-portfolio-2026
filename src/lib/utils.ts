import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const FONT_SIZE_TOKENS = ["display", "title", "feature", "heading", "lead", "body", "entry", "sub", "nav", "chip", "meta", "label", "code", "pre"];

const twMerge = extendTailwindMerge({ extend: { theme: { text: FONT_SIZE_TOKENS } } });

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
