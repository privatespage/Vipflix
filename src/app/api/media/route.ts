import { NextResponse } from "next/server";
import { getSupabaseAnon } from "@/lib/supabase";

export async function GET() {
  try {
    const sb = getSupabaseAnon();
    const [{ data: categories }, { data: media }] = await Promise.all([
      sb
        .from("content_categories")
        .select("*")
        .eq("is_active", true)
        .order("position", { ascending: true }),
      sb
        .from("media_contents")
        .select("*")
        .eq("is_active", true)
        .order("position", { ascending: true }),
    ]);
    return NextResponse.json({
      categories: categories || [],
      media: media || [],
    });
  } catch (e) {
    return NextResponse.json(
      { categories: [], media: [], error: "supabase_unavailable" },
      { status: 200 }
    );
  }
}
