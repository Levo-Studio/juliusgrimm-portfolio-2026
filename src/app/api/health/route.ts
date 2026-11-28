export const dynamic = "force-dynamic";

const HEALTH_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0"
};

export const GET = (): Response =>
  new Response(
    JSON.stringify({
      status: "ok",
      timestamp: new Date().toISOString(),
      site: "Julius Grimm"
    }),
    { headers: HEALTH_HEADERS }
  );
