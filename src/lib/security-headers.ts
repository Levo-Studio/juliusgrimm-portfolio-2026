import { ANALYTICS_ORIGIN } from "@/lib/analytics";

export type SecurityMode = { isDev: boolean; isProd: boolean };

const CONNECT_ORIGINS = [ANALYTICS_ORIGIN];

export const CSP_NONCE_REQUEST_HEADER = "x-nonce";

export const createNonce = (): string => Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");

export const buildContentSecurityPolicy = (nonce: string, { isDev, isProd }: SecurityMode): string =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${CONNECT_ORIGINS.join(" ")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    ...(isProd ? ["upgrade-insecure-requests"] : [])
  ].join("; ");

export const staticSecurityHeaders = ({ isProd }: SecurityMode): Record<string, string> => ({
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  ...(isProd ? { "Strict-Transport-Security": "max-age=63072000" } : {})
});
