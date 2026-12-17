import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildPrivacySafeCover,
  mapDbRowToProfile,
  mapDbRowToTemplate,
  type DbProfileRow,
  type DbTemplateRow,
} from "@/lib/templates/shareCodec";
import type { SharedTemplatePreview } from "@/types/template";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("share_code", code)
    .eq("is_shared", true)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json(
      { error: "Shared template link not found or sharing was disabled." },
      { status: 404 }
    );
  }

  const row = data as DbTemplateRow;
  const preview: SharedTemplatePreview = {
    shareCode: row.share_code ?? code,
    name: row.name,
    mode: row.mode,
    importCount: row.import_count,
    cover: buildPrivacySafeCover(row.cover_json),
    options: row.options_json ?? {},
  };

  return NextResponse.json({ template: preview });
}

export async function POST(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Sign in required to import templates into your account." },
      { status: 401 }
    );
  }

  const { data: sourceData, error: sourceErr } = await supabase
    .from("templates")
    .select("*")
    .eq("share_code", code)
    .eq("is_shared", true)
    .maybeSingle();

  if (sourceErr || !sourceData) {
    return NextResponse.json(
      { error: "Shared template not found or no longer public." },
      { status: 404 }
    );
  }

  const source = sourceData as DbTemplateRow;

  // Prefill importer's own Name & Roll No from their profile
  let importerProfile = null;
  const { data: profileRow } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (profileRow) {
    importerProfile = mapDbRowToProfile(profileRow as DbProfileRow);
  }

  const clonedCover = buildPrivacySafeCover(source.cover_json, importerProfile);

  // Increment source import_count via security-definer RPC
  await supabase.rpc("increment_template_import_count", {
    target_share_code: code,
  });

  // Clone directly into the authenticated user's templates table
  const { data: cloned, error: cloneErr } = await supabase
    .from("templates")
    .insert({
      user_id: user.id,
      name: source.name,
      mode: source.mode,
      cover_json: clonedCover,
      options_json: source.options_json ?? {},
      is_shared: false,
    })
    .select("*")
    .single();

  if (cloneErr || !cloned) {
    return NextResponse.json(
      { error: cloneErr?.message || "Failed to import template." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    template: mapDbRowToTemplate(cloned as DbTemplateRow),
    syncedToCloud: true,
  });
}
