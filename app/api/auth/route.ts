import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth-session";
import { createSessionCookie } from "@/lib/session-signing";

const wpUrl = "https://renowned-springgreen-marten-27.hostingersite.com";
const authKey = "AUTH_KEY";
const authCode = "hk[p>yqGEH?$ZI|Qxp}Rc|Kv&WwM4q-%sn[3Er5z";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const action = body.action === "signup" ? "signup" : "login";

  if (!authCode) {
    return NextResponse.json({ error: "WordPress authentication is not configured." }, { status: 500 });
  }

  const endpoint = action === "signup"
    ? `${wpUrl}/?rest_route=/simple-jwt-login/v1/users`
    : `${wpUrl}/?rest_route=/simple-jwt-login/v1/auth`;
  const payload = action === "signup"
    ? { email: body.email, password: body.password, [authKey]: authCode }
    : { email: body.email, password: body.password, [authKey]: authCode };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    return NextResponse.json({ error: data.message || data.data?.message || "Authentication failed." }, { status: response.status });
  }
  const jwt = data.jwt || data.data?.jwt;
  const userEmail = String(body.email || data.email || data.data?.email || data.data?.user_email || "");
  const userId = String(data.id || data.user_id || data.data?.id || data.data?.user_id || userEmail);
  const result = NextResponse.json(data);
  if (jwt) {
    result.cookies.set("wildfolk-jwt", String(jwt), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    if (userId) {
      const signedSession = await createSessionCookie({ id: userId, email: userEmail });
      result.cookies.set("wildfolk-session", signedSession, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
  }
  return result;
}

export async function DELETE() {
  const result = NextResponse.json({ success: true });
  result.cookies.set("wildfolk-jwt", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  result.cookies.set("wildfolk-session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return result;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PUT(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const body = await request.json();
  const payload: Record<string, string> = {};
  if (typeof body.name === "string" && body.name.trim()) payload.name = body.name.trim();
  if (typeof body.password === "string" && body.password) payload.password = body.password;
  if (!Object.keys(payload).length) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

  const cookieStore = await cookies();
  const token = cookieStore.get("wildfolk-jwt")?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const response = await fetch(`${wpUrl}/?rest_route=/wp/v2/users/${encodeURIComponent(user.id)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return NextResponse.json({ error: data.message || data.data?.message || "Profile update failed." }, { status: response.status });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: String(data.email || user.email),
      name: String(data.name || payload.name || user.email.split("@")[0]),
    },
  });
}
