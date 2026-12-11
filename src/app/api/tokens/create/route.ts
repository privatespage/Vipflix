import { NextRequest, NextResponse } from "next/server";
import { generateToken, hashToken } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown";

    const plainToken = generateToken();
    const tokenHash = await hashToken(plainToken);
    const sessionId = crypto.randomUUID();

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    // In production: insert into Supabase access_tokens + temporary_sessions
    // with atomic update to mark token as used.

    const response = NextResponse.json({
      success: true,
      sessionId,
      expiresAt: expiresAt.toISOString(),
      durationSeconds: 300,
    });

    response.cookies.set("vf_session", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 300,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Falha ao gerar credencial temporária" },
      { status: 500 }
    );
  }
}
