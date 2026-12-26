import { NextRequest, NextResponse } from "next/server";

/** Passes the reset to the admin backend, keeping its key off the page. */
export async function POST(request: NextRequest) {
  const { ADMIN_API_URL, EMAIL_API_KEY } = process.env;
  if (!ADMIN_API_URL || !EMAIL_API_KEY) {
    return NextResponse.json({ problem: "unavailable" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  try {
    const res = await fetch(`${ADMIN_API_URL}/api/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": EMAIL_API_KEY,
        "x-forwarded-for": request.headers.get("x-forwarded-for") ?? "unknown",
      },
      body: JSON.stringify({ code: body?.code, password: body?.password }),
      signal: AbortSignal.timeout(20_000),
    });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ problem: "unavailable" }, { status: 502 });
  }
}
