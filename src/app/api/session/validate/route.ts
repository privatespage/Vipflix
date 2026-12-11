import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const sessionId =
    req.nextUrl.searchParams.get("sid") ||
    req.cookies.get("vf_session")?.value;

  if (!sessionId) {
    return NextResponse.json(
      { valid: false, error: "Sessão não encontrada" },
      { status: 401 }
    );
  }

  // Production: query temporary_sessions and check expires_at > now()
  return NextResponse.json({
    valid: true,
    sessionId,
    remainingSeconds: 300,
    status: "active",
  });
}
