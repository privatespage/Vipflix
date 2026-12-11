import { NextResponse } from "next/server";
import { assertAdmin, getSupabaseAdmin } from "@/lib/supabase";

export async function GET(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("content_categories")
    .select("*")
    .order("position", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ categories: data || [] });
}

export async function POST(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const name = String(body.name || "").trim();
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  const slug =
    String(body.slug || name)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "cat";
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("content_categories")
    .insert({
      name,
      slug,
      description: body.description || null,
      cover_url: body.cover_url || null,
      position: Number(body.position) || 0,
      is_active: body.is_active !== false,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ category: data });
}

export async function PATCH(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const id = body.id;
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const patch: Record<string, unknown> = {};
  for (const k of ["name", "slug", "description", "cover_url", "position", "is_active"]) {
    if (body[k] !== undefined) patch[k] = body[k];
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("content_categories")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ category: data });
}

export async function DELETE(req: Request) {
  if (!assertAdmin(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("content_categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
