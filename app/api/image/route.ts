import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("url");
  if (!source) {
    return NextResponse.json({ error: "Image URL is required" }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(source);
  } catch {
    return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
  }

  const allowedHosts = new Set([
    "backend.local",
    "dull-waves-invite-cffb.loca.lt",
    "renowned-springgreen-marten-27.hostingersite.com",
  ]);
  if (!allowedHosts.has(url.hostname)) {
    return NextResponse.json({ error: "Image host is not allowed" }, { status: 403 });
  }


  try {
    const response = await fetch(url.toString(), {
      cache: "no-store",
      headers: { Accept: "image/*" },
    });
    if (!response.ok) {
      return NextResponse.json({ error: "Image unavailable" }, { status: response.status });
    }
    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const image = await response.arrayBuffer();
    return new NextResponse(image, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not reach image source" }, { status: 502 });
  }
}
