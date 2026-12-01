import { NextResponse } from "next/server";

const CMS_EVENTS_URL =
  process.env.MST_CMS_EVENTS_URL ||
  "https://cms-api.masterstroke.academy/api/v1/connector/events?category=college";

const CMS_SITE_TOKEN =
  process.env.MST_CMS_SITE_TOKEN ||
  "site_token_25adef769dc7480e9e19373ca7494d87";

export async function GET() {
  try {
    const res = await fetch(CMS_EVENTS_URL, {
      method: "GET",
      headers: {
        "x-site-token": CMS_SITE_TOKEN,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Events API returned ${res.status}` },
        { status: res.status },
      );
    }

    const data = (await res.json()) as
      | unknown[]
      | {
          events?: unknown[];
          data?: unknown[];
          value?: unknown[];
          Count?: number;
        };
    const events = Array.isArray(data)
      ? data
      : Array.isArray(data?.events)
        ? data.events
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.value)
            ? data.value
            : [];
    return NextResponse.json({
      events,
      count:
        !Array.isArray(data) && typeof data?.Count === "number"
          ? data.Count
          : events.length,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to fetch events: ${err.message}`
            : "Failed to fetch events",
      },
      { status: 502 },
    );
  }
}

