import { NextRequest, NextResponse } from "next/server";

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
  return NextResponse.json(data);
}
