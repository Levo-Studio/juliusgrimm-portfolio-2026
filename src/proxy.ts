import { NextResponse, type NextRequest } from "next/server";
import { buildContentSecurityPolicy, createNonce, staticSecurityHeaders } from "@/lib/security-headers";

export const proxy = (request: NextRequest): NextResponse => {
  const mode = { isDev: process.env.NODE_ENV === "development", isProd: process.env.NODE_ENV === "production" };
  const nonce = createNonce();
  const csp = buildContentSecurityPolicy(nonce, mode);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  for (const [name, value] of Object.entries(staticSecurityHeaders(mode))) response.headers.set(name, value);

  return response;
};

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" }
      ]
    }
  ]
};
