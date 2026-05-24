export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { snapshots } from "@/lib/schema";
import { desc } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      url?: string;
      method?: string;
      headers?: Record<string, string>;
      requestBody?: string;
    };

    const { name, url, method = "GET", headers = {}, requestBody } = body;

    if (!name || !url) {
      return NextResponse.json(
        { success: false, error: "name and url are required" },
        { status: 400 }
      );
    }

    const startMs = Date.now();
    let response: Response;

    try {
      response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...headers },
        body: method !== "GET" && method !== "HEAD" && requestBody ? requestBody : undefined,
        signal: AbortSignal.timeout(15000),
      });
    } catch (fetchErr) {
      const msg = fetchErr instanceof Error ? fetchErr.message : "Request failed";
      return NextResponse.json({ success: false, error: `Fetch error: ${msg}` }, { status: 502 });
    }

    const durationMs = Date.now() - startMs;
    const responseBody = await response.text();
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    const [saved] = await db
      .insert(snapshots)
      .values({
        name,
        url,
        method,
        requestHeadersJson: JSON.stringify(headers),
        requestBody: requestBody ?? null,
        statusCode: response.status,
        responseHeadersJson: JSON.stringify(responseHeaders),
        responseBody,
        durationMs,
      })
      .returning();

    return NextResponse.json({ success: true, data: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(snapshots)
      .orderBy(desc(snapshots.createdAt))
      .limit(100);

    return NextResponse.json({ success: true, data: rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
