export const ANALYTICS_ENDPOINT = "https://analytics.levo-studio.com/api/send";
export const ANALYTICS_WEBSITE_ID = "8b3afaca-7d36-46a4-bc69-989ff1e1638f";
export const TRACKED_HOSTNAME = "juliusgrimm.dev";

const PAGE_VIEW_TIMEOUT_MS = 2000;
const UNTRACKED_PATH = /^\/(api|_next|favicons)\/|\.[a-z0-9]+$/i;
const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
const HEXTET = /^[0-9a-f]{1,4}$/i;
const IPV4_MAPPED_IPV6 = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i;

const truncateIpv4 = (address: string): string | null => {
  const octets = IPV4.exec(address)?.slice(1).map(Number);
  if (!octets || octets.some((octet) => octet > 255)) return null;
  return `${octets[0]}.${octets[1]}.${octets[2]}.0`;
};

const expandIpv6 = (address: string): string[] | null => {
  const halves = address.split("::");
  if (halves.length > 2) return null;
  const [head, tail] = halves.map((half) => (half ? half.split(":") : []));
  const missing = 8 - head.length - (tail?.length ?? 0);
  if (tail ? missing < 1 : missing !== 0) return null;
  const hextets = [...head, ...Array<string>(tail ? missing : 0).fill("0"), ...(tail ?? [])];
  return hextets.every((hextet) => HEXTET.test(hextet)) ? hextets : null;
};

const truncateIpv6ToSlash48 = (address: string): string | null => {
  const hextets = expandIpv6(address);
  return hextets ? `${hextets.slice(0, 3).map((hextet) => parseInt(hextet, 16).toString(16)).join(":")}::` : null;
};

export const truncateIp = (raw: string): string | null => {
  const address = raw.trim().replace(/^\[|\]$/g, "").replace(/%.*$/, "");
  const mappedIpv4 = IPV4_MAPPED_IPV6.exec(address)?.[1];
  if (mappedIpv4) return truncateIpv4(mappedIpv4);
  return address.includes(":") ? truncateIpv6ToSlash48(address) : truncateIpv4(address);
};

export const clientIp = (headers: Headers): string | null =>
  headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim() || null;

const optedOut = (headers: Headers): boolean => headers.get("dnt") === "1" || headers.get("sec-gpc") === "1";

const isNavigation = (headers: Headers): boolean =>
  headers.get("sec-fetch-dest") === "document" || (headers.get("rsc") === "1" && !headers.has("next-router-prefetch"));

export const isTrackablePageView = (request: Request): boolean => {
  const url = new URL(request.url);
  return (
    request.method === "GET" &&
    url.hostname === TRACKED_HOSTNAME &&
    !UNTRACKED_PATH.test(url.pathname) &&
    !optedOut(request.headers) &&
    isNavigation(request.headers) &&
    request.headers.has("user-agent")
  );
};

export const pageViewRequest = (request: Request): Request | null => {
  const truncatedIp = truncateIp(clientIp(request.headers) ?? "");
  if (!truncatedIp) return null;
  const language = request.headers.get("accept-language")?.split(",")[0]?.split(";")[0]?.trim() ?? "";
  return new Request(ANALYTICS_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "user-agent": request.headers.get("user-agent") ?? "",
      "x-client-ip": truncatedIp,
      "x-forwarded-for": truncatedIp
    },
    body: JSON.stringify({
      type: "event",
      payload: {
        website: ANALYTICS_WEBSITE_ID,
        hostname: TRACKED_HOSTNAME,
        url: new URL(request.url).pathname,
        referrer: request.headers.get("referer") ?? "",
        language
      }
    })
  });
};

export const sendPageView = async (request: Request): Promise<void> => {
  const forwarded = pageViewRequest(request);
  if (!forwarded) return;
  await fetch(forwarded, { signal: AbortSignal.timeout(PAGE_VIEW_TIMEOUT_MS) }).then(
    () => undefined,
    () => undefined
  );
};
