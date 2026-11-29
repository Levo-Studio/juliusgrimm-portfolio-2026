import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const FONT_SIZE_TOKENS = ["display", "title", "heading", "lead", "body", "entry", "sub", "nav", "small", "meta", "label", "code", "pre"];

const twMerge = extendTailwindMerge({ extend: { theme: { text: FONT_SIZE_TOKENS } } });

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
