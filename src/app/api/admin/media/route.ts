import { NextResponse } from "next/server";
import { assertAdmin, getSupabaseAdmin } from "@/lib/supabase";

export async function GET(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("media_contents")
    .select("*, content_categories(name, slug)")
    .order("position", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ media: data || [] });
}

export async function POST(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const title = String(body.title || "").trim();
  const file_url = String(body.file_url || "").trim();
  const type = body.type === "photo" ? "photo" : "video";
  if (!title || !file_url)
    return NextResponse.json({ error: "title and file_url required" }, { status: 400 });
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("media_contents")
    .insert({
      title,
      description: body.description || null,
      type,
      file_url,
      cover_url: body.cover_url || null,
      thumbnail_url: body.thumbnail_url || body.cover_url || null,
      category_id: body.category_id || null,
      position: Number(body.position) || 0,
      is_active: body.is_active !== false,
      is_featured: !!body.is_featured,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ media: data });
}

export async function PATCH(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const id = body.id;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const patch: Record<string, unknown> = {};
  for (const k of [
    "title",
    "description",
    "type",
    "file_url",
    "cover_url",
    "thumbnail_url",
    "category_id",
    "position",
    "is_active",
    "is_featured",
  ]) {
    if (body[k] !== undefined) patch[k] = body[k];
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("media_contents")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ media: data });
}

export async function DELETE(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("media_contents").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
