import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_BASE = (
  process.env.MST_API_UPSTREAM ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "https://thrive-labored-emerald.ngrok-free.dev"
).replace(/\/+$/, "");

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const search = req.nextUrl.search || "";
  const targetUrl = `${UPSTREAM_BASE}/api/${path.join("/")}${search}`;

  const headers = new Headers();
  headers.set("ngrok-skip-browser-warning", "true");
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const auth = req.headers.get("authorization");
  if (auth) headers.set("authorization", auth);
  const projectId = req.headers.get("x-project-id");
  if (projectId) headers.set("x-project-id", projectId);
  const accept = req.headers.get("accept");
  if (accept) headers.set("accept", accept);

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const init: RequestInit = {
    method: req.method,
    headers,
    cache: "no-store",
  };
  if (hasBody) {
    init.body = await req.text();
  }

  try {
    const upstreamRes = await fetch(targetUrl, init);

    const text = await upstreamRes.text();
    const resContentType =
      upstreamRes.headers.get("content-type") || "application/json";

    if (!resContentType.includes("application/json")) {
      return NextResponse.json(
        {
          error: `Upstream returned non-JSON (${upstreamRes.status}). Check ngrok tunnel status.`,
        },
        { status: upstreamRes.ok ? 502 : upstreamRes.status },
      );
    }

    return new NextResponse(text, {
      status: upstreamRes.status,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Backend unreachable: ${err.message}`
            : "Backend unreachable",
      },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;

