import { NextResponse, type NextRequest } from "next/server";
import { loadGoogleHealth } from "@/lib/providers/googleHealth";
import { userClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { data: { user } } = await (await userClient()).auth.getUser();
  if (!user) return NextResponse.json({ connected: false }, { status: 401 });
  const [owner, token] = (request.cookies.get("g_token")?.value ?? "").split("|");
  // The token only works for the FitPulse user who connected it
  if (owner !== user.id || !token) return NextResponse.json({ connected: false });

  const today = request.nextUrl.searchParams.get("today") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) return NextResponse.json({ connected: false }, { status: 400 });
  return NextResponse.json({ connected: true, ...(await loadGoogleHealth(token, today)) });
}
