import { NextResponse, type NextRequest } from "next/server";
import { SCOPES } from "@/lib/providers/googleHealth";
import { userClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const { data: { user } } = await (await userClient()).auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/login`);
  if (!process.env.GOOGLE_CLIENT_ID) return NextResponse.redirect(`${origin}/dashboard?google=setup`);

  const state = crypto.randomUUID(); // blocks forged callbacks
  const query = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${origin}/api/google/callback`,
    response_type: "code",
    scope: SCOPES.join(" "),
    prompt: "consent",
    state,
  });
  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query}`);
  res.cookies.set("g_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}
