import { NextResponse, type NextRequest } from "next/server";
import { userClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const fail = () => NextResponse.redirect(`${origin}/dashboard?google=failed`);
  const code = searchParams.get("code");
  const { data: { user } } = await (await userClient()).auth.getUser();
  if (!user || !code || searchParams.get("state") !== request.cookies.get("g_state")?.value) return fail();

  const token = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${origin}/api/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  if (!token.ok) return fail();
  const { access_token, expires_in } = (await token.json()) as { access_token: string; expires_in: number };

  // Short-lived token in an HTTP-only cookie: page scripts cannot read it, and nothing is stored
  const res = NextResponse.redirect(`${origin}/dashboard`);
  res.cookies.set("g_token", `${user.id}|${access_token}`, { httpOnly: true, secure: true, sameSite: "lax", maxAge: expires_in, path: "/" });
  res.cookies.delete("g_state");
  return res;
}
